import uuid
from datetime import UTC, datetime

from fastapi import HTTPException, status
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.blog_posts import BlogPost
from app.schemas.blog_posts import BlogPostIn
from app.services.revalidate import revalidate
from app.utils.reading_time import calculate_reading_time
from app.utils.slug import generate_unique_slug


async def list_admin_blog_posts(
    db: AsyncSession,
    q: str | None = None,
    tag: str | None = None,
    page: int = 1,
    page_size: int = 20,
) -> tuple[list[BlogPost], int]:
    stmt = select(BlogPost)
    count_stmt = select(func.count(BlogPost.id))

    if q:
        search_filter = or_(
            BlogPost.title.ilike(f"%{q}%"),
            BlogPost.excerpt.ilike(f"%{q}%"),
        )
        stmt = stmt.where(search_filter)
        count_stmt = count_stmt.where(search_filter)

    if tag:
        tag_clean = tag.lower().strip()
        stmt = stmt.where(BlogPost.tags.contains([tag_clean]))
        count_stmt = count_stmt.where(BlogPost.tags.contains([tag_clean]))

    total = await db.scalar(count_stmt) or 0
    stmt = stmt.order_by(BlogPost.created_at.desc())
    stmt = stmt.offset((page - 1) * page_size).limit(page_size)

    result = await db.execute(stmt)
    return list(result.scalars().all()), total


async def get_blog_post(db: AsyncSession, post_id: uuid.UUID) -> BlogPost:
    stmt = select(BlogPost).where(BlogPost.id == post_id)
    res = await db.execute(stmt)
    post = res.scalar_one_or_none()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Blog post not found",
        )
    return post


async def create_blog_post(db: AsyncSession, payload: BlogPostIn) -> BlogPost:
    post_dict = payload.model_dump()
    raw_slug = post_dict.pop("slug", None) or payload.title
    unique_slug = await generate_unique_slug(db, BlogPost, raw_slug)

    reading_time = calculate_reading_time(payload.content_md)
    published_at = None
    if payload.status == "published":
        published_at = datetime.now(UTC)

    post = BlogPost(
        **post_dict,
        slug=unique_slug,
        reading_minutes=reading_time,
        published_at=published_at,
    )
    db.add(post)
    await db.commit()
    await db.refresh(post)

    await revalidate(
        tags=["blog", f"post:{post.slug}", "home", "site"],
        paths=["/blog", f"/blog/{post.slug}", "/rss.xml", "/sitemap.xml"],
    )
    return post


async def update_blog_post(db: AsyncSession, post_id: uuid.UUID, payload: BlogPostIn) -> BlogPost:
    post = await get_blog_post(db, post_id)
    old_slug = post.slug

    post_dict = payload.model_dump(exclude_unset=True)
    if "slug" in post_dict and post_dict["slug"]:
        new_slug = await generate_unique_slug(db, BlogPost, post_dict["slug"], exclude_id=post.id)
        post_dict["slug"] = new_slug

    if "content_md" in post_dict:
        post.reading_minutes = calculate_reading_time(post_dict["content_md"])

    # If first time transitioning to published, set published_at
    if post_dict.get("status") == "published" and not post.published_at:
        post.published_at = datetime.now(UTC)

    for key, value in post_dict.items():
        setattr(post, key, value)

    await db.commit()
    await db.refresh(post)

    paths = ["/blog", f"/blog/{post.slug}", "/rss.xml", "/sitemap.xml"]
    tags = ["blog", f"post:{post.slug}", "home", "site"]
    if old_slug != post.slug:
        tags.append(f"post:{old_slug}")
        paths.append(f"/blog/{old_slug}")

    await revalidate(tags=tags, paths=paths)
    return post


async def set_blog_post_publish(
    db: AsyncSession, post_id: uuid.UUID, is_published: bool
) -> BlogPost:
    post = await get_blog_post(db, post_id)
    new_status = "published" if is_published else "draft"
    if new_status == "published" and not post.published_at:
        post.published_at = datetime.now(UTC)
    post.status = new_status

    await db.commit()
    await db.refresh(post)

    await revalidate(
        tags=["blog", f"post:{post.slug}", "home", "site"],
        paths=["/blog", f"/blog/{post.slug}", "/rss.xml", "/sitemap.xml"],
    )
    return post


async def delete_blog_post(db: AsyncSession, post_id: uuid.UUID) -> None:
    post = await get_blog_post(db, post_id)
    slug = post.slug
    await db.delete(post)
    await db.commit()

    await revalidate(
        tags=["blog", f"post:{slug}", "home", "site"],
        paths=["/blog", f"/blog/{slug}", "/rss.xml", "/sitemap.xml"],
    )
