# DESIGN — Visual & UX System

Style: **minimal modern**, content-first, lots of whitespace, one accent color, subtle motion. Dark/Light toggle (system default). English only.

## 1. Principles
1. **Scan in 30 seconds:** role, stack, best work, resume, contact are always one glance/click away.
2. **Proof over claims:** every project has a live link, repo, or demo; show metrics for ML work.
3. **Quiet UI:** neutral palette, one accent, no gradients-for-the-sake-of-it, no heavy parallax.
4. **Fast by design:** few fonts, no layout shift, lazy iframes, optimized images.
5. **Accessible by default:** AA contrast, visible focus, keyboard-first, reduced-motion respected.

## 2. Design tokens

Define as CSS variables (light default, dark via `.dark`), mapped into Tailwind theme.

### 2.1 Color

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#FFFFFF` | `#0A0A0B` | Page background |
| `--bg-subtle` | `#F7F7F8` | `#111113` | Section alt background, cards |
| `--surface` | `#FFFFFF` | `#161618` | Cards, inputs |
| `--border` | `#E4E4E7` | `#27272A` | Dividers, outlines |
| `--text` | `#0A0A0B` | `#FAFAFA` | Primary text |
| `--text-muted` | `#52525B` | `#A1A1AA` | Secondary text |
| `--accent` | `#4F46E5` | `#818CF8` | Links, primary buttons, focus |
| `--accent-fg` | `#FFFFFF` | `#0A0A0B` | Text on accent |
| `--success` | `#16A34A` | `#4ADE80` | Live badge |
| `--warning` | `#D97706` | `#FBBF24` | In-progress badge |
| `--danger` | `#DC2626` | `#F87171` | Errors |

All text/background pairs must meet WCAG AA (4.5:1; 3:1 for large text/UI).

### 2.2 Typography
- **Sans:** Inter (variable) via `next/font` — body and headings.
- **Mono:** JetBrains Mono — code, tech chips, small labels.
- Scale (rem): `xs .75 · sm .875 · base 1 · lg 1.125 · xl 1.25 · 2xl 1.5 · 3xl 1.875 · 4xl 2.25 · 5xl 3 · 6xl 3.75`
- Hero H1: `clamp(2.5rem, 6vw, 4.5rem)`, weight 700, tracking −0.03em, line-height 1.05.
- Section H2: 2.25rem/700. Body: 1rem/1.7. Max line length ~68ch for prose.

### 2.3 Spacing, radius, elevation
- 4 px base grid; section vertical padding `96px` desktop / `64px` mobile.
- Container: max-width `1120px`, side padding `24px` (mobile `16px`). Prose container `720px`.
- Radius: `8px` (inputs/chips), `12px` (cards), `999px` (badges/avatars).
- Elevation: borders first; shadow only on hover/overlays (`0 8px 30px rgb(0 0 0 / .08)`; dark: `0 8px 30px rgb(0 0 0 / .4)`).

### 2.4 Motion
- Durations: 150 ms (micro), 250 ms (reveal). Easing: `cubic-bezier(.2,.8,.2,1)`.
- Section reveal: fade + 8 px translate-up once on enter. Card hover: border-color change + 2 px lift.
- Honor `prefers-reduced-motion`: disable translate/fade, keep instant state changes.

## 3. Components

| Component | Notes |
|---|---|
| Button | Variants: primary (accent), secondary (border), ghost, link. Sizes: sm/md/lg. Loading state. |
| Badge | Status (Live/In progress/Archived), category, availability (pulsing dot, static if reduced motion). |
| Chip | Tech stack chips, mono font, subtle bg. |
| Card | Border + radius 12; hover state; used for projects, demos, testimonials, posts. |
| ProjectCard | 16:10 cover, title, 1-line summary, ≤5 chips (+N), Live/Code buttons. |
| SectionHeading | Small mono eyebrow + H2 + optional description. |
| Timeline | Vertical line, dot per item, date range, role/org, bullets. |
| SkillGroup | Category title + icon grid/chips. |
| DemoFrame | Poster + "Launch demo" button → loads sandboxed iframe; Open in new tab; View source. |
| ThemeToggle | Sun/Moon icon button, accessible label, `aria-pressed`. |
| Form fields | Label above input, inline error text, `aria-describedby`. |
| Toast | Success/error; used heavily in admin. |
| Dialog / Sheet | Confirm deletes; mobile menu as sheet. |
| DataTable (admin) | Sortable, search, row actions, empty/loading states. |
| MarkdownEditor (admin) | Split edit/preview, toolbar, image upload button. |
| Skeleton | For admin loading and any client fetch. |

## 4. Layout & page specs

### 4.1 Header
Left: name (wordmark). Center/right: anchor links for visible sections. Right: theme toggle, **Resume** (secondary), **Contact** (primary). Sticky with blur background and 1 px bottom border on scroll. Mobile: hamburger → sheet.

### 4.2 Home sections (in order)

1. **Hero** — 2-column desktop (text left, photo right, rounded-2xl, subtle border); stacked on mobile (photo first, small).
   - Availability badge (e.g., "Open to work") → H1 name/headline → 1–2 line tagline → CTAs: *View projects*, *Download resume*, *Contact* → social icon row.
   - Under CTAs: a thin "stack strip" of 6–8 key tech icons.
2. **About** — editable title, subtitle, Markdown story, and quick facts. The desktop layout uses 2/3 prose and 1/3 facts when both cards have content. Experience uses the saved career start date. Location, public email, and availability use the saved profile fields.
3. **Featured Projects** — grid 3 cols (2 tablet, 1 mobile), up to 6 featured + "View all projects →".
4. **Skills** — category blocks in 2–3 column grid.
5. **Experience** — timeline; tabs (Work / Education / Certifications) only if multiple kinds exist.
6. **ML Demos** *(conditional)* — 2-col grid of DemoCards.
7. **Testimonials** *(conditional)* — 1–3 cards; carousel only if > 3.
8. **Blog** *(conditional)* — latest 3 posts; "All posts →".
9. **Contact** — left: short pitch + email + socials; right: form. Success state replaces form with confirmation.
10. **Footer** — socials, © line, back to top.

### 4.3 `/projects`
Page title, filter pills (category), optional search, responsive grid, empty state. Sorting: featured first, then recent.

### 4.4 `/projects/[slug]`
Back link → lead section with title, status, category, summary, optional role and dates, action links, and tech stack. The cover screenshot sits beside the lead on desktop and follows it on mobile. When the cover is empty, the lead uses a single column.

The Overview displays the project's case-study Markdown. Key Features sits beside it when highlights are available. Results, Screenshots, an interactive demo, and previous/next links appear when their fields are populated.

### 4.5 `/demos`
Grid of demo cards; detail inline with DemoFrame. Never auto-load iframes.

### 4.6 `/blog`, `/blog/[slug]`
List: title, excerpt, date, reading time, tags. Article: prose container, TOC (≥ 3 headings), code highlighting, share/copy-link, related posts (optional).

### 4.7 Admin (`/admin`)
Utilitarian but consistent with tokens. Left sidebar (collapses to bottom/sheet on mobile): Dashboard, Profile, Projects, Skills, Experience, Socials, Testimonials, Blog, Demos, Messages, Media, Settings. Top bar: "View site" link, theme toggle, logout. Forms use sticky save bar; unsaved-changes guard; toasts on save with "View on site".

## 5. Content guidelines (for the owner)
- Project summary ≤ 140 chars, starts with an outcome verb ("Built…", "Reduced…").
- Always include at least one link per project (Live, repo, or demo).
- ML projects: include dataset, model, metric(s), and a demo link if possible.
- Images: 16:10, ≥ 1280 px wide, WebP/JPG, real screenshots (no stock mockups).
- Profile photo: square, neutral background, ≥ 800 px.

## 6. Responsive breakpoints
`sm 640 · md 768 · lg 1024 · xl 1280`. Mobile-first. Tap targets ≥ 44 px.

## 7. Iconography
`lucide-react` for UI icons; `simple-icons` (or inline SVG set) for brand/tech icons via an `icon_key` mapping (e.g., `github`, `linkedin`, `x`, `kaggle`, `huggingface`, `youtube`, `medium`, `python`, `react`, `nextjs`, `fastapi`, `postgresql`, `pytorch`, `tensorflow`). Unknown keys fall back to a generic link icon.

## 8. Empty/Error/Loading states
- Public: no empty states for hidden sections (they don't render). If API data is unavailable at build, fall back to last good cache; otherwise render a friendly maintenance message.
- Admin: skeletons while loading, explicit empty states with an "Add first …" button, inline field errors, toast for server errors.

## 9. SEO/Social visuals
- Default OG image generated with `next/og`: name, headline, accent bar; per-project/blog OG uses cover image.
- Favicon: simple monogram (initials) in accent color; support light/dark variants.

## 10. Visual excellence layer (make it genuinely beautiful)

The tokens above are the *foundation*. This section is the quality bar: the site must look designed by a person with taste, not generated from a template. Agents use Taste Skill (direction) → this section (rules) → Impeccable (critique/polish).

### 10.1 Design concept (Recorded Phase 4 brief)
1. **Personality:** Calm, precise, systems-architected, and human-crafted with authoritative engineering depth.
2. **References studied:** Linear (spacing rhythm & keyboard-first navigation), Stripe Dev (clean technical hierarchy & typography), Raycast (accent mood duality & crisp iconography).
3. **Signature element:** Dual-accent mood switcher (Electric Sky Cyan ⇄ Cyber Terminal Emerald) paired with an architectural dot-grid hero backdrop and monospace status indicators.
4. **Deliberately avoided:** Gimmicky fake uptime/latency lines, purple-to-blue generic templates, centered text overload, low-contrast gray text, distracting WebGL blobs.
5. **Owner's chosen direction:** Recommended Hybrid (Direction A engineering precision & monospace chips + Direction B generous typographic hierarchy & case-study layout) with dual header toggles (Day/Night Theme Toggle + Cyan/Emerald Color Mood Toggle).

### 10.2 Craft rules
- **Hierarchy:** one clear focal point per viewport; max 2 font weights per block; generous whitespace beats decoration.
- **Typography:** tight tracking on large headings, comfortable 1.6–1.75 body leading, `text-wrap: balance` on headings and `pretty` on paragraphs, tabular numbers for metrics, optical alignment of icons with text.
- **Rhythm:** consistent 8-px spacing scale; align everything to the grid; equal card heights; consistent image aspect ratios.
- **Depth without noise:** 1-px borders, soft inner highlights in dark mode, very light shadows; at most one gradient accent per page area; no rainbow gradients, no glassmorphism overload.
- **Imagery:** real project screenshots in a consistent device/frame treatment (rounded corners, subtle border, soft shadow), optimized and lazy-loaded; blur-up placeholders; no stock photos, no generic 3D blobs, no AI-slop illustrations.
- **Motion with purpose:** entrance reveals staggered by 40–60 ms, hover/focus feedback on every interactive element, smooth theme transition (150 ms color only), scroll-linked effects only if they stay 60 fps; everything off under `prefers-reduced-motion`.
- **Details that signal quality:** custom focus ring, styled selection color, scrollbar styling, refined 404, polished empty/loading states, sensible `:hover`/`:active` states, crisp icons at consistent stroke width, favicon + OG image that match the brand.
- **Dark mode is a first-class design, not an inversion:** re-check contrast, shadows, image brightness and chip colors separately.
- **Content voice:** short, concrete sentences; outcome-first project summaries; no buzzword soup.

### 10.3 Anti-patterns (reject in review)
Default-looking Tailwind/shadcn with no personality · purple-to-blue gradient hero · centered everything · emoji as icons · five competing accent colors · walls of text · tiny low-contrast gray text · inconsistent radii · stock "developer at laptop" imagery · fake metrics/testimonials · animations that delay content.

### 10.4 Design quality gate (must pass before a UI phase is "done")
1. Screenshots at 390 / 768 / 1280 / 1536 px, light + dark, for Hero, Projects grid, Project detail, Contact.
2. **Impeccable critique** run on those screens; list the top issues; fix; re-screenshot. Minimum **2 critique→polish rounds**.
3. Squint test: hierarchy still readable when blurred. Zoom 200%: no overlap/clipping. Long-text test: very long project title/name does not break layout.
4. Vercel Web Design Guidelines review: focus, forms, keyboard, touch targets.
5. The owner reviews screenshots and approves or requests changes **before** the next phase starts.
