# Portfolio — Full-Stack, Admin-Managed

A minimal, fast, recruiter-focused developer portfolio (Web + AI/ML/DL). All content — projects, live links, social links, skills, experience, resume, blog, testimonials, ML demos, SEO, section visibility — is managed from a private **admin dashboard**. Deploy once; update forever from `/admin`.

## Highlights
- **Next.js** (App Router, TypeScript, Tailwind) public site: static/ISR, dark/light, English.
- **FastAPI + PostgreSQL** backend with JWT cookie auth, Alembic migrations, typed OpenAPI.
- **Custom admin** at `/admin`: CRUD for everything, Markdown editor, media uploads, drag-and-drop ordering, messages inbox, link checker, JSON export.
- **Instant updates:** every admin save triggers on-demand revalidation of the affected pages.
- **Smart sections:** Blog / Testimonials / Demos auto-hide when empty (no nav item, no route, no requests).
- **Live ML demos:** click-to-load embeds (Hugging Face Spaces, Streamlit, Gradio).
- **100% free hosting ($0):** Vercel Hobby + Render free + Neon free + Cloudinary free + Resend free + Turnstile + UptimeRobot free, on free `*.vercel.app` URLs.

## Documentation map

| File | Purpose |
|---|---|
| `docs/PRD.md` | What we are building and why; requirements and acceptance |
| `docs/PROJECT_PLAN.md` | Phases, milestones, checklists |
| `docs/DESIGN.md` | Visual design system, page layouts, components |
| `docs/system-arch.md` | Architecture, stack, repo layout, security, env vars |
| `docs/DATABASE.md` | Tables, columns, constraints, indexes |
| `docs/API_SPEC.md` | REST endpoints, auth, errors, revalidation tags |
| `docs/APPLICATION_FLOW.md` | User/admin/system flows with diagrams |
| `docs/DEPLOYMENT.md` | Step-by-step production setup and operations |
| `AGENTS.md` | Rules for AI coding agents (Antigravity / Codex / OpenClaw) |
| `docs/build-prompt.md` | Phase-by-phase prompts to build the project with an agent |
| `WEBSITE_AGENT_STARTER.md` | Skills/tools bootstrap for the agent (design, Playwright, Context7, debugging, review) — keep at repo root |

## Repo layout (target)

```
portfolio/
├─ README.md
├─ AGENTS.md
├─ .env.example
├─ docs/                       # all docs above
├─ backend/                    # FastAPI
└─ frontend/                   # Next.js (public site + /admin)
```
Detailed trees are in `docs/system-arch.md`.

## Quick start (local)

Prerequisites: Node 20+, pnpm, Python 3.12, a free Neon account (no Docker needed).

```bash
# 1) Database (Neon, free): create a project, then a branch named `dev`.
#    Copy its connection string into backend/.env as DATABASE_URL
#    in the form postgresql+asyncpg://USER:PASS@HOST/DB?ssl=require
#    (keep the production data on the `main` branch; never point local dev at it)

# 2) Backend
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
cp .env.example .env                                 # fill values
alembic upgrade head
python -m app.cli seed --sample                      # creates admin + sample content (local dev only)
uvicorn app.main:app --reload --port 8000

# 3) Frontend (new terminal)
cd frontend
pnpm install
cp .env.example .env.local                           # fill values
pnpm gen:api                                         # generate TS types from OpenAPI
pnpm dev                                             # http://localhost:3000
```

Admin: `http://localhost:3000/admin` (credentials from backend `.env`: `ADMIN_EMAIL` / `ADMIN_PASSWORD`).

## Common commands

| Task | Command |
|---|---|
| Backend tests | `cd backend && pytest -q` |
| Backend lint/format | `ruff check . && ruff format .` |
| New migration | `alembic revision --autogenerate -m "message"` |
| Frontend dev/build | `pnpm dev` / `pnpm build` |
| Frontend lint/types/tests | `pnpm lint && pnpm typecheck && pnpm test` |
| E2E | `pnpm e2e` |
| Regenerate API types | `pnpm gen:api` |

## Testing

### Backend Unit & Integration Tests
Run tests with isolated in-memory database and zero external network calls:
```bash
cd backend
pytest -q
```
Linting and formatting:
```bash
ruff check .
ruff format --check .
```

### Frontend Tests & Type Checking
Unit tests (Vitest) for components, helpers, and visibility rules:
```bash
cd frontend
pnpm test
```
Static analysis and production build verification:
```bash
pnpm lint
pnpm typecheck
pnpm build
```

## Build order (with an AI agent)
1. Create the repo, copy these docs in (`README.md`, `AGENTS.md` and `WEBSITE_AGENT_STARTER.md` at root, the rest in `docs/`).
2. Open `docs/build-prompt.md`; paste the **Kickoff prompt** once per agent session (it bootstraps the starter skills the first time), then run **Phase 0 → 10** in order.
3. After each phase: run its verification commands, review the diff, merge.
4. Deploy using `docs/DEPLOYMENT.md`.

## License
Choose before publishing (MIT recommended for the code; content/photos remain yours).
