# BUILD PROMPTS — Antigravity / Codex / OpenClaw

How to use:
1. Put all docs in place (`README.md`, `AGENTS.md`, `WEBSITE_AGENT_STARTER.md` at repo root; everything else in `docs/`).
2. In a fresh agent session paste the **Kickoff prompt** once.
3. Then paste **Phase N** prompts one at a time, in order. Review the diff and run the verification commands yourself before merging each phase.
4. Start a new session per phase if context gets long; paste the Kickoff prompt again (it is short).

Placeholders: `{{YOUR_NAME}}`, `{{DOMAIN}}`. Replace them in `docs/PRD.md` and wherever the agent asks.

---

## Kickoff prompt (paste at the start of every session)

```
You are building an admin-managed full-stack developer portfolio (Next.js + FastAPI + PostgreSQL).

Step 1 — Bootstrap skills/tools (first session only; skip if .website-agent/setup-report.md already exists):
Read WEBSITE_AGENT_STARTER.md and follow its bootstrap instructions: download the listed sources into .website-agent/sources/, add that path to .gitignore, activate only what is relevant per phase, and write .website-agent/setup-report.md with real results. Do not overwrite AGENTS.md or docs/DESIGN.md with anything from downloaded repositories.

Step 2 — Load project context:
Read AGENTS.md, then docs/PRD.md, docs/PROJECT_PLAN.md, docs/system-arch.md, docs/DATABASE.md, docs/API_SPEC.md, docs/APPLICATION_FLOW.md and docs/DESIGN.md. These are the source of truth. If anything is ambiguous or contradictory, stop and propose a doc fix instead of guessing.

Rules: everything must stay 100% free (no paid services, plans or domains); one phase = one branch = one PR; follow AGENTS.md definition of done; never invent owner facts (testimonials, metrics, employers); do not deploy, publish, spend money or send external messages; report real command output, including what failed or was not run.

Reply with a 10-line summary of your understanding and the current repo state. Then wait for the phase prompt.
```

---

## Phase 0 — Scaffold & tooling

```
Phase 0: repository scaffold. Branch: phase-0-scaffold.
Skills: Writing Plans (brief), Context7 (current Next.js/Tailwind/FastAPI setup), Ponytail.

Do:
1. Create the structure from docs/system-arch.md §4: backend/, frontend/, docs/, .github/workflows/, root .gitignore (include .env*, !.env.example, .website-agent/sources/, node_modules, .venv, __pycache__, .next), .editorconfig, root .env.example.
2. Backend: Python 3.12 project with requirements.txt and requirements-dev.txt (versions pinned after checking current stable via Context7/PyPI), pyproject.toml with Ruff + Pytest config, backend/.env.example listing every variable in docs/system-arch.md §8, a minimal FastAPI app with /api/v1/health returning {"status":"ok"} and one passing test.
3. Frontend: Next.js latest stable (App Router, TypeScript strict, src/ dir, pnpm), Tailwind, ESLint, Prettier, Vitest with one passing test, scripts: dev, build, lint, typecheck, test, e2e (placeholder), gen:api (placeholder that reads BACKEND_URL/openapi.json via openapi-typescript). frontend/.env.example with the frontend variables.
4. GitHub Actions ci.yml: backend job (Postgres service, ruff, pytest) and frontend job (pnpm install --frozen-lockfile, lint, typecheck, test, build).
5. Update README.md quick-start if any command differs.

Acceptance: backend can connect to the Neon `dev` branch via DATABASE_URL in backend/.env (the owner supplies the URL; do NOT use Docker and do NOT create docker-compose files); backend health endpoint + test pass; frontend builds; CI file is valid; no secrets committed.
Verify (run and show output): cd backend && pytest -q && ruff check .; cd frontend && pnpm lint && pnpm typecheck && pnpm test && pnpm build.
```

---

## Phase 1 — Backend foundation

```
Phase 1: backend foundation. Branch: phase-1-backend-foundation.
Skills: Context7 (FastAPI, SQLAlchemy 2 async, Alembic, pydantic-settings, argon2-cffi, PyJWT versions in use), Test-Driven Development, Systematic Debugging if anything fails, Differential Review on the auth code before finishing.

Read docs/system-arch.md §5, docs/DATABASE.md, docs/API_SPEC.md §1–3.

Do:
1. app/core: config.py (pydantic-settings; fail fast on missing prod vars), logging.py (JSON logs + request id), errors.py (error format from API_SPEC §1), security.py (Argon2id hash/verify, JWT create/decode), rate_limit.py (slowapi).
2. app/db: async engine/session; Alembic configured for async; models for ALL tables in docs/DATABASE.md; generate and review the first migration (CHECK constraints, indexes, singleton CHECK id=1).
3. app/api/deps.py: db session, current_admin (cookie), csrf_guard (X-Requested-With + Origin == FRONTEND_ORIGIN) for state-changing methods.
4. Auth endpoints per API_SPEC §3: login (lockout after 5 failures for 15 min, generic errors), logout, me, change-password (min 12 chars). Forgot/reset endpoints can be stubbed until Phase 3 but must exist with tests for the token logic.
5. CLI (app/cli.py, argparse or typer): seed [--sample], create-admin, reset-admin-password. Seed per DATABASE.md §3 (no sample data unless --sample).
6. Health endpoints /health and /health/db. In production disable /docs and /openapi.json (flag for local/staging).

Tests: login success/failure/lockout, cookie flags (HttpOnly, Secure in prod, SameSite=Lax), CSRF rejection, protected route returns 401, seed idempotency.

Acceptance: migrations apply on a clean DB; all tests pass; Ruff clean; no secrets in logs.
Verify: alembic upgrade head; python -m app.cli seed --sample; pytest -q; ruff check . && ruff format --check .
```

---

## Phase 2 — Backend content APIs

```
Phase 2: content APIs. Branch: phase-2-content-apis.
Skills: Writing Plans, Test-Driven Development, Ponytail (generic helpers instead of 10 copy-pasted CRUDs where it stays readable).

Read docs/API_SPEC.md §4–5, docs/DATABASE.md, docs/system-arch.md §5.3.

Do:
1. Pydantic in/out schemas for every resource; validation rules from DATABASE.md §2 (URL schemes, slug regex, list limits, embed host allowlist).
2. Services + admin routers for: profile, settings, social-links, projects, skill-categories, skills, experiences, testimonials, blog-posts, demos (CRUD, reorder, publish where specified). Slug generation with collision suffix; reading-time util; published_at set on first publish.
3. services/visibility.py with compute_sections() exactly as system-arch §5.3, plus unit tests covering the full matrix (toggle on/off × zero/one/many items, contact_enabled).
4. Public routers per API_SPEC §4: /public/site, /public/home (hidden sections => null and NOT queried), /public/projects(+slug), /public/demos, /public/blog, /public/testimonials, /public/sitemap-data, /public/resume (302). Hidden section endpoints return 404. Unpublished items never leak.
5. Revalidation hook points: create services/revalidate.py with a function `revalidate(tags, paths)` that is called from every admin write using the map in API_SPEC §7 (implementation may be a no-op/logging stub until Phase 3, but the call sites and the tag map must be complete and tested with a mock).
6. Cache-Control headers on public GETs.

Tests: CRUD per resource, validation errors, slug conflicts, publish/unpublish, unpublished hidden from public, visibility matrix through /public/site and /public/home, revalidate called with the right tags per write.

Acceptance: every endpoint in API_SPEC §4–5 (except media/contact/tools) exists, is typed in OpenAPI, and is tested; coverage >= 80% on services.
Verify: pytest -q --cov=app/services; ruff check .
```

---

## Phase 3 — Integrations (media, contact, email, revalidation, tools)

```
Phase 3: integrations. Branch: phase-3-integrations.
Skills: Context7 (Cloudinary Python SDK, Resend API, Cloudflare Turnstile verify), Test-Driven Development with mocked HTTP, Differential Review (uploads, contact endpoint, password-reset tokens, secrets handling) before finishing — validate each finding before reporting it.

Read docs/API_SPEC.md §4.1, §5.1, §6, §7, docs/system-arch.md §5.4–5.7, docs/APPLICATION_FLOW.md §6–7, §10.

Do:
1. services/media.py: content-sniffed MIME validation, size limits, image dimension cap; Cloudinary upload/delete; media_assets rows; endpoints POST /admin/media/image, POST /admin/media/resume (replace profile resume + delete old asset), GET/DELETE /admin/media.
2. services/turnstile.py and POST /public/contact: honeypot, Turnstile verify, validation, rate limit (RATE_LIMIT_CONTACT), store message first (status=new, ip_hash with daily salt, no raw IP), then background email via services/mail.py (Resend over httpx), set notified_at on success, log (not raise) on failure.
3. Admin messages endpoints (list/search/status/delete/bulk; opening marks read).
4. Forgot/reset password: single-use hashed token, 30-minute expiry, always 202 on forgot, email via Resend.
5. services/revalidate.py: real implementation POSTing to FRONTEND_REVALIDATE_URL with x-revalidate-secret, 2 retries with backoff, runs in background, never blocks or fails the admin response.
6. Tools: POST /admin/tools/check-links (HEAD→GET fallback, 8 s timeout, concurrency cap, stores projects.link_status), GET /admin/tools/export (all tables except password hashes/tokens), POST /admin/tools/revalidate-all. GET /admin/dashboard.
7. SSRF safety for link checker: only http(s), block private/loopback/link-local addresses.

Tests: mocked Cloudinary/Resend/Turnstile; upload rejects wrong MIME/oversize; spam honeypot; rate limit 429; message stored even when email fails; reset token single-use/expiry; revalidate retries; link-checker SSRF blocks.

Acceptance: all behaviors in API_SPEC §4.1/§5/§6/§7 implemented; no secret appears in logs or responses.
Verify: pytest -q && ruff check .; run the server and exercise endpoints via /docs locally.
```

---

## Phase 4 — Frontend foundation (design system, API layer)

```
Phase 4: frontend foundation. Branch: phase-4-frontend-foundation.
Skills: Awesome DESIGN.md (reference only) → Taste Skill (visual direction for a minimal modern developer portfolio) → record any chosen refinements in docs/DESIGN.md (do not replace its tokens without noting why); Context7 (Next.js App Router caching/revalidateTag, next-themes, Tailwind current setup); Vercel Web Design Guidelines for component review.

Read docs/DESIGN.md, docs/system-arch.md §6, docs/API_SPEC.md §7.

Do:
1. Design tokens from DESIGN.md as CSS variables (light/dark) mapped into Tailwind; next/font (Inter + JetBrains Mono); next-themes with no theme flash and system default.
2. Primitives: Button, Badge, Chip, Card, Input/Textarea/Label/FieldError, Dialog/Sheet, Toast, Tabs, Skeleton, SectionHeading, ThemeToggle. Accessible (focus rings, aria, keyboard), reduced-motion aware.
3. lib/api: server.ts (fetch with next.tags, revalidate 86400, retry/backoff up to ~60 s for cold starts, typed errors, last-good fallback behavior), client.ts (credentials include, CSRF header, JSON errors), types.gen.ts via `pnpm gen:api` from the running backend.
4. next.config.ts: rewrite /backend/:path* -> ${BACKEND_URL}/api/v1/:path*, Cloudinary image config, security headers + CSP from system-arch §6.4.
5. app/api/revalidate/route.ts: constant-time secret check, revalidateTag/revalidatePath, JSON response, 401 on bad secret.
6. Base layout with header/footer shells, mobile sheet menu, skip-to-content link; middleware.ts gating /admin per system-arch §6.3.
7. A /styleguide route (dev-only) showing all primitives in light/dark.
8. DESIGN EXPLORATION (do this BEFORE finishing the primitives): read docs/DESIGN.md §10 and study 2–3 relevant references in .website-agent/sources/awesome-design-md (principles only, no brand copying). Use Taste Skill to propose TWO distinct visual directions for the minimal-modern portfolio, each with a signature element. Build a static prototype of the Hero + one ProjectCard + Contact block for each direction (sample data, clearly labeled), capture screenshots (390 and 1280 px, light + dark), and STOP to ask the owner to choose or mix. Record the chosen direction as the 5-line design brief in docs/DESIGN.md §10.1. Then finish primitives to match it.

Acceptance: components match DESIGN.md; keyboard + screen-reader sanity; theme toggle persists; revalidate route tested (unit); typed client compiles against generated types.
Verify: pnpm lint && pnpm typecheck && pnpm test && pnpm build; open /styleguide with Playwright MCP (or available browser tool) at 390/768/1280 px in both themes and attach real screenshots.
```

---

## Phase 5 — Public site

```
Phase 5: public site. Branch: phase-5-public-site.
Skills: Taste Skill (layout/imagery direction) → Impeccable (critique, then polish typography/spacing/hierarchy/responsiveness); Vercel Web Design Guidelines (a11y/forms/interaction review); Playwright MCP for real browser checks; Systematic Debugging for any defect.

Read docs/PRD.md §6.1, docs/DESIGN.md §4, docs/APPLICATION_FLOW.md §1–3, §8, docs/API_SPEC.md §4.

Do:
1. Home (/) via a single server fetch of /public/home (tags: site, home): Hero, About (+quick facts, years of experience from started_career_on), Featured Projects, Skills, Experience timeline (tabs only if >1 kind), ML Demos*, Testimonials*, Blog preview*, Contact. (*) render only when the API returns non-null data; nav and anchors derive from `sections` flags.
2. /projects (category filter, search optional) and /projects/[slug] (case study per DESIGN §4.4, generateStaticParams, prev/next, metrics cards, gallery, linked demo). 404 when unpublished.
3. /demos with DemoFrame: click-to-load sandboxed lazy iframe, open-in-new-tab and source fallbacks, "waking up" hint. 404 if the section is hidden.
4. /blog and /blog/[slug]: react-markdown + remark-gfm + rehype-sanitize + shiki, TOC for >= 3 headings, reading time, tags, RSS at /rss.xml. 404 if hidden.
5. Contact form: react-hook-form + zod, Turnstile widget, honeypot field, 60 s patience with one auto-retry, success/error states, accessible status announcements.
6. /resume route handler -> 302 to profile.resume_url (404 with friendly page if none).
7. SEO: generateMetadata per page, OpenGraph/Twitter, next/og default image, sitemap.ts and robots.ts using /public/sitemap-data (hidden sections excluded), JSON-LD Person (home) and Article (posts), canonical URLs.
8. not-found.tsx, error.tsx, maintenance fallback when the API is unreachable and no cache exists.
9. DESIGN QUALITY: implement the chosen signature element and follow docs/DESIGN.md §10 craft rules. Run the §10.4 quality gate: screenshots at 390/768/1280/1536 px light+dark; at least TWO Impeccable critique→polish rounds (list issues found, fix, re-screenshot); squint, 200% zoom and long-text tests. Reject anything matching §10.3 anti-patterns. Send the owner the screenshots for approval before moving on.
10. Use REAL content from the API only. For local work use `seed --sample` data clearly labeled as sample. Never invent testimonials, metrics or employers.

Acceptance: PRD PUB-01..PUB-17 satisfied; empty Blog/Testimonials/Demos produce no nav link, no section, no route content and no fetch; Lighthouse mobile >= 90 locally (>= 95 targeted in Phase 7).
Verify: pnpm lint && pnpm typecheck && pnpm test && pnpm build; run `pnpm start`; with Playwright MCP exercise: nav, theme toggle, project filter, project page, demo launch, contact validation, mobile menu; capture screenshots at 390/768/1280 px (light+dark); check console errors and failed requests; test with sample data both full and with blog/testimonials unpublished.
```

---

## Phase 6 — Admin dashboard

```
Phase 6: admin dashboard. Branch: phase-6-admin.
Skills: Vercel Web Design Guidelines (forms, focus, keyboard), Test-Driven Development for form/validation logic, Playwright MCP for flows, Differential Review (admin auth boundary, upload UI, Markdown rendering/XSS) before finishing.

Read docs/PRD.md §6.2, docs/DESIGN.md §4.7, docs/API_SPEC.md §3 and §5, docs/APPLICATION_FLOW.md §4–5, §9–10.

Do:
1. /admin/login, /admin/forgot, /admin/reset; session check via GET /auth/me; redirect with return path on 401.
2. Admin shell: sidebar (sheet on mobile), top bar (View site, theme toggle, logout), noindex, no caching.
3. Screens: Dashboard (counts, unread messages, recent edits, broken links, quick add), Profile (+avatar and resume upload), Social links, Projects (list/search/filter, editor with tech chips, metrics/gallery repeaters, publish toggle, link-status badges), Skills & categories, Experience, Testimonials, Blog (Markdown editor with live preview + image upload, draft/publish), ML demos (embed host validation feedback), Messages inbox (search, read/unread, archive, spam, delete, mailto reply), Media library, Settings (SEO, theme default, section toggles with an explanation of the "toggle AND has published items" rule, contact settings, allowed embed hosts, change password), Tools (check links, export JSON, revalidate all).
4. Drag-and-drop reorder (dnd-kit) with keyboard support; optimistic UI with rollback on error.
5. After each save: toast "Saved. Live in a few seconds" + "View on site" link. Unsaved-changes guard. Server validation errors mapped to fields.
6. TanStack Query for data; typed with generated API types; all writes send the CSRF header.

Acceptance: every PRD ADM-* item works end-to-end; keyboard-only operable; mobile usable.
Verify: lint/typecheck/test/build; Playwright MCP flow: login -> create project (published) -> see it on the public site within ~10 s -> unpublish -> gone; upload resume -> /resume serves it; toggle Blog with and without a published post; contact message appears in the inbox. Capture screenshots (390/1280 px) and report console/network errors.
```

---

## Phase 7 — Polish: performance, accessibility, SEO, security

```
Phase 7: polish. Branch: phase-7-polish.
Skills: Impeccable (audit then polish), Vercel Web Design Guidelines, Playwright MCP, Systematic Debugging, Differential Review for CSP/header changes.

Do:
1. Run Lighthouse (mobile) on /, /projects, /projects/[slug], /blog/[slug]. Fix until Performance/Accessibility/Best Practices/SEO >= 95 on /. Targets: LCP < 2.0 s, CLS < 0.1, first-load JS on / < 150 KB gzip. Use bundle analysis; lazy-load below-the-fold client code; ensure hero image priority, correct sizes/aspect ratios, font display swap.
2. Accessibility: axe checks, full keyboard walkthrough (skip link, menu, theme toggle, filters, demo launch, form), contrast in both themes, reduced motion, zoom 200%.
3. Security headers/CSP verified in the browser: Turnstile, Cloudinary images and demo embeds work; nothing is blocked unexpectedly; admin has X-Frame-Options DENY and noindex.
4. SEO validation: sitemap/robots/RSS, structured data, OG preview, no hidden-section URLs in the sitemap.
5. Final visual polish with Impeccable (full audit, then polish) on Hero, project cards, case-study page, blog article, demos, contact and admin tables; verify micro-interactions, focus states, dark-mode details, 404/empty/loading states, favicon and OG image. Re-run the docs/DESIGN.md §10.4 quality gate and attach before/after screenshots.

Acceptance: measured numbers reported (not claimed); regressions fixed; docs/DESIGN.md updated if tokens changed.
Verify: show Lighthouse scores per page, axe results, header check output, and screenshots.
```

---

## Phase 8 — Testing & CI hardening

```
Phase 8: tests and CI. Branch: phase-8-testing-ci.
Skills: Test-Driven Development, Playwright MCP, Verification Before Completion.

Do:
1. Backend: fill coverage gaps (target >= 80% services), add regression tests for visibility, revalidation tags, auth lockout, upload validation, contact flow.
2. Frontend: Vitest tests for utils (slug/date/reading-time display, visibility helpers, API client retry logic), key components (ProjectCard, DemoFrame, ContactForm validation).
3. Playwright e2e (against a local stack with seeded data): public smoke; project filter; contact form with mocked Turnstile/API; admin login -> create/publish project -> appears on site; section hide/show; resume redirect.
4. CI: backend + frontend jobs plus e2e job; generated API types freshness check (`pnpm gen:api` then `git diff --exit-code`); dependency audit step (non-blocking report); Dependabot config.
5. Add a short "Testing" section to README.md.

Acceptance: CI green on a clean clone; flaky tests fixed, not retried blindly.
Verify: run every suite locally and show real results; list anything not run and why.
```

---

## Phase 9 — Deployment preparation (human performs deployment)

```
Phase 9: deployment prep. Branch: phase-9-deploy-prep.
Skills: Differential Review (production config, headers, cookies, secrets), Verification Before Completion.
IMPORTANT: Do NOT deploy, create accounts, buy anything, or push secrets. Prepare files and checklists only; the owner will follow docs/DEPLOYMENT.md manually.

Do:
1. Confirm production behaviors: /docs and /openapi.json disabled when APP_ENV=production; Secure cookies; CORS not wildcard (same-origin proxy design); CSRF/Origin check uses FRONTEND_ORIGIN.
2. Provide render.yaml (optional) and vercel.json only if needed, matching docs/DEPLOYMENT.md exactly; ensure the Render start command runs migrations then Uvicorn; confirm backend works with Neon-style asyncpg SSL URLs (document the exact URL form).
3. Make the frontend build resilient to a sleeping API (retry/backoff) and verify with a simulated slow API.
4. Walk through docs/DEPLOYMENT.md against the codebase; fix any mismatch in code or in the doc.
5. Produce a final pre-flight report: env var table (names only, no values), commands run, what could not be verified without real services.

Acceptance: a human can deploy using only DEPLOYMENT.md; no undocumented step remains.
```

---

## Phase 10 — Content & launch QA

```
Phase 10: content and launch QA. Branch: phase-10-launch (or direct admin work after deployment).
Skills: Playwright MCP, Verification Before Completion.
Rules: use ONLY content the owner provides. Do not invent facts, metrics, testimonials or links.

Do (against the production URL, read-only unless the owner authorizes edits):
1. Walk through PRD §9 Definition of Done and report each item pass/fail with evidence.
2. Check every public link (live demos, repos, socials, resume) and report broken ones.
3. Test on mobile and desktop widths in both themes; capture screenshots; report console errors/failed requests.
4. Verify blog/testimonials/demos hide when empty and appear when the first item is published (on production only if the owner authorizes creating and removing a test item).
5. Share-preview sanity (OG tags present), sitemap contents, robots.
6. Produce a punch list ordered by severity.

Acceptance: punch list empty or explicitly accepted by the owner.
```

---

## Handy mid-phase prompts

**Debugging**
```
Use Systematic Debugging. Reproduce first and show the exact failing command/output. List 2–3 hypotheses with evidence for/against, test the most likely one, fix the root cause (not the symptom), add a regression test, then rerun the affected checks and show real output.
```

**Spec drift check**
```
Compare the current implementation of <area> with docs/API_SPEC.md and docs/DATABASE.md. List every mismatch (code vs doc), decide per item whether the code or the doc should change, and fix with a small PR. Do not change behavior silently.
```

**Security review of a diff**
```
Apply Differential Review to the diff between main and this branch, focusing on auth, sessions, uploads, contact endpoint and secrets. Validate each suspected issue by reading the surrounding code or writing a failing test before reporting it as confirmed. List unconfirmed concerns separately.
```

**Final report format**
```
End with: (1) what changed and how to run it, (2) skills/tools used and their status (installed / manually loaded / reused / unavailable), (3) checks executed with real results, (4) screenshot paths, (5) failed or unrun checks, (6) known risks and next step.
```
