# API SPEC — REST (FastAPI)

Base path: `/api/v1` · JSON everywhere · OpenAPI at `/openapi.json`, docs at `/docs` (**disabled in production** or admin-only).
Browser calls go through the Next.js rewrite: `/backend/*` → `{BACKEND_URL}/api/v1/*`.

## 1. Conventions

- **Auth:** cookie `session` (httpOnly). Admin endpoints require it → else `401`.
- **CSRF:** state-changing admin/auth requests require `X-Requested-With: portfolio-admin` and a matching `Origin` → else `403`.
- **IDs:** UUID strings. **Dates:** ISO 8601 UTC.
- **Pagination:** `?page=1&page_size=20` (max 100) → `{ "items": [...], "page": 1, "page_size": 20, "total": 57 }`.
- **Errors:** `{ "error": { "code": "validation_error", "message": "…", "details": { "fields": { "title": "required" } } } }`.
- **Status codes:** 200/201/204 success · 400 bad request · 401 unauth · 403 forbidden/CSRF · 404 not found (also for hidden sections) · 409 conflict (slug) · 413 file too large · 415 bad media type · 422 validation · 429 rate limited · 500.
- **Caching:** public GET responses are consumed server-side by Next.js (tagged). Add `Cache-Control: public, max-age=60, stale-while-revalidate=300` for CDN friendliness.

## 2. Health
| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/health` | – | `{ "status": "ok" }` (liveness; used by uptime monitor) |
| GET | `/health/db` | – | DB connectivity check |

## 3. Auth
| Method | Path | Body | Result |
|---|---|---|---|
| POST | `/auth/login` | `{ email, password }` | 200 + `Set-Cookie`; `{ user: {id,email} }` · 401 invalid · 429 locked/limited |
| POST | `/auth/logout` | – | 204, clears cookie |
| GET | `/auth/me` | – | `{ id, email }` or 401 |
| POST | `/auth/change-password` | `{ current_password, new_password }` | 204 (min 12 chars) |
| POST | `/auth/forgot-password` | `{ email }` | 202 always (no user enumeration); sends email if account exists |
| POST | `/auth/reset-password` | `{ token, new_password }` | 204 · 400 invalid/expired |

## 4. Public endpoints (prefix `/public`, no auth)

| Method | Path | Description |
|---|---|---|
| GET | `/public/site` | `{ settings: {site_title, site_description, og_image_url, default_theme, footer_text}, profile: {full_name, headline, avatar_url, resume_url, availability, public_email}, social_links: [...], sections: {projects,skills,experience,demos,testimonials,blog,contact: bool} }` |
| GET | `/public/home` | Aggregated: `{ site (as above), profile (full), featured_projects[≤6], skill_groups[], experiences[], demos[] (only if visible), testimonials[] (only if visible), latest_posts[≤3] (only if visible) }` — hidden sections return `null` and are not queried |
| GET | `/public/projects` | Query: `category`, `featured`, `q`, pagination → published projects (card fields) |
| GET | `/public/projects/{slug}` | Full project + `prev`/`next` slugs + linked demo (if published). 404 if unpublished/hidden |
| GET | `/public/demos` | Published demos (404 if section hidden) |
| GET | `/public/demos/{slug}` | Demo detail |
| GET | `/public/blog` | Query: `tag`, pagination → published posts (no content) · 404 if section hidden |
| GET | `/public/blog/{slug}` | Full post (Markdown) + related |
| GET | `/public/testimonials` | Published testimonials (404 if hidden) |
| GET | `/public/resume` | 302 → current resume URL (404 if none) |
| GET | `/public/sitemap-data` | `{ projects:[{slug,updated_at}], posts:[…], demos:[…], sections:{…} }` for sitemap/RSS |
| POST | `/public/contact` | Body below |

### 4.1 `POST /public/contact`
```json
{ "name": "Jane Recruiter", "email": "jane@company.com", "subject": "Role at ACME", "message": "…",
  "website": "", "turnstile_token": "…" }
```
- `website` is the honeypot (must be empty; if filled → respond 200 but discard silently).
- Verify Turnstile server-side; validate lengths (name ≤ 120, message 10–5000); rate limit per IP.
- Store message → background email → respond `201 { "ok": true }`.
- 404 if contact disabled; 429 when limited; 422 on validation.

## 5. Admin endpoints (prefix `/admin`, auth + CSRF required)

All list endpoints support `?q=` (search) and pagination where relevant. All writes trigger revalidation (see §7).

| Resource | Endpoints |
|---|---|
| Dashboard | `GET /admin/dashboard` → counts, unread messages, recent edits, broken links |
| Profile | `GET /admin/profile` · `PUT /admin/profile` |
| Settings | `GET /admin/settings` · `PUT /admin/settings` (includes `section_flags`, `allowed_embed_hosts`) |
| Social links | `GET/POST /admin/social-links` · `GET/PUT/DELETE /admin/social-links/{id}` · `PUT /admin/social-links/reorder` body `{ ids: [uuid,…] }` |
| Projects | `GET/POST /admin/projects` · `GET/PUT/DELETE /admin/projects/{id}` · `PUT /admin/projects/reorder` · `PATCH /admin/projects/{id}/publish` body `{ is_published }` |
| Skill categories | `GET/POST /admin/skill-categories` · `PUT/DELETE /admin/skill-categories/{id}` · `PUT /admin/skill-categories/reorder` |
| Skills | `GET/POST /admin/skills` · `PUT/DELETE /admin/skills/{id}` · `PUT /admin/skills/reorder` body `{ category_id, ids }` |
| Experiences | `GET/POST /admin/experiences` · `PUT/DELETE /admin/experiences/{id}` · `PUT /admin/experiences/reorder` |
| Testimonials | `GET/POST /admin/testimonials` · `PUT/DELETE /admin/testimonials/{id}` · `PUT /admin/testimonials/reorder` |
| Blog posts | `GET/POST /admin/blog-posts` · `GET/PUT/DELETE /admin/blog-posts/{id}` · `PATCH /admin/blog-posts/{id}/publish` |
| ML demos | `GET/POST /admin/demos` · `PUT/DELETE /admin/demos/{id}` · `PUT /admin/demos/reorder` |
| Messages | `GET /admin/messages?status=&q=` · `GET /admin/messages/{id}` (marks read) · `PATCH /admin/messages/{id}` body `{ status }` · `DELETE /admin/messages/{id}` · `POST /admin/messages/bulk` body `{ ids, action: "archive"|"delete"|"spam" }` |
| Media | `POST /admin/media/image` (multipart `file`, optional `alt`) · `POST /admin/media/resume` (multipart `file`, PDF) · `GET /admin/media?kind=` · `DELETE /admin/media/{id}` |
| Tools | `POST /admin/tools/check-links` (runs HEAD/GET with timeout, stores `projects.link_status`) · `GET /admin/tools/export` (JSON download) · `POST /admin/tools/revalidate-all` |

The Profile resource accepts nullable `about_title` (up to 120 characters) and `about_intro` (up to 280 characters), along with `about_md`, `started_career_on`, and `quick_facts`. These fields are returned by `GET /public/home` in `profile`.

### 5.1 Media constraints
- Images: JPG/PNG/WebP/AVIF, ≤ 5 MB, MIME sniffed from content (not just extension), max 6000 px side.
- Resume: `application/pdf`, ≤ 10 MB; success replaces `profile.resume_url`/`resume_public_id` and deletes the previous Cloudinary resume asset.
- Responses: `{ id, url, public_id, width?, height?, bytes, mime }`.

### 5.2 Key schemas (abbrev.)

`ProjectIn`
```json
{ "title": "string", "slug": "string?", "summary": "string", "description_md": "string?",
  "category": "web|fullstack|ml|dl|other", "status": "live|in_progress|archived",
  "role": "string?", "tech_stack": ["string"], "highlights": ["string"],
  "metrics": [{ "label": "string", "value": "string", "note": "string?" }],
  "cover_image_url": "url?", "gallery": [{ "url": "url", "alt": "string" }],
  "live_url": "url?", "repo_url": "url?", "demo_id": "uuid?",
  "featured": false, "is_published": false, "started_on": "date?", "ended_on": "date?" }
```
`ProjectCard` (public list): `slug, title, summary, category, status, tech_stack, cover_image_url, live_url, repo_url, featured`.

`BlogPostIn`: `title, slug?, excerpt?, content_md, cover_image_url?, tags[], status, seo_title?, seo_description?`.

`DemoIn`: `title, slug?, description?, provider, embed_url?, external_url?, source_url?, thumbnail_url?, tags[], is_published`.

## 6. Rate limits
`/auth/login` 10/min/IP · `/auth/forgot-password` 5/hour/IP · `/public/contact` 5/hour/IP (env-configurable) · admin writes 120/min/IP. Exceeded → `429` with `Retry-After`.

## 7. Revalidation (backend → frontend)

`POST {FRONTEND_REVALIDATE_URL}` · header `x-revalidate-secret` · body `{ "tags": ["…"], "paths": ["…"] }`.

| Admin change | Tags revalidated | Extra paths |
|---|---|---|
| Profile / settings / social links / resume | `site`, `home` | `/`, `/resume` |
| Project | `projects`, `project:{slug}`, `home` | `/projects`, `/projects/{slug}`, `/sitemap.xml` |
| Skills / categories / experiences | `home` | `/` |
| Testimonials | `home`, `site` | `/` |
| Blog post | `blog`, `post:{slug}`, `home`, `site` | `/blog`, `/blog/{slug}`, `/rss.xml`, `/sitemap.xml` |
| ML demo | `demos`, `home`, `site` | `/demos` |
| Section flags changed | `site`, `home`, `projects`, `blog`, `demos` | `/`, `/sitemap.xml` |

Frontend handler validates the secret (constant-time compare), calls `revalidateTag` / `revalidatePath`, and returns `{ revalidated: true, now }`. Slug renames revalidate both the old and new slug.

## 8. Versioning & contract
- Breaking changes → new prefix (`/api/v2`); additive changes allowed in v1.
- Frontend types are generated: `pnpm gen:api` → `src/lib/api/types.gen.ts`. CI fails if generated types are stale (run generate + `git diff --exit-code`).
