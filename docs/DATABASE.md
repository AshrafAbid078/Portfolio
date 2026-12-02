# DATABASE — PostgreSQL schema

Conventions: snake_case; UUID primary keys (`gen_random_uuid()`) except singletons; all timestamps `timestamptz` in UTC; `created_at`/`updated_at` on every table (`updated_at` auto-updated by the ORM); "enum-like" fields are `varchar` + `CHECK` (easier migrations than native enums); `sort_order int` for manual ordering (lower first); soft-delete not used (hard delete with confirmation).

## ER overview

```mermaid
erDiagram
  admin_users ||--o{ password_reset_tokens : has
  projects }o--o| ml_demos : "demo_id"
  skill_categories ||--o{ skills : contains
  profile ||--|| site_settings : "singletons"
  media_assets }o..o{ projects : "referenced by URL"
```

## 1. Tables

### 1.1 `admin_users`
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| email | varchar(255) UNIQUE NOT NULL | lowercased |
| password_hash | text NOT NULL | Argon2id |
| failed_attempts | int NOT NULL default 0 | |
| locked_until | timestamptz NULL | |
| last_login_at | timestamptz NULL | |
| created_at, updated_at | timestamptz | |

### 1.2 `password_reset_tokens`
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| user_id | uuid FK → admin_users ON DELETE CASCADE | |
| token_hash | char(64) UNIQUE | SHA-256 of token |
| expires_at | timestamptz NOT NULL | now + 30 min |
| used_at | timestamptz NULL | single-use |
| created_at | timestamptz | |

### 1.3 `profile` (singleton, `id = 1`, `CHECK (id = 1)`)
| Column | Type | Notes |
|---|---|---|
| id | smallint PK | always 1 |
| full_name | varchar(120) NOT NULL | |
| headline | varchar(160) NOT NULL | e.g. "Full-Stack Developer & AI/ML Engineer" |
| tagline | varchar(280) NULL | |
| short_bio | text NULL | hero/meta description source |
| about_title | varchar(120) NULL | About section heading |
| about_intro | varchar(280) NULL | About section subtitle |
| about_md | text NULL | Markdown |
| location | varchar(120) NULL | |
| public_email | varchar(255) NULL | |
| avatar_url | text NULL | |
| resume_url | text NULL | latest resume PDF |
| resume_public_id | varchar(255) NULL | Cloudinary id |
| resume_updated_at | timestamptz NULL | |
| availability | varchar(24) NOT NULL default 'open_to_work' | `open_to_work` \| `freelance` \| `not_available` |
| availability_note | varchar(160) NULL | |
| started_career_on | date NULL | to compute "years of experience" |
| quick_facts | jsonb NOT NULL default '[]' | `[{label, value}]` shown in About card |
| updated_at | timestamptz | |

### 1.4 `site_settings` (singleton, `id = 1`)
| Column | Type | Notes |
|---|---|---|
| id | smallint PK | always 1 |
| site_title | varchar(120) NOT NULL | |
| site_description | varchar(300) NOT NULL | |
| og_image_url | text NULL | |
| default_theme | varchar(8) NOT NULL default 'system' | `system` \| `light` \| `dark` |
| section_flags | jsonb NOT NULL | default `{"projects":true,"skills":true,"experience":true,"demos":true,"testimonials":true,"blog":true,"contact":true}` |
| contact_enabled | boolean NOT NULL default true | |
| contact_notify_email | varchar(255) NULL | falls back to env |
| allowed_embed_hosts | text[] NOT NULL default `{}` | extra iframe hosts beyond built-in allowlist |
| footer_text | varchar(200) NULL | |
| updated_at | timestamptz | |

### 1.5 `social_links`
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| platform | varchar(40) NOT NULL | `github`, `linkedin`, `x`, `kaggle`, `huggingface`, `youtube`, `medium`, `facebook`, `instagram`, `email`, `website`, `custom` |
| label | varchar(60) NOT NULL | display label |
| url | text NOT NULL | `https://…` or `mailto:` |
| icon_key | varchar(40) NULL | overrides platform icon |
| show_in_hero | boolean default true | |
| show_in_footer | boolean default true | |
| is_visible | boolean default true | |
| sort_order | int default 0 | |

### 1.6 `projects`
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| slug | varchar(120) UNIQUE NOT NULL | URL-safe, auto from title, editable |
| title | varchar(140) NOT NULL | |
| summary | varchar(200) NOT NULL | ≤ 140 recommended |
| description_md | text NULL | Markdown (overview/problem/solution) |
| category | varchar(16) NOT NULL | `web` \| `fullstack` \| `ml` \| `dl` \| `other` |
| status | varchar(16) NOT NULL default 'live' | `live` \| `in_progress` \| `archived` |
| role | varchar(120) NULL | |
| tech_stack | text[] NOT NULL default `{}` | |
| highlights | jsonb NOT NULL default '[]' | `["string", …]` |
| metrics | jsonb NOT NULL default '[]' | `[{label, value, note?}]` e.g. `{label:"F1", value:"0.93"}` |
| cover_image_url | text NULL | |
| gallery | jsonb NOT NULL default '[]' | `[{url, alt}]` |
| live_url | text NULL | |
| repo_url | text NULL | |
| demo_id | uuid NULL FK → ml_demos ON DELETE SET NULL | |
| featured | boolean default false | shows on home |
| is_published | boolean default false | |
| started_on | date NULL | |
| ended_on | date NULL | |
| sort_order | int default 0 | |
| link_status | jsonb NULL | last link-check result `{live:{ok,code,checked_at}, repo:{…}}` |
| created_at, updated_at | timestamptz | |

Indexes: `(is_published, featured, sort_order)`, `(category)`, GIN on `tech_stack`.

### 1.7 `skill_categories`
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| name | varchar(60) UNIQUE NOT NULL | e.g. Frontend, Backend, ML/DL, Data, Tools |
| sort_order | int default 0 | |

### 1.8 `skills`
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| category_id | uuid FK → skill_categories ON DELETE CASCADE | |
| name | varchar(60) NOT NULL | |
| icon_key | varchar(40) NULL | |
| level | smallint NULL CHECK (1..5) | optional; UI may ignore |
| is_visible | boolean default true | |
| sort_order | int default 0 | |

UNIQUE `(category_id, name)`.

### 1.9 `experiences`
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| kind | varchar(16) NOT NULL | `work` \| `education` \| `certification` \| `achievement` |
| title | varchar(140) NOT NULL | role / degree / certificate |
| organization | varchar(140) NOT NULL | |
| location | varchar(120) NULL | |
| start_date | date NULL | |
| end_date | date NULL | |
| is_current | boolean default false | |
| summary_md | text NULL | |
| bullets | jsonb NOT NULL default '[]' | |
| tech | text[] NOT NULL default `{}` | |
| url | text NULL | credential or company link |
| is_visible | boolean default true | |
| sort_order | int default 0 | |

### 1.10 `testimonials`
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| author_name | varchar(120) NOT NULL | |
| author_title | varchar(140) NULL | |
| company | varchar(140) NULL | |
| quote | text NOT NULL | |
| avatar_url | text NULL | |
| source_url | text NULL | e.g. LinkedIn recommendation link |
| is_published | boolean default false | |
| sort_order | int default 0 | |
| created_at, updated_at | timestamptz | |

### 1.11 `blog_posts`
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| slug | varchar(160) UNIQUE NOT NULL | |
| title | varchar(180) NOT NULL | |
| excerpt | varchar(300) NULL | |
| content_md | text NOT NULL | |
| cover_image_url | text NULL | |
| tags | text[] NOT NULL default `{}` | lowercase |
| status | varchar(12) NOT NULL default 'draft' | `draft` \| `published` |
| published_at | timestamptz NULL | set on first publish |
| reading_minutes | smallint NOT NULL default 1 | computed on save |
| seo_title | varchar(120) NULL | |
| seo_description | varchar(300) NULL | |
| created_at, updated_at | timestamptz | |

Indexes: `(status, published_at DESC)`, GIN on `tags`.

### 1.12 `ml_demos`
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| slug | varchar(120) UNIQUE NOT NULL | |
| title | varchar(140) NOT NULL | |
| description | text NULL | |
| provider | varchar(24) NOT NULL | `huggingface_space` \| `streamlit` \| `gradio` \| `iframe` \| `external_link` |
| embed_url | text NULL | validated against host allowlist (required unless `external_link`) |
| external_url | text NULL | open-in-new-tab fallback |
| source_url | text NULL | code/repo link |
| thumbnail_url | text NULL | poster image |
| tags | text[] NOT NULL default `{}` | e.g. `NLP`, `CV` |
| is_published | boolean default false | |
| sort_order | int default 0 | |
| created_at, updated_at | timestamptz | |

### 1.13 `contact_messages`
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| name | varchar(120) NOT NULL | |
| email | varchar(255) NOT NULL | |
| subject | varchar(160) NULL | |
| message | text NOT NULL | ≤ 5000 chars |
| status | varchar(12) NOT NULL default 'new' | `new` \| `read` \| `archived` \| `spam` |
| ip_hash | char(64) NULL | SHA-256(ip + daily salt); no raw IPs |
| user_agent | varchar(300) NULL | |
| notified_at | timestamptz NULL | email sent |
| created_at | timestamptz | |

Index: `(status, created_at DESC)`.

### 1.14 `media_assets`
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| kind | varchar(12) NOT NULL | `image` \| `resume` |
| public_id | varchar(255) UNIQUE NOT NULL | Cloudinary |
| url | text NOT NULL | secure URL |
| mime | varchar(80) NOT NULL | |
| bytes | int NOT NULL | |
| width, height | int NULL | images |
| alt | varchar(200) NULL | |
| created_at | timestamptz | |

## 2. Validation rules (enforced in Pydantic **and** DB where possible)
- URLs: `http(s)://` only (plus `mailto:` for email links); max 2048 chars.
- Slugs: `^[a-z0-9]+(?:-[a-z0-9]+)*$`; regenerate with numeric suffix on collision.
- `projects.summary` ≤ 200; `metrics` ≤ 8 items; `gallery` ≤ 12 items; `tech_stack` ≤ 20 items.
- `blog_posts.published_at` set automatically on first transition to `published`.
- `ml_demos.embed_url` host must be in built-in allowlist (`huggingface.co`, `*.hf.space`, `*.streamlit.app`) or `site_settings.allowed_embed_hosts`.
- Markdown fields stored raw; sanitized at render time (no raw HTML).

## 3. Seed data (`python -m app.cli seed`)
- Admin from env (`ADMIN_EMAIL`, `ADMIN_PASSWORD`) if none exists.
- `profile` and `site_settings` rows with placeholder values clearly marked `TODO`.
- Skill categories: Frontend, Backend, ML/DL, Data, DevOps & Tools.
- `--sample` flag adds 3 sample projects, 1 demo, 1 post, 1 testimonial for local development only (never in production).

## 4. Migrations
Alembic autogenerate; one migration per logical change; review before commit; production runs `alembic upgrade head` on deploy (see `DEPLOYMENT.md`). Never edit applied migrations.
