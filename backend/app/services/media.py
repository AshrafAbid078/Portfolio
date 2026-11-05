import io
import uuid
from datetime import UTC, datetime

import cloudinary
import cloudinary.uploader
from fastapi import HTTPException, UploadFile, status
from PIL import Image
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.logging import logger
from app.models.media_assets import MediaAsset
from app.services.profile_service import get_or_create_profile
from app.services.revalidate import revalidate

MAX_IMAGE_SIZE = 5 * 1024 * 1024  # 5 MB
MAX_RESUME_SIZE = 10 * 1024 * 1024  # 10 MB
MAX_IMAGE_DIMENSION = 6000

ALLOWED_IMAGE_MIMES = {
    "image/jpeg": "JPEG",
    "image/png": "PNG",
    "image/webp": "WEBP",
    "image/avif": "AVIF",
}


def _configure_cloudinary() -> bool:
    settings = get_settings()
    if (
        not settings.CLOUDINARY_CLOUD_NAME
        or not settings.CLOUDINARY_API_KEY
        or not settings.CLOUDINARY_API_SECRET
    ):
        return False

    cloudinary.config(
        cloud_name=settings.CLOUDINARY_CLOUD_NAME,
        api_key=settings.CLOUDINARY_API_KEY,
        api_secret=settings.CLOUDINARY_API_SECRET,
        secure=True,
    )
    return True


def sniff_image(data: bytes) -> tuple[str, int, int]:
    """Sniff MIME type and dimensions from image content.

    Returns (mime_type, width, height) or raises HTTPException.
    """
    if len(data) > MAX_IMAGE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Image size exceeds 5 MB limit ({len(data)} bytes)",
        )

    try:
        with Image.open(io.BytesIO(data)) as img:
            fmt = (img.format or "").upper()
            width, height = img.size

            # Map format to mime
            format_to_mime = {
                "JPEG": "image/jpeg",
                "PNG": "image/png",
                "WEBP": "image/webp",
                "AVIF": "image/avif",
            }
            mime = format_to_mime.get(fmt)
            if not mime:
                raise HTTPException(
                    status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
                    detail=f"Unsupported image format: {fmt}. Allowed: JPG, PNG, WebP, AVIF",
                )

            if width > MAX_IMAGE_DIMENSION or height > MAX_IMAGE_DIMENSION:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=(
                        f"Image dimensions ({width}x{height}) exceed maximum allowed "
                        f"dimension of {MAX_IMAGE_DIMENSION}px"
                    ),
                )

            return mime, width, height
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=f"Invalid image content: {exc}",
        ) from exc


def sniff_pdf(data: bytes) -> str:
    """Sniff PDF content from header magic bytes.

    Returns 'application/pdf' or raises HTTPException.
    """
    if len(data) > MAX_RESUME_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Resume size exceeds 10 MB limit ({len(data)} bytes)",
        )

    # Standard PDF magic header: %PDF-
    if not data.startswith(b"%PDF-"):
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="File content is not a valid PDF document",
        )

    return "application/pdf"


async def upload_image_asset(
    db: AsyncSession,
    file: UploadFile,
    alt: str | None = None,
) -> MediaAsset:
    """Validate, upload image to Cloudinary, and persist MediaAsset."""
    content = await file.read()
    mime, width, height = sniff_image(content)

    is_configured = _configure_cloudinary()
    if is_configured:
        try:
            upload_result = cloudinary.uploader.upload(
                content,
                folder="portfolio/images",
                resource_type="image",
            )
            public_id = upload_result["public_id"]
            url = upload_result["secure_url"]
        except Exception as exc:
            logger.error(f"[media] Cloudinary upload error: {exc}")
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail=f"Cloudinary upload failed: {exc}",
            ) from exc
    else:
        # Mock mode when running in local dev / tests without Cloudinary keys
        mock_id = f"portfolio/images/{uuid.uuid4().hex}"
        public_id = mock_id
        url = f"https://res.cloudinary.com/dummy/image/upload/{mock_id}.{mime.split('/')[-1]}"

    asset = MediaAsset(
        kind="image",
        public_id=public_id,
        url=url,
        mime=mime,
        bytes=len(content),
        width=width,
        height=height,
        alt=alt,
    )
    db.add(asset)
    await db.commit()
    await db.refresh(asset)
    return asset


async def upload_resume_asset(
    db: AsyncSession,
    file: UploadFile,
) -> MediaAsset:
    """Validate PDF resume, upload to Cloudinary, update Profile, and delete old resume."""
    content = await file.read()
    mime = sniff_pdf(content)

    profile = await get_or_create_profile(db)
    old_public_id = profile.resume_public_id

    is_configured = _configure_cloudinary()
    if is_configured:
        try:
            upload_result = cloudinary.uploader.upload(
                content,
                folder="portfolio/resume",
                resource_type="raw",
            )
            public_id = upload_result["public_id"]
            url = upload_result["secure_url"]
        except Exception as exc:
            logger.error(f"[media] Cloudinary upload resume error: {exc}")
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail=f"Cloudinary upload failed: {exc}",
            ) from exc
    else:
        mock_id = f"portfolio/resume/{uuid.uuid4().hex}.pdf"
        public_id = mock_id
        url = f"https://res.cloudinary.com/dummy/raw/upload/{mock_id}"

    # Delete previous Cloudinary resume asset if existed
    if old_public_id:
        if is_configured:
            try:
                cloudinary.uploader.destroy(old_public_id, resource_type="raw")
            except Exception as exc:
                logger.warning(
                    f"[media] Failed to delete previous Cloudinary asset {old_public_id}: {exc}"
                )
        # Delete old resume media_assets rows
        old_assets = await db.scalars(
            select(MediaAsset).where(MediaAsset.public_id == old_public_id)
        )
        for old_asset in old_assets.all():
            await db.delete(old_asset)

    asset = MediaAsset(
        kind="resume",
        public_id=public_id,
        url=url,
        mime=mime,
        bytes=len(content),
        width=None,
        height=None,
        alt="Resume",
    )
    db.add(asset)

    # Update profile
    profile.resume_url = url
    profile.resume_public_id = public_id
    profile.resume_updated_at = datetime.now(UTC)

    await db.commit()
    await db.refresh(asset)

    # Revalidate site and resume
    await revalidate(tags=["site", "home"], paths=["/", "/resume"])
    return asset


async def list_media_assets(
    db: AsyncSession,
    kind: str | None = None,
) -> list[MediaAsset]:
    stmt = select(MediaAsset).order_by(MediaAsset.created_at.desc())
    if kind:
        stmt = stmt.where(MediaAsset.kind == kind)
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def delete_media_asset(db: AsyncSession, asset_id: uuid.UUID) -> None:
    stmt = select(MediaAsset).where(MediaAsset.id == asset_id)
    res = await db.execute(stmt)
    asset = res.scalar_one_or_none()
    if not asset:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Media asset not found",
        )

    # Check Cloudinary and remove
    if _configure_cloudinary():
        res_type = "raw" if asset.kind == "resume" else "image"
        try:
            cloudinary.uploader.destroy(asset.public_id, resource_type=res_type)
        except Exception as exc:
            logger.warning(f"[media] Failed to delete Cloudinary asset {asset.public_id}: {exc}")

    # Delete from DB
    await db.delete(asset)
    await db.commit()
