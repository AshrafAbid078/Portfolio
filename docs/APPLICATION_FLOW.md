# APPLICATION FLOW

Diagrams use Mermaid (render in GitHub / VS Code preview).

## 1. Recruiter journey (primary)

```mermaid
flowchart TD
  A[Lands on / from LinkedIn, CV, GitHub] --> B[Hero: name, headline, availability, stack strip]
  B --> C{What next?}
  C -->|Download resume| R[/resume → latest PDF/]
  C -->|View projects| D[Featured projects]
  C -->|Contact| K[Contact form]
  D --> E[Open Live link in new tab]
  D --> F[/projects/slug case study/]
  F --> G[Metrics + Demo + Repo]
  G --> K
  D --> H[Skills / Experience scroll]
  H --> K
  K --> S[Success confirmation]
```

## 2. Visibility rule (PUB-17)

```mermaid
flowchart LR
  T[Admin toggle for section] --> AND{AND}
  N[≥ 1 published item exists] --> AND
  AND -->|true| SHOW[Show: nav link, section, route, sitemap, data fetched]
  AND -->|false| HIDE[Hide: no nav, no section, route → 404, not in sitemap, not fetched]
```

Examples: Blog toggle on but 0 published posts → hidden. Testimonials toggle off with 5 published → hidden. Adding the first published post → blog appears automatically after revalidation (≤ 5 s).

## 3. Public page render & update pipeline

```mermaid
sequenceDiagram
  participant V as Visitor
  participant CDN as Vercel CDN / ISR cache
  participant FE as Next.js (server)
  participant API as FastAPI
  V->>CDN: GET /
  alt cached
    CDN-->>V: static HTML (fast)
  else stale / first build
    CDN->>FE: render
    FE->>API: GET /public/home (tag: home, retry/backoff)
    API-->>FE: JSON
    FE-->>CDN: HTML (cache)
    CDN-->>V: HTML
  end
```
If the API is down or asleep, the CDN keeps serving the last good page.

## 4. Admin: content update → live site (zero-touch)

Open **Admin → Profile → About & Quick Facts** to edit the About title, subtitle, Markdown story, career start date, and custom facts. Edit location, public email, and availability under **Primary Identity**. **Save Changes** saves the profile and revalidates `site` and `home`.

Open **Admin → Projects** to edit each case study. Upload or paste a Cloudinary URL for the cover screenshot. For additional screenshots, upload images in **Media Library**, then add their URLs and descriptions in the project's gallery. The editor's Markdown, highlights, tech stack, and optional fields appear on that project's public page after a published project is saved.

```mermaid
sequenceDiagram
  participant A as Admin (browser)
  participant FE as Next.js /backend proxy
  participant API as FastAPI
  participant DB as PostgreSQL
  participant RV as Next.js /api/revalidate
  A->>FE: PUT /backend/admin/projects/{id}
  FE->>API: PUT /api/v1/admin/projects/{id} (cookie + CSRF header)
  API->>DB: validate + save
  API-->>A: 200 updated project
  API--)RV: POST revalidate {tags, paths} (background, retries)
  RV-->>API: { revalidated: true }
  A->>A: Toast "Saved. Live in a few seconds" + View on site
```

## 5. Admin authentication

```mermaid
flowchart TD
  L[/admin/login/] --> P[POST /auth/login]
  P -->|ok| CK[Set httpOnly cookie] --> DASH[/admin dashboard/]
  P -->|bad creds| ERR[Error + failed_attempts++]
  ERR -->|5 failures| LOCK[Locked 15 min]
  L --> FP[Forgot password] --> EM[Email one-time link, 30 min] --> RS[/admin/reset?token=…/] --> L
  DASH --> LO[Logout → clear cookie]
  MW[Middleware: no cookie on /admin/*] --> L
```

## 6. Contact form

```mermaid
sequenceDiagram
  participant V as Visitor
  participant FE as Contact form (client)
  participant API as FastAPI
  participant DB as DB
  participant M as Resend
  V->>FE: fill form + Turnstile
  FE->>FE: zod validation
  FE->>API: POST /backend/public/contact
  API->>API: honeypot, Turnstile verify, rate limit, validate
  API->>DB: INSERT contact_messages (status=new)
  API-->>FE: 201 ok
  FE-->>V: Success state
  API--)M: send notification email (background)
  M-->>API: ok → set notified_at (on failure: logged; message stays in inbox)
```

## 7. Resume upload & download

1. Admin → Media/Profile → "Upload resume (PDF)" → `POST /admin/media/resume`.
2. API validates PDF, uploads to Cloudinary, replaces `profile.resume_url`, deletes the old file, revalidates `site`/`home`/`/resume`.
3. Anyone hitting `/resume` (or any "Download resume" button) gets a 302 to the newest PDF — URL never changes.

## 8. ML demo interaction

```mermaid
flowchart LR
  C[Demo card] -->|Launch demo click| I[Create sandboxed iframe, loading=lazy]
  C -->|Open in new tab| X[External URL]
  C -->|View source| Y[Repo]
  I -->|Space sleeping| W[Show 'waking up…' hint + new-tab fallback]
```

## 9. Blog authoring (admin)

```mermaid
flowchart TD
  N[New post] --> D[Draft: Markdown editor + live preview + image upload]
  D --> S[Save draft: not public]
  D --> P[Publish: sets published_at, reading time]
  P --> RV[Revalidate blog, post, home, rss, sitemap]
  RV --> LIVE[Post live; Blog section appears if first post]
  P --> U[Unpublish → section auto-hides if no posts left]
```

## 10. Link checker & export (admin tools)

- **Check links:** admin clicks → API requests each project's `live_url`/`repo_url`/`embed_url` (timeout 8 s, follow redirects) → results stored in `projects.link_status` → dashboard shows warnings for non-2xx/3xx.
- **Export:** admin clicks → API returns one JSON containing all tables except secrets (no password hashes/tokens) → browser downloads `portfolio-export-YYYY-MM-DD.json`.

## 11. Error & edge-case handling

| Situation | Behavior |
|---|---|
| API asleep during contact submit | Spinner up to 60 s, one auto-retry, then error with direct email fallback |
| API down during public render | Serve cached page; if none, show maintenance page |
| Revalidation call fails | Logged; ISR safety net (24 h) + admin "Revalidate all" button |
| Slug collision | 409 with suggested slug; auto-suffix when created from title |
| Upload too large / wrong type | 413/415 with human-readable message |
| Session expired in admin | 401 → redirect to login, preserving the return path; unsaved form state kept in memory when possible |
| Demo iframe blocked | Fallback card with "Open in new tab" |
| Hidden section URL visited directly | 404 page |
