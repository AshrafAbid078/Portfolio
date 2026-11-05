# SYSTEM ARCHITECTURE

## 1. Context

```mermaid
flowchart LR
  V[Visitor / Recruiter] -->|HTTPS| FE[Next.js on Vercel<br/>public site + /admin]
  O[Owner / Admin] -->|HTTPS| FE
  FE -- "server fetch (tags, ISR)" --> API[FastAPI on Render]
  FE -- "browser /backend/* rewrite" --> API
  API --> DB[(PostgreSQL on Neon)]
  API --> CLD[Cloudinary<br/>images + resume PDF]
  API --> MAIL[Resend<br/>email]
  API -- "POST /api/revalidate" --> FE
  FE --> TS[Cloudflare Turnstile]
  API --> TS
  FE -. "iframe (click-to-load)" .-> HF[Hugging Face Spaces / Streamlit]
  UP[Uptime monitor] -- ping --> API
```

## 2. Key architecture decisions (ADRs)

| # | Decision | Why |
|---|---|---|
| 1 | **Public pages are static/ISR**, fed by API at build/revalidate time | Fast, SEO-friendly, unaffected by API cold starts or outages |
| 2 | **On-demand revalidation** from backend after every admin write | Instant "edit → live" without redeploy (zero-touch) |
| 3 | **Admin UI lives in the Next.js app** (`/admin`), talks to FastAPI | One frontend deploy, one domain, shared design system |
| 4 | **Same-origin proxy** (`/backend/*` → API `/api/v1/*`) for browser calls | Avoids cross-site cookie/CORS pitfalls; cookie is first-party |
| 5 | **Cookie session (JWT in httpOnly cookie)**, single admin | Simpler and safer than localStorage tokens |
| 6 | **Aggregated `/public/home` endpoint** | One cached fetch builds the home page; fewer round trips |
| 7 | **Section visibility computed server-side** | Single source of truth (PUB-17), used by nav, routes, sitemap |
| 8 | **Contact: store first, email second** | No lost messages if email provider fails |
| 9 | **Embeds only for ML demos** | No GPU/inference cost; demos hosted where they belong |
| 10 | **Generated TS types from OpenAPI** | Contract safety between FastAPI and Next.js |

## 3. Tech stack

| Layer | Choice |
|---|---|
| Frontend | Next.js (latest stable, App Router), React, TypeScript (strict), Tailwind CSS, shadcn/ui primitives, `next-themes`, `motion` (light use), `react-hook-form` + `zod`, TanStack Query (admin), `react-markdown` + `remark-gfm` + `rehype-sanitize` + `shiki`, `dnd-kit`, `lucide-react`, `simple-icons`, `openapi-typescript`, Vitest, Playwright |
| Backend | Python 3.12, FastAPI, Uvicorn, SQLAlchemy 2 (async) + asyncpg, Alembic, Pydantic v2 + pydantic-settings, `argon2-cffi`, `PyJWT`, `slowapi`, `httpx`, `cloudinary`, `python-multipart`, Pytest + pytest-asyncio, Ruff |
| Database | PostgreSQL 16 (Neon) |
| Media | Cloudinary (images with transforms; PDF as raw/auto resource) |
| Email | Resend (via HTTP API using `httpx`) |
| Anti-spam | Cloudflare Turnstile + honeypot + rate limit |
| Hosting | Vercel (FE), Render web service (API), Neon (DB) |
| CI | GitHub Actions |
| Monitoring | UptimeRobot (or similar) on `/api/v1/health`; Vercel/Render logs; optional Sentry free tier |

## 4. Repository structure

```
portfolio/
├─ README.md · AGENTS.md · .env.example
├─ docs/                       # PRD, PLAN, DESIGN, system-arch, DATABASE, API_SPEC, APPLICATION_FLOW, DEPLOYMENT, build-prompt
├─ .github/workflows/ci.yml
├─ backend/
│  ├─ alembic.ini
│  ├─ alembic/                 # env.py, versions/
│  ├─ app/
│  │  ├─ main.py               # app factory, middleware, routers, exception handlers
│  │  ├─ cli.py                # seed, create-admin, reset-admin-password
│  │  ├─ core/                 # config.py, security.py, logging.py, errors.py, rate_limit.py
│  │  ├─ db/                   # base.py, session.py
│  │  ├─ models/               # SQLAlchemy models (1 file per entity)
│  │  ├─ schemas/              # Pydantic in/out models
│  │  ├─ services/             # business logic: visibility.py, projects.py, media.py, mail.py, revalidate.py, linkcheck.py, export.py, turnstile.py
│  │  ├─ api/
│  │  │  ├─ deps.py            # db session, current_admin, csrf guard
│  │  │  └─ v1/                # auth.py, public.py, admin/*.py (one per entity)
│  │  └─ utils/                # slug.py, markdown.py, hashing.py
│  ├─ tests/                   # unit/, api/, conftest.py
│  ├─ requirements.txt · requirements-dev.txt · pyproject.toml (ruff/pytest config) · .env.example
├─ frontend/
│  ├─ next.config.ts           # rewrites /backend/*, image domains, security headers/CSP
│  ├─ middleware.ts            # /admin session-cookie gate
│  ├─ src/
│  │  ├─ app/
│  │  │  ├─ (public)/          # layout.tsx, page.tsx, projects/, demos/, blog/, resume/route.ts
│  │  │  ├─ admin/             # login/, (dashboard)/ with all admin screens
│  │  │  ├─ api/revalidate/route.ts
│  │  │  ├─ sitemap.ts · robots.ts · rss.xml/route.ts · opengraph-image.tsx · not-found.tsx · error.tsx
│  │  ├─ components/           # ui/, sections/, project/, blog/, demo/, admin/
│  │  ├─ lib/                  # api/ (client.ts, server.ts, types.gen.ts), seo.ts, utils.ts, icons.ts, env.ts
│  │  ├─ styles/globals.css    # tokens
│  │  └─ tests/                # unit
│  ├─ e2e/                     # Playwright
│  ├─ package.json · tsconfig.json · .env.example
```

## 5. Backend design

### 5.1 Layering
`router (api/v1)` → `service` → `SQLAlchemy models`. Routers only parse/validate and call services. Services contain business rules (slugs, visibility, revalidation triggers). No raw SQL in routers.

### 5.2 Auth & session
- Single `admin_users` row. Login verifies Argon2 hash; failures increment `failed_attempts`; after **5** failures lock for **15 min**.
- Session = signed JWT (HS256, `SECRET_KEY`), 7 days, stored in cookie `session`: `HttpOnly; Secure; SameSite=Lax; Path=/`.
- CSRF defense for state-changing admin requests: require header `X-Requested-With: portfolio-admin` **and** `Origin` matching `FRONTEND_ORIGIN`.
- Password reset: random token (32 bytes), stored hashed, 30-min expiry, single-use; sent via Resend.
- Admin routes depend on `current_admin`; public routes never expose unpublished data.

### 5.3 Visibility service (`services/visibility.py`)
Single function `compute_sections(settings, counts) -> dict[str, bool]`:
```
projects     = flags.projects     AND published_projects   >= 1
skills       = flags.skills       AND visible_skills       >= 1
experience   = flags.experience   AND visible_experiences  >= 1
demos        = flags.demos        AND published_demos      >= 1
testimonials = flags.testimonials AND published_testimonials >= 1
blog         = flags.blog         AND published_posts      >= 1
contact      = flags.contact      AND contact_enabled
```
Used by `/public/site`, `/public/home`, sitemap data, and list endpoints (return 404 when hidden).

### 5.4 Revalidation service
After any successful admin write, call `POST {FRONTEND_REVALIDATE_URL}` with header `x-revalidate-secret: {REVALIDATE_SECRET}` and JSON `{ "tags": [...], "paths": [...] }` (tag map in `API_SPEC.md` §7). Runs in a background task with 2 retries; failures are logged, never block the admin response. Frontend also uses `revalidate: 86400` as a safety net.

### 5.5 Media pipeline
Admin uploads to API (`multipart/form-data`) → validate MIME by content sniffing + size → upload to Cloudinary (folder `portfolio/images` or `portfolio/resume`) → store `media_assets` row → return URL. Resume upload updates `profile.resume_url`, triggers revalidation of `site`/`home` tags. Delete removes Cloudinary asset + row (blocked if still referenced? → warn only).

### 5.6 Email
`services/mail.py` wraps Resend. Templates (plain + minimal HTML): `contact_notification`, `password_reset`. Sent via FastAPI `BackgroundTasks`; `contact_messages.notified_at` set on success.

### 5.7 Rate limits (slowapi, per IP)
`POST /auth/login` 10/min · `POST /public/contact` 5/hour (configurable) · `POST /auth/forgot-password` 5/hour · admin writes 120/min.

### 5.8 Error format
All errors: `{ "error": { "code": "string", "message": "string", "details": {...}? } }`. Validation errors map field paths into `details.fields`.

### 5.9 Observability
Structured JSON logs with request ID; `/api/v1/health` (liveness) and `/api/v1/health/db` (DB check). Optional Sentry via env.

## 6. Frontend design

### 6.1 Data fetching
- **Server Components** call API directly using `BACKEND_URL` through `lib/api/server.ts` with `fetch(url, { next: { tags: [...], revalidate: 86400 } })`, a 60 s overall retry/backoff budget for cold starts, and last-good fallback (ISR serves stale).
- **Client (admin/contact)** calls `/backend/*` (rewrite to API) via `lib/api/client.ts` with `credentials: 'include'` and the CSRF header.
- Types come from `openapi-typescript` (`pnpm gen:api`) reading `{BACKEND_URL}/openapi.json`.

### 6.2 Routing
| Route | Rendering |
|---|---|
| `/` | Static + ISR (tags: `site`, `home`) |
| `/projects`, `/projects/[slug]` | Static + ISR (`projects`, `project:{slug}`), `generateStaticParams` |
| `/demos` | Static + ISR (`demos`) — 404 if section hidden |
| `/blog`, `/blog/[slug]` | Static + ISR (`blog`, `post:{slug}`) — 404 if hidden |
| `/resume` | Route handler: 302 to `profile.resume_url` |
| `/sitemap.xml`, `/robots.txt`, `/rss.xml` | Generated from API data (tags) |
| `/admin/**` | Dynamic (no cache), client-heavy, `noindex`, session gate |
| `/api/revalidate` | Route handler: verifies secret → `revalidateTag` / `revalidatePath` |

### 6.3 Admin gate
`middleware.ts` redirects `/admin/**` (except `/admin/login`, `/admin/forgot`, `/admin/reset`) to login when the `session` cookie is absent. Real authorization is always enforced by the API (`GET /auth/me`).

### 6.4 Security headers (next.config)
- `Content-Security-Policy`: `default-src 'self'; img-src 'self' data: https://res.cloudinary.com; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com https://*.hf.space https://huggingface.co https://*.streamlit.app; style-src 'self' 'unsafe-inline'; connect-src 'self'` (tighten with nonces where feasible).
- `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (deny camera/mic/geolocation), `X-Frame-Options: DENY` for admin.
- Demo iframes: `sandbox="allow-scripts allow-same-origin allow-forms allow-popups"`, `loading="lazy"`, `referrerpolicy="no-referrer"`. Backend only accepts `embed_url` hosts in the allowlist: `huggingface.co`, `*.hf.space`, `*.streamlit.app`, plus any host the admin adds in settings (`allowed_embed_hosts`).

## 7. Cold-start & reliability strategy
1. Public pages never call the API at request time (ISR); stale content is served if the API is down.
2. Build-time/ISR fetches use retry/backoff to survive a sleeping API.
3. Uptime monitor pings `/api/v1/health` every 5 min to keep the free instance warm.
4. Contact form: UI shows "sending…" up to 60 s; one automatic retry; DB-first storage.
5. Free-only policy: no paid plan is assumed. If the free API host becomes unsuitable, move the same Python app to another free host (no code change).

## 8. Environment variables

### Backend (`backend/.env`)
| Var | Example / Notes |
|---|---|
| `APP_ENV` | `development` \| `production` |
| `DATABASE_URL` | `postgresql+asyncpg://user:pass@host/db` (Neon: add `?ssl=require` equivalent for asyncpg) |
| `SECRET_KEY` | 64+ random chars (JWT signing) |
| `SESSION_DAYS` | `7` |
| `ADMIN_EMAIL` | Initial admin email (used by `seed`/`create-admin`) |
| `ADMIN_PASSWORD` | Initial password (used only if no admin exists; remove after first run) |
| `FRONTEND_ORIGIN` | `https://<project>.vercel.app` (CSRF Origin check, links in emails) |
| `FRONTEND_REVALIDATE_URL` | `https://<project>.vercel.app/api/revalidate` |
| `REVALIDATE_SECRET` | Shared secret with frontend |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | From Cloudinary dashboard |
| `RESEND_API_KEY` | From Resend |
| `MAIL_FROM` | Free mode (no domain): `Portfolio <onboarding@resend.dev>`. Resend's test sender can only deliver to the account owner's own email, which is exactly what we need (contact notifications + password reset go to the owner). |
| `CONTACT_NOTIFY_EMAIL` | Where contact messages are sent (overridable in settings) |
| `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile secret |
| `RATE_LIMIT_CONTACT` | `5/hour` |
| `SENTRY_DSN` | Optional |

### Frontend (`frontend/.env.local` / Vercel)
| Var | Notes |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://<project>.vercel.app` (canonical URLs, sitemap, OG) |
| `BACKEND_URL` | `https://your-api.onrender.com` (server-side fetch + rewrite destination) |
| `REVALIDATE_SECRET` | Same as backend |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Turnstile site key |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | For image loader/transforms |

Rules: never commit `.env*` (except `.env.example`); never expose server secrets via `NEXT_PUBLIC_*`.

## 9. Backup & recovery
- Neon automatic backups/PITR (check current plan limits).
- Admin → Settings → **Export JSON** monthly; store in private cloud storage.
- Disaster recovery: new Neon DB → `alembic upgrade head` → import JSON (v1.1) or re-enter content; media persists in Cloudinary.

## 10. Scalability notes
Traffic is low and mostly static; a single API instance is sufficient. If needed later: move rate-limit storage to Redis, add CDN caching headers to public API, enable read replicas — none required for v1.
