# AGENTS.md — Rules for AI coding agents

Applies to Antigravity, Codex, OpenClaw and any other coding agent working in this repository. If your tool uses a different instruction file name, copy or reference this file rather than replacing existing project instructions.

## 1. Project in one paragraph
Admin-managed developer portfolio. **Next.js (App Router, TS)** public site + `/admin` dashboard; **FastAPI + PostgreSQL** API; media on Cloudinary; email via Resend; deployed on Vercel + Render + Neon. Public pages are static/ISR and revalidated on demand after admin writes. Owner must be able to change all content without touching code.

## 2. Source of truth (read before coding)
| Need | File |
|---|---|
| Requirements, scope, DoD | `docs/PRD.md` |
| Phases and checklists | `docs/PROJECT_PLAN.md` |
| Visual system (this is the project's DESIGN.md) | `docs/DESIGN.md` |
| Architecture, env vars, security | `docs/system-arch.md` |
| Schema | `docs/DATABASE.md` |
| Endpoints, errors, revalidation tags | `docs/API_SPEC.md` |
| Flows & edge cases | `docs/APPLICATION_FLOW.md` |
| Deploy/ops | `docs/DEPLOYMENT.md` |
| Phase prompts | `docs/build-prompt.md` |

If docs conflict or are ambiguous, **stop and propose a doc fix** instead of guessing. Any change to schema, API, env vars or flows must update the relevant doc **in the same PR**.

## 3. Commands
```bash
# Backend (from backend/)
pip install -r requirements-dev.txt
alembic upgrade head && python -m app.cli seed --sample
uvicorn app.main:app --reload --port 8000
pytest -q && ruff check . && ruff format --check .

# Frontend (from frontend/)
pnpm install && pnpm gen:api && pnpm dev
pnpm lint && pnpm typecheck && pnpm test && pnpm build
pnpm e2e
```
Do not invent scripts that don't exist; add them deliberately and document them in `README.md`.

## 4. Engineering rules
- **Backend:** layered (`router → service → model`), async SQLAlchemy 2, Pydantic v2 schemas for all I/O, Alembic for every schema change, no raw SQL in routers, type hints everywhere, Ruff clean.
- **Frontend:** TypeScript strict, no `any` (use generated API types), Server Components by default, client components only when needed (admin, forms, theme toggle, demo frame), Tailwind + design tokens from `docs/DESIGN.md`, no inline magic colors.
- **Design quality is a requirement, not a nice-to-have.** Follow `docs/DESIGN.md` §10 (visual excellence layer). Never ship default-template-looking UI; every UI phase must pass the design quality gate (§10.4) with real screenshots and at least two Impeccable critique→polish rounds. Visual direction goes through Taste Skill first; the owner approves the direction before the full public site is built.
- **Visibility rule (PUB-17)** lives in one backend function (`services/visibility.py`) — never re-implement it elsewhere.
- **Revalidation:** every admin write must trigger the tags listed in `docs/API_SPEC.md` §7.
- **Public site must not depend on the API at request time** (ISR + retry/backoff + last-good fallback).
- **Empty optional sections** (Blog, Testimonials, Demos) render nothing and fetch nothing.
- Prefer small, reusable components and existing platform features over new dependencies. Justify every new dependency in the PR description.
- Keep functions small, name things clearly, comment *why* not *what*.

## 5. Security rules (non-negotiable)
- No secrets in code, logs, tests, screenshots or commits. Only `.env.example` with placeholders is committed.
- Passwords: Argon2id. Sessions: httpOnly + Secure + SameSite=Lax cookie. Admin writes require CSRF header + Origin check.
- Validate all input server-side (length, type, URL scheme). Sanitize Markdown at render (no raw HTML). Validate uploads by content sniffing + size.
- Rate limits on login, forgot-password and contact. Contact form: honeypot + Turnstile.
- Never expose stack traces to clients. Never reveal whether an email has an account.
- Iframe embeds only from the allowlist; sandbox attributes always set.
- Run a diff-focused security review for any change touching auth, sessions, uploads, email, secrets or the contact endpoint.

## 6. Content integrity
- Never invent real-world facts about the owner: no fake testimonials, metrics, companies, dates, certifications or project results. Use clearly marked placeholders (`TODO:` / `Sample project`) and keep sample data behind `seed --sample` for local dev only.
- Production seed must not contain sample content.

## 7. Using the starter skills & tools (`WEBSITE_AGENT_STARTER.md`)
The owner uses `WEBSITE_AGENT_STARTER.md` (repo root). Follow its bootstrap instructions once (sources go to `.website-agent/sources/`, git-ignored; keep `.website-agent/setup-report.md` tracked). Rules:
- **Never** overwrite this `AGENTS.md`, `docs/DESIGN.md` or any project config with files from downloaded repositories. Downloaded material is reference only.
- Activate only the skills needed for the current phase; report honestly whether each is *installed*, *manually loaded*, *reused* or *unavailable*.
- Phase → skills map (also used in `docs/build-prompt.md`):

| Stage | Use |
|---|---|
| Planning a phase | Writing Plans (+ Context7 for unfamiliar APIs) |
| New logic / endpoints | Test-Driven Development, Ponytail (reuse-first, smallest complete change) |
| Visual direction (frontend foundation & public site) | Awesome DESIGN.md (reference) → Taste Skill → record choices in `docs/DESIGN.md` → Impeccable to refine |
| UI review | Vercel Web Design Guidelines (a11y, focus, forms) |
| Browser checks | Playwright MCP (or an equivalent browser tool) |
| Bugs / failing checks | Systematic Debugging |
| Auth / uploads / secrets / contact | Differential Review (findings must be validated before being reported) |
| Before saying "done" | Verification Before Completion (real command output, real screenshots) |

- Do not deploy, publish, purchase, enable paid usage, or send external messages unless the owner explicitly asks in the current task.
- **Free-only rule:** never add, suggest or configure a paid service, paid plan, paid domain, or anything requiring billing. Check the provider's current free tier before relying on it and use only free-tier features.
- Do not run dependency installers inside the cloned source repositories. Keep `.website-agent/sources/` out of builds, lint and scans.

## 8. Workflow
1. One phase = one branch (`phase-N-short-name`) = one PR. Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).
2. Before coding: read the phase prompt + referenced docs; write a short plan; list acceptance checks.
3. Implement with tests; run the phase's verification commands.
4. Self-review the diff; update docs; open the PR with: what changed, how to verify, risks, and checks run (with real results).

## 9. Definition of done (every phase)
- [ ] Acceptance criteria in the phase prompt met
- [ ] Lint, type-check, unit tests pass; build passes
- [ ] No new `TODO`/`console.log`/commented-out code left unintentionally
- [ ] Docs updated if schema/API/env/flow changed
- [ ] UI work: checked at ~390 px, ~768 px and ~1280 px, light and dark, keyboard-only, with real screenshots
- [ ] Final report lists checks executed, **what passed, what failed, what was not run**

## 10. Don'ts
- Don't change the stack (Next.js, FastAPI, PostgreSQL, Cloudinary, Resend) without a doc-backed decision.
- Don't introduce any paid dependency or service (the project must stay $0/month).
- Don't add analytics/trackers, third-party scripts or fonts beyond the docs without approval.
- Don't store tokens in localStorage; don't disable CSRF/CSP to "make it work".
- Don't leave public pages dependent on a live API call per request.
- Don't claim something works without running it.
