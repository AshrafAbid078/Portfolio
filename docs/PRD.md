# PRD — Admin-Managed Developer Portfolio

> Status: v1.0 (requirements confirmed with owner) · Owner: `{{YOUR_NAME}}` · Last updated: 2026-11-05

## 1. Overview

**One-liner:** A fast, minimal, recruiter-focused portfolio website for a web developer who also does AI/ML/DL, where *every piece of content* is managed from a private admin dashboard, so that after the first deploy the owner never needs to touch code or redeploy the backend to update the site.

### 1.1 Goals
1. Make a recruiter say "yes, let's talk" within **~30 seconds** of landing (role, stack, best projects, live links, resume, contact all visible fast).
2. Showcase **both** tracks: web/full-stack engineering and AI/ML/DL (with live demos where possible).
3. **Zero-touch content updates:** projects, links, skills, experience, resume, blog, testimonials, SEO, and section visibility are all editable from `/admin`.
4. Be a real full-stack project in itself (FastAPI + PostgreSQL + Next.js) that demonstrates production practices.
5. Run **100% free** (target **$0/month, no paid service anywhere**): free-tier hosting on the providers' own subdomains (`*.vercel.app`, `*.onrender.com`); a custom domain is optional and out of scope for v1.

### 1.2 Non-goals (v1)
- Multi-user accounts, roles, or public sign-up (single admin only).
- E-commerce, payments, comments, newsletters.
- Multi-language content (English only).
- Visitor analytics dashboard (candidate for v1.1; use a privacy-friendly third-party tool if wanted).
- Running ML inference on our own backend (demos are embedded from Hugging Face Spaces / Streamlit / Gradio / external links).

## 2. Users

| Persona | Needs | Key journeys |
|---|---|---|
| **Recruiter / hiring manager** (primary) | Quick scan: who, what role, what stack, proof of work, easy contact | Land → read hero → open 1–2 projects/live links → download resume → contact |
| **Engineer / collaborator** | Technical depth: architecture, repos, ML metrics, blog | Browse projects → case study → repo / demo → blog |
| **Owner / admin** (you) | Update anything fast, from laptop or phone, without code | Login → edit/add content → see it live in seconds |

## 3. Success Metrics
- Lighthouse (mobile) ≥ **95** for Performance, Accessibility, Best Practices, SEO on `/`.
- LCP < **2.0 s**, CLS < **0.1**, first-load JS on `/` < **150 KB gzip**.
- Admin edit → visible on public site in **≤ 10 s** (target ≤ 5 s).
- 0 dead live-project links at any time (link checker, see ADM-11).
- Contact form delivery success ≥ 99% (message always stored in DB even if email fails).

## 4. Confirmed Decisions

| Topic | Decision |
|---|---|
| Frontend | Next.js (App Router, TypeScript) |
| Backend | FastAPI (Python) + PostgreSQL, custom admin dashboard (inside the Next.js app at `/admin`) |
| Hosting | **Free tiers only:** Vercel (frontend), Render (API), Neon (Postgres), Cloudinary (media), Resend (email), Cloudflare Turnstile (anti-spam) |
| Features beyond default | Live ML demo playground, Testimonials, Blog |
| Testimonials/Blog rule | Optional sections: **auto-hidden when empty** and add **no cost** (no nav item, no route content, no extra requests, no empty UI) |
| Design | Minimal modern, dark/light toggle, English only |
| Tooling | Built with Antigravity / Codex / OpenClaw agents following these docs |

## 5. Scope & Priorities (MoSCoW)

### 5.1 Must (v1)
Hero, About, Projects (list + detail), Skills, Experience/Education timeline, Social links, Contact form (+email notification), Resume upload/download, ML Demo playground, Testimonials, Blog, Dark/Light, SEO, Admin dashboard with full CRUD, section visibility, auth.

### 5.2 Should (v1)
Link checker, content export (JSON), forgot-password by email, RSS feed, dynamic OG images, drag-and-drop ordering.

### 5.3 Could (v1.1+)
Content import/restore, privacy-friendly analytics, case-study templates, tag pages, command palette (⌘K), scheduled blog publishing.

## 6. Functional Requirements

### 6.1 Public site
| ID | Requirement | Pri |
|---|---|---|
| PUB-01 | Home is a single page with sections in this order: Hero → About → Featured Projects → Skills → Experience → ML Demos* → Testimonials* → Blog* → Contact (* = conditional, see PUB-17). | Must |
| PUB-02 | Sticky header: name/logo, anchor nav (only visible sections), theme toggle, **Resume** button, **Contact** CTA; mobile menu. | Must |
| PUB-03 | Hero: full name, headline (e.g., "Full-Stack Developer & AI/ML Engineer"), tagline, availability badge, primary CTAs (View Projects, Download Resume, Contact), social icons. | Must |
| PUB-04 | `/projects` lists all published projects with category filter (All / Web / Full-stack / ML / DL / Other) and sort by featured/recent. | Must |
| PUB-05 | `/projects/[slug]` case-study page: summary, problem, solution, role, stack, highlights, metrics (e.g., accuracy/F1/latency), gallery, live URL, repo URL, linked demo. | Must |
| PUB-06 | Project cards show: cover, title, one-line summary, tech chips, status badge (Live / In progress / Archived), and **Live** + **Code** buttons. External links: `target=_blank rel="noopener noreferrer"`. | Must |
| PUB-07 | Skills grouped by category (e.g., Frontend, Backend, ML/DL, Data, DevOps/Tools) with icons. | Must |
| PUB-08 | Timeline for Experience, Education, Certifications, Achievements (filter tabs when >1 kind exists). | Must |
| PUB-09 | ML Demos: card grid; each demo opens inline via click-to-load iframe (HF Space / Streamlit / Gradio), with "Open in new tab" and "View source" fallbacks. Iframes never load until user clicks. | Must |
| PUB-10 | Testimonials: grid/carousel with name, role, company, quote, optional avatar and source link. | Must |
| PUB-11 | Blog: `/blog` list (tags, reading time), `/blog/[slug]` Markdown article with code highlighting, `rss.xml`. | Must |
| PUB-12 | Contact form: name, email, subject (optional), message; client + server validation; honeypot + Turnstile; clear success/error states; message is saved to DB first, then email is sent. | Must |
| PUB-13 | `/resume` always serves the latest uploaded PDF (stable URL). | Must |
| PUB-14 | Social links (GitHub, LinkedIn, X, Kaggle, Hugging Face, YouTube, Medium, Facebook, Instagram, email, custom) rendered in hero, contact, footer with correct icons. | Must |
| PUB-15 | Theme: system default, manual toggle, persisted, no flash on load. | Must |
| PUB-16 | Custom 404 and error pages; graceful behavior if the API is unreachable (serve last good static content). | Must |
| PUB-17 | **Section visibility rule:** a section (Projects, Skills, Experience, Demos, Testimonials, Blog, Contact) is shown iff `admin toggle = on` **AND** it has ≥1 published item. Hidden sections have no nav link, no anchor, no route (404), no sitemap entry, and no data fetched. | Must |
| PUB-18 | Footer: socials, copyright, "Built with" line, back-to-top. | Should |

### 6.2 Admin
| ID | Requirement | Pri |
|---|---|---|
| ADM-01 | Email + password login; httpOnly cookie session (7 days); logout; lockout after repeated failures. | Must |
| ADM-02 | Forgot/reset password via emailed one-time link (30-min expiry). | Should |
| ADM-03 | Dashboard: counts per content type, unread messages, recent edits, broken-link warnings, quick "add" buttons. | Must |
| ADM-04 | Full CRUD for: Profile, Social links, Projects, Skills (+categories), Experience, Testimonials, Blog posts, ML demos. Draft/published where relevant. | Must |
| ADM-05 | Drag-and-drop ordering for lists (projects, skills, social links, experience, testimonials, demos). | Should |
| ADM-06 | Markdown editor with live preview and image upload for project descriptions and blog posts. | Must |
| ADM-07 | Media: image upload (≤ 5 MB, JPG/PNG/WebP/AVIF), resume upload (PDF ≤ 10 MB); media library to reuse/delete assets. | Must |
| ADM-08 | Settings: site title/description/OG image, default theme, section toggles, contact notify email, footer text. | Must |
| ADM-09 | Messages inbox: new/read/archived/spam, delete, "Reply" (mailto), search. | Must |
| ADM-10 | Saving content triggers on-demand revalidation; UI shows "Live in a few seconds" with "View on site". | Must |
| ADM-11 | Link checker: on-demand check of all project live/repo/demo URLs; report broken ones. | Should |
| ADM-12 | Export all content as JSON (backup). | Should |
| ADM-13 | Change password; admin UI is mobile-friendly; `noindex`. | Must |

### 6.3 Content model (summary — full schema in `DATABASE.md`)
Profile (singleton) · Settings (singleton) · SocialLink · Project · SkillCategory/Skill · Experience (work/education/certification/achievement) · Testimonial · BlogPost · MlDemo · ContactMessage · MediaAsset · AdminUser.

## 7. Non-Functional Requirements

| Area | Requirement |
|---|---|
| Performance | Public pages statically generated (ISR) and served from CDN; backend sleeping/cold must **not** affect public page loads. Images via `next/image` + Cloudinary transforms; fonts via `next/font`. |
| Accessibility | WCAG 2.2 AA: keyboard navigation, focus rings, contrast ≥ 4.5:1, alt text, reduced-motion support. |
| Security | Argon2 password hashing, httpOnly+Secure+SameSite cookies, CSRF header + Origin check, rate limits (login, contact), strict CSP, Markdown sanitized, file type/size validation, secrets only in env vars. |
| Reliability | Public site works with API down; contact messages never lost; DB migrations are versioned (Alembic). |
| SEO | Per-page metadata, OpenGraph/Twitter cards, `sitemap.xml`, `robots.txt`, JSON-LD (`Person`, `Article`), clean URLs. |
| Maintainability | TypeScript strict; Ruff + Pytest; generated API types from OpenAPI; CI on every push. |
| Cost | **$0/month, hard rule.** Every service must be used on its free tier; no credit card-gated or paid-only feature may be required. If a free tier cannot do something, the feature is changed or dropped, not bought. |
| Browsers | Last 2 versions of Chrome, Edge, Safari, Firefox; iOS Safari; Android Chrome. |

## 8. Content Inputs Needed From Owner
- [ ] Full name, headline, tagline, short bio, long "About" text, location, public email
- [ ] Profile photo (square, ≥ 800 px)
- [ ] Resume PDF (current)
- [ ] Social URLs (GitHub, LinkedIn, X, Kaggle, Hugging Face, YouTube, Medium, etc.)
- [ ] 4–8 best projects: title, 1-line summary, problem/solution, stack, role, screenshots, live URL, repo URL, (ML) metrics + dataset + demo link
- [ ] Skills list grouped by category
- [ ] Experience / education / certifications
- [ ] (Optional) 2–3 testimonials/recommendations with permission
- [ ] (Optional) 1–3 blog posts
- [ ] (Optional, not required) Custom domain — v1 runs on free `*.vercel.app`

## 9. Definition of Done (v1)
1. All **Must** requirements implemented and verified against this PRD.
2. Lighthouse targets met on production URL.
3. Owner can, using only `/admin`, add a project, upload a new resume, hide/show Blog, and see changes live without any code change or redeploy.
4. Backend tests, frontend tests and Playwright smoke tests pass in CI.
5. `DEPLOYMENT.md` followed end-to-end on a clean setup with no undocumented steps.
6. Real content loaded; zero placeholder text.

## 10. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| Free API tier sleeps (cold start) | Public pages are static/ISR; external uptime ping keeps API warm; contact form shows loading state and retries once; if cold starts bother you, a free alternative host can be swapped in (no code change). |
| Build-time fetch fails if API is asleep | Build-time fetch uses retry/backoff (up to ~60 s); ISR keeps last good data. |
| Spam on contact form | Honeypot + Turnstile + rate limit + DB-first storage. |
| Free DB limits / data loss | Neon backups + admin JSON export; monthly reminder in `DEPLOYMENT.md`. |
| Admin lock-out | Email-based password reset + documented emergency CLI reset. |
| Dead live links hurting credibility | Link checker + dashboard warning. |

## 11. Assumptions
- Single admin; English-only; free provider subdomains only; owner supplies real content before launch.
- Free-tier limits of providers should be re-verified at deploy time.
