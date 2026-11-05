# DEPLOYMENT — Production setup & operations

Target: Vercel (frontend) + Render (API) + Neon (Postgres) + Cloudinary (media) + Resend (email) + Cloudflare Turnstile (anti-spam). **Total cost: $0. Everything below uses free tiers only; do not enable any paid plan, add billing, or buy a domain.**

> **Verify before you start:** free-tier limits, sleep behavior and UI labels change. Re-check each provider's current pricing/docs page while following these steps. If a step differs, follow the provider's docs and record the deviation at the bottom of this file.
> **Authorization:** creating accounts, enabling billing, connecting a domain and pushing production secrets are **human actions**. An AI agent may prepare config files and checklists, but must not deploy/publish or spend money without explicit instruction.

## 0. Pre-flight
- [ ] Repo pushed to GitHub (private or public); `main` passes CI
- [ ] No secrets in git history (`git log -p | grep -i secret` sanity check; `.env*` ignored)
- [ ] Local build passes: backend `pytest`, frontend `pnpm build`
- [ ] Use the free Vercel subdomain (`<project>.vercel.app`); no custom domain needed. Choose the project name carefully (it becomes your URL).

## 1. Database — Neon
1. Create a Neon project (region near your API region, e.g. Singapore for Bangladesh visitors, or the region matching Render).
2. Copy the connection string. Convert for async SQLAlchemy: `postgresql+asyncpg://USER:PASS@HOST/DB` and ensure SSL is enabled via the driver option documented for asyncpg (commonly `?ssl=require`; do **not** keep libpq-only params like `channel_binding` if asyncpg rejects them).
3. Save as `DATABASE_URL` (Render secret).

## 2. Media — Cloudinary
1. Create a free account → note **Cloud name**, **API key**, **API secret**.
2. (Optional) Create folders `portfolio/images`, `portfolio/resume`.
3. Confirm PDF delivery works for your account's settings (some accounts restrict PDF/ZIP delivery by default — if `/resume` returns 401/blocked, enable it in Cloudinary security settings or switch the resume to `raw` delivery as documented by Cloudinary).

## 3. Email — Resend
1. Create a free account (sign up with the email where you want to receive messages). No domain needed: use Resend's test sender `onboarding@resend.dev`, which can email only your own account address — enough for contact notifications and password reset.
2. Create API key → `RESEND_API_KEY`.
3. Set `MAIL_FROM=Portfolio <onboarding@resend.dev>` and `CONTACT_NOTIFY_EMAIL` = the **same email you registered with Resend**. (Messages are always stored in Admin → Messages even if email fails.)

## 4. Anti-spam — Cloudflare Turnstile
1. Cloudflare dashboard → Turnstile → add site; hostnames: `<project>.vercel.app` + `localhost`.
2. Copy **Site key** (frontend) and **Secret key** (backend).

## 5. Backend — Render
1. New **Web Service** from the GitHub repo; **Root directory:** `backend`; runtime Python 3.12.
2. Build command: `pip install -r requirements.txt`
3. Start command: `alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Health check path: `/api/v1/health`
5. Environment variables (see `system-arch.md` §8): `APP_ENV=production`, `DATABASE_URL`, `SECRET_KEY` (generate: `python -c "import secrets;print(secrets.token_urlsafe(64))"`), `SESSION_DAYS=7`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (strong, temporary), `FRONTEND_ORIGIN=https://<project>.vercel.app`, `FRONTEND_REVALIDATE_URL=https://<project>.vercel.app/api/revalidate`, `REVALIDATE_SECRET` (random 32+ chars), `CLOUDINARY_*`, `RESEND_API_KEY`, `MAIL_FROM`, `CONTACT_NOTIFY_EMAIL`, `TURNSTILE_SECRET_KEY`, `RATE_LIMIT_CONTACT=5/hour`.
6. Deploy. Open `https://<service>.onrender.com/api/v1/health` → `{"status":"ok"}`.
7. Seed (one-time, via Render Shell or a one-off job): `python -m app.cli seed` (production seed **without** `--sample`).
8. **Remove `ADMIN_PASSWORD`** from env after the admin exists (the password now lives hashed in DB). Redeploy not required.
9. `/docs` and `/openapi.json` should be disabled or protected in production (`APP_ENV=production`). Generate TS types from a local/staging backend instead.

## 6. Frontend — Vercel
1. Import the repo; **Root directory:** `frontend`; framework preset Next.js; package manager pnpm.
2. Environment variables: `NEXT_PUBLIC_SITE_URL=https://<project>.vercel.app`, `BACKEND_URL=https://<service>.onrender.com`, `REVALIDATE_SECRET` (same as backend), `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`.
3. Deploy. The build fetches content from the API; if the API is asleep, the fetch layer retries up to ~60 s. If the build still fails, wake the API (open `/health`) and redeploy.
4. HTTPS on `*.vercel.app` is automatic. Copy the final URL and make sure backend `FRONTEND_ORIGIN` / `FRONTEND_REVALIDATE_URL` and Turnstile hostnames use exactly that URL.
5. Use the Vercel **Hobby (free)** plan. Do not upgrade; do not add a card.

## 7. Keep the API warm
Create an UptimeRobot (or similar) HTTP monitor on `https://<service>.onrender.com/api/v1/health` every 5 minutes. This also alerts you by email if the API goes down. (Free monitor; keeps the free API instance from sleeping most of the time. Cold starts are still possible and are handled by retries.)

## 8. First-run verification checklist
- [ ] `https://<project>.vercel.app` loads; Lighthouse mobile ≥ 95
- [ ] `/admin/login` works; change the admin password immediately
- [ ] Edit Profile → change tagline → public site updates within ~10 s (proves revalidation + secret wiring)
- [ ] Upload resume → `/resume` serves the new PDF
- [ ] Create a project (published) → appears on `/` and `/projects/[slug]`
- [ ] Blog/Testimonials hidden while empty; adding one published item reveals the section; unpublishing hides it again
- [ ] Contact form: message appears in Admin → Messages **and** email arrives
- [ ] Turnstile works; honeypot/rate limit verified
- [ ] `sitemap.xml`, `robots.txt`, `rss.xml` (if blog) valid; OG preview correct (LinkedIn/WhatsApp share test)
- [ ] Security headers present; CSP does not block Turnstile, Cloudinary images, or demo embeds
- [ ] Admin → Tools → Check links reports no broken URLs
- [ ] Export JSON downloads and contains content (no secrets)

## 9. Ongoing operations (zero-touch)
| Task | How |
|---|---|
| Update any content | `/admin` only — no deploy |
| New code/feature | PR → CI → merge → Vercel/Render auto-deploy |
| Backup | Monthly: Admin → Tools → Export JSON; store privately |
| Dependency updates | Quarterly (Dependabot PRs) |
| Rotate secrets | Change in Render/Vercel env (`SECRET_KEY` rotation logs you out; `REVALIDATE_SECRET` must match on both) |
| Forgot admin password | Use "Forgot password" email flow; emergency: Render Shell → `python -m app.cli reset-admin-password` |
| Resume changed | Admin → Profile → upload new PDF |
| URL changed | If you rename the Vercel project, update `FRONTEND_ORIGIN`, `FRONTEND_REVALIDATE_URL`, `NEXT_PUBLIC_SITE_URL`, Turnstile hostnames |

## 10. Rollback
- Frontend: Vercel → Deployments → promote previous deployment.
- Backend: Render → Deploys → rollback. If a migration was applied, write a **forward fix** migration; avoid downgrading production unless the migration is known-reversible.
- Content mistakes: fix in `/admin` (changes propagate in seconds).

## 11. Troubleshooting
| Symptom | Likely cause / fix |
|---|---|
| Admin edit not visible on site | `REVALIDATE_SECRET` mismatch or wrong `FRONTEND_REVALIDATE_URL`; check API logs for the revalidate call; use Tools → Revalidate all |
| Admin login loops to login page | Cookie not set: ensure browser calls go through `/backend/*` rewrite and `FRONTEND_ORIGIN` matches the real domain; check `Secure` cookie requires HTTPS |
| 403 on admin writes | Missing `X-Requested-With` header or Origin mismatch |
| First request to API is very slow | Cold start; confirm uptime monitor is running; the first request after sleep may take ~30–60 s (retries handle it) |
| Contact email not arriving | `CONTACT_NOTIFY_EMAIL` is not the email your Resend account was registered with (test sender limit) / `MAIL_FROM` wrong; message is still in Admin → Messages |
| Images blocked | Add Cloudinary domain to `next.config` image config and CSP `img-src` |
| Demo iframe blank | Host not in allowlist/CSP `frame-src`; Space sleeping; use "Open in new tab" |
| Build fails fetching API | API asleep or `BACKEND_URL` wrong; wake and redeploy |

## 12. Deviations log
_(Record anything you did differently from this guide, with date.)_
