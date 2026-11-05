# PROJECT PLAN

> Part-time estimate (3–4 h/day with AI agents): **~3 weeks**. Full-time: ~1–1.5 weeks.
> Each phase has a matching prompt in `build-prompt.md` (same numbering).

## Phase overview

| # | Phase | Output | Est. | Depends on |
|---|---|---|---|---|
| 0 | Repo scaffold & tooling | Monorepo, linting, CI skeleton, env templates, Neon dev branch | 0.5 d | — |
| 1 | Backend foundation | FastAPI app, config, async DB, Alembic, models, auth, seed/CLI | 1.5 d | 0 |
| 2 | Backend content APIs | Public + admin CRUD for all content types, visibility logic, tests | 2 d | 1 |
| 3 | Integrations | Cloudinary uploads, contact + Resend + Turnstile, revalidation hook, link checker, export | 1.5 d | 2 |
| 4 | Frontend foundation | Next.js app, design tokens, layout, theme, typed API client, proxy | 1.5 d | 0, 2 |
| 5 | Public site | All public pages/sections, SEO, RSS, sitemap | 3 d | 4 |
| 6 | Admin dashboard | Login, dashboard, all CRUD screens, markdown editor, media, messages, settings | 3.5 d | 3, 4 |
| 7 | Polish: perf, a11y, SEO, security | Lighthouse ≥ 95, CSP, axe clean | 1 d | 5, 6 |
| 8 | Testing & CI | Pytest, Vitest, Playwright, GitHub Actions | 1 d | 5, 6 |
| 9 | Deployment | Production on Vercel + Render + Neon + Cloudinary + Resend | 0.5 d | 7, 8 |
| 10 | Content & launch | Real content, link check, final QA, share | 1 d | 9 |

## Milestones
- **M1 – API ready:** Phases 0–3 done; all endpoints pass tests; Swagger usable.
- **M2 – Site visible:** Phases 4–5 done; public site renders seeded data.
- **M3 – Zero-touch achieved:** Phase 6 done; owner can manage everything from `/admin`.
- **M4 – Production:** Phases 7–9 done; live URL.
- **M5 – Launch:** Phase 10 done; real content; resume shared.

## Detailed checklist

### Phase 0 — Scaffold
- [ ] Create repo with `frontend/`, `backend/`, `docs/`, root `README.md`, `AGENTS.md`
- [ ] Put all docs from this package in `docs/` (`README.md`, `AGENTS.md`, `WEBSITE_AGENT_STARTER.md` stay at repo root)
- [ ] Run the starter bootstrap once (sources → `.website-agent/sources/`, git-ignored; `.website-agent/setup-report.md` tracked)
- [ ] Neon (free): create project, a `dev` branch for local work (and keep `main` for production); put the `dev` connection string in `backend/.env` as `DATABASE_URL` (asyncpg form). **No Docker needed.**
- [ ] `.gitignore`, `.editorconfig`, `.env.example` (root, backend, frontend)
- [ ] Backend: venv, `requirements.txt`, `requirements-dev.txt`, Ruff config, Pytest config
- [ ] Frontend: Next.js + TS strict + Tailwind + ESLint + Prettier + Vitest
- [ ] GitHub Actions skeleton (lint + test)

### Phase 1 — Backend foundation
- [ ] `app/core/config.py` (pydantic-settings), logging, error handlers
- [ ] Async SQLAlchemy engine/session; Alembic async env
- [ ] All models per `DATABASE.md`; first migration
- [ ] Security: Argon2 hashing, JWT cookie session, lockout, CSRF header + Origin check
- [ ] `/auth/*` endpoints; `/health`
- [ ] CLI: `seed`, `create-admin`, `reset-admin-password`
- [ ] Tests: auth happy path, lockout, cookie flags

### Phase 2 — Content APIs
- [ ] Repository/service layer per entity; Pydantic schemas (in/out)
- [ ] Admin CRUD + reorder endpoints (`API_SPEC.md` §5)
- [ ] Public read endpoints incl. aggregated `/public/home` and `/public/site`
- [ ] Visibility rule (PUB-17) implemented in **one** service function with unit tests
- [ ] Slug generation/uniqueness; Markdown reading-time util
- [ ] Tests: CRUD, validation, publish/unpublish, visibility matrix

### Phase 3 — Integrations
- [ ] Cloudinary service (image + PDF), validation (MIME sniffing, size), media table
- [ ] Contact endpoint: validation, honeypot, Turnstile verify, rate limit, store, email via Resend (BackgroundTasks)
- [ ] Forgot/reset password email flow
- [ ] Revalidation service: after every admin write → `POST {FRONTEND_REVALIDATE_URL}`
- [ ] Link checker endpoint; export endpoint
- [ ] Tests with mocked external services

### Phase 4 — Frontend foundation
- [ ] Tokens from `DESIGN.md` into Tailwind/CSS variables; light + dark
- [ ] `next/font`, `next-themes` (no flash), base layout, header/footer shells
- [ ] `openapi-typescript` generated types; typed fetch wrapper with retry/backoff + tags
- [ ] `/backend/*` rewrite to API for browser calls; `/api/revalidate` route handler
- [ ] UI primitives (Button, Badge, Card, Input, Dialog, Toast, Tabs, Skeleton)

### Phase 5 — Public site
- [ ] Hero, About, Featured Projects, Skills, Experience, Contact
- [ ] Projects list + detail; filters
- [ ] Demos list + click-to-load iframe
- [ ] Testimonials, Blog list/detail, RSS
- [ ] Section visibility wiring (nav, routes, sitemap)
- [ ] `/resume`, 404, error boundaries, metadata, JSON-LD, OG images, sitemap, robots

### Phase 6 — Admin
- [ ] Login/logout, route guard (middleware + server check)
- [ ] Dashboard, Profile, Socials, Projects, Skills, Experience, Testimonials, Blog, Demos, Messages, Media, Settings
- [ ] Markdown editor w/ preview + upload
- [ ] Drag-and-drop reorder (dnd-kit)
- [ ] Save → toast "Live in a few seconds"
- [ ] Link checker UI, export button, change password

### Phase 7 — Polish
- [ ] Lighthouse ≥ 95 ×4 on mobile; bundle analysis
- [ ] axe/pa11y clean; keyboard walkthrough
- [ ] CSP + security headers verified (securityheaders.com style check)
- [ ] Reduced-motion; print stylesheet for About/Resume (optional)

### Phase 8 — Testing & CI
- [ ] Backend: unit + API tests, coverage ≥ 80% on services
- [ ] Frontend: Vitest for utils/components; Playwright: public smoke, contact (mocked), admin login → create project → appears on site
- [ ] CI on PR + main; required checks

### Phase 9 — Deployment
- [ ] Follow `DEPLOYMENT.md` exactly; record any deviations back into the doc
- [ ] Run migrations + seed in prod; set secrets
- [ ] Uptime monitor on `/api/v1/health`

### Phase 10 — Launch
- [ ] Enter real content; upload resume
- [ ] Run link checker; fix everything flagged
- [ ] Test on real phone + 2 browsers
- [ ] Add URL to GitHub/LinkedIn/CV
- [ ] Calendar reminder: monthly export + quarterly dependency update

## Working agreement with AI agents
- One phase = one branch = one PR. Merge only when the phase's acceptance criteria and CI pass.
- The agent must read `AGENTS.md` + the docs referenced in the phase prompt **before** coding.
- If a doc is ambiguous or wrong, the agent proposes a doc change first (do not silently diverge).
- Keep docs updated: any change to schema/API/env must update `DATABASE.md` / `API_SPEC.md` / `system-arch.md` in the same PR.

## Risk register
See `PRD.md` §10. Additional build risks: agent drift from the spec (mitigate with per-phase acceptance criteria), CORS/cookie issues across domains (mitigate with same-origin `/backend` proxy), and cold-start timeouts (mitigate with retry + uptime ping).
