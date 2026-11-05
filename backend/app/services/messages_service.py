import hashlib
import uuid
from datetime import UTC, datetime

from fastapi import BackgroundTasks, HTTPException, status
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.logging import logger
from app.db.session import async_session_factory
from app.models.contact_messages import ContactMessage
from app.schemas.contact import ContactIn
from app.services.mail import send_contact_notification
from app.services.turnstile import verify_turnstile_token


def compute_ip_hash(ip: str | None) -> str | None:
    if not ip:
        return None
    settings = get_settings()
    today_str = datetime.now(UTC).date().isoformat()
    salt = settings.SECRET_KEY
    to_hash = f"{ip}_{today_str}_{salt}".encode()
    return hashlib.sha256(to_hash).hexdigest()


async def _send_and_record_notification(
    message_id: uuid.UUID,
    name: str,
    email: str,
    subject: str | None,
    content: str,
) -> None:
    """Background task to send email and record notified_at timestamp upon success."""
    success = await send_contact_notification(
        sender_name=name,
        sender_email=email,
        subject=subject,
        message=content,
    )
    if success:
        try:
            async with async_session_factory() as session:
                msg = await session.get(ContactMessage, message_id)
                if msg:
                    msg.notified_at = datetime.now(UTC)
                    await session.commit()
        except Exception as exc:
            logger.warning(
                f"[contact] Failed to update notified_at for message {message_id}: {exc}"
            )


async def handle_incoming_contact_message(
    db: AsyncSession,
    payload: ContactIn,
    client_ip: str | None,
    user_agent: str | None,
    background_tasks: BackgroundTasks,
) -> bool:
    """Process public contact submission.

    Returns True on success.
    Honeypot stealth-drop: returns True without storing if honeypot is filled.
    Raises HTTPException(400) if Turnstile fails.
    """
    # 1. Honeypot check (stealth drop)
    if payload.honeypot and payload.honeypot.strip():
        logger.info("[contact] Honeypot triggered. Stealth-dropping message.")
        return True

    # 2. Turnstile verification
    is_valid_turnstile = await verify_turnstile_token(
        token=payload.turnstile_token,
        remote_ip=client_ip,
    )
    if not is_valid_turnstile:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Captcha verification failed",
        )

    # 3. Store message first in DB
    ip_hash = compute_ip_hash(client_ip)
    ua_truncated = user_agent[:300] if user_agent else None

    msg = ContactMessage(
        name=payload.name.strip(),
        email=payload.email.strip().lower(),
        subject=payload.subject.strip() if payload.subject else None,
        message=payload.message.strip(),
        status="new",
        ip_hash=ip_hash,
        user_agent=ua_truncated,
    )
    db.add(msg)
    await db.commit()
    await db.refresh(msg)

    # 4. Schedule background email notification
    background_tasks.add_task(
        _send_and_record_notification,
        message_id=msg.id,
        name=msg.name,
        email=msg.email,
        subject=msg.subject,
        content=msg.message,
    )

    return True


async def list_messages(
    db: AsyncSession,
    status_filter: str | None = None,
    query: str | None = None,
    page: int = 1,
    page_size: int = 20,
) -> tuple[list[ContactMessage], int]:
    stmt = select(ContactMessage)
    if status_filter:
        stmt = stmt.where(ContactMessage.status == status_filter)
    if query:
        pattern = f"%{query}%"
        stmt = stmt.where(
            or_(
                ContactMessage.name.ilike(pattern),
                ContactMessage.email.ilike(pattern),
                ContactMessage.subject.ilike(pattern),
                ContactMessage.message.ilike(pattern),
            )
        )

    # Count total
    count_stmt = select(func.count()).select_from(stmt.subquery())
    total = (await db.scalar(count_stmt)) or 0

    # Paginate
    stmt = (
        stmt.order_by(ContactMessage.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    result = await db.execute(stmt)
    return list(result.scalars().all()), total


async def get_message(db: AsyncSession, message_id: uuid.UUID) -> ContactMessage:
    stmt = select(ContactMessage).where(ContactMessage.id == message_id)
    res = await db.execute(stmt)
    msg = res.scalar_one_or_none()
    if not msg:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Message not found",
        )

    # Opening a new message marks it as read
    if msg.status == "new":
        msg.status = "read"
        await db.commit()
        await db.refresh(msg)

    return msg


async def update_message_status(
    db: AsyncSession,
    message_id: uuid.UUID,
    new_status: str,
) -> ContactMessage:
    stmt = select(ContactMessage).where(ContactMessage.id == message_id)
    res = await db.execute(stmt)
    msg = res.scalar_one_or_none()
    if not msg:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Message not found",
        )

    msg.status = new_status
    await db.commit()
    await db.refresh(msg)
    return msg


async def delete_message(db: AsyncSession, message_id: uuid.UUID) -> None:
    stmt = select(ContactMessage).where(ContactMessage.id == message_id)
    res = await db.execute(stmt)
    msg = res.scalar_one_or_none()
    if not msg:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Message not found",
        )
    await db.delete(msg)
    await db.commit()


async def bulk_action_messages(
    db: AsyncSession,
    ids: list[uuid.UUID],
    action: str,
) -> int:
    if not ids:
        return 0

    stmt = select(ContactMessage).where(ContactMessage.id.in_(ids))
    res = await db.execute(stmt)
    messages = list(res.scalars().all())

    if action == "delete":
        for m in messages:
            await db.delete(m)
    elif action in ("archive", "read", "spam"):
        target_status = "archived" if action == "archive" else action
        for m in messages:
            m.status = target_status

    await db.commit()
    return len(messages)
