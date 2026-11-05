from typing import Any

import httpx

from app.core.config import get_settings
from app.core.logging import logger


async def send_email(
    to: str,
    subject: str,
    text_content: str,
    html_content: str | None = None,
) -> bool:
    """Send an email using Resend REST API via httpx.

    Free tier mode: Resend sends from MAIL_FROM to owner or allowed recipients.
    Never raises an exception so background callers don't crash.
    """
    settings = get_settings()

    if not settings.RESEND_API_KEY:
        logger.warning(
            f"[mail] RESEND_API_KEY not configured. Email to {to} skipped (simulated success)."
        )
        return True

    payload: dict[str, Any] = {
        "from": settings.MAIL_FROM,
        "to": [to],
        "subject": subject,
        "text": text_content,
    }
    if html_content:
        payload["html"] = html_content

    headers = {
        "Authorization": f"Bearer {settings.RESEND_API_KEY}",
        "Content-Type": "application/json",
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(
                "https://api.resend.com/emails",
                json=payload,
                headers=headers,
            )
            if resp.status_code in (200, 201):
                logger.info(f"[mail] Email sent to {to}: {subject}")
                return True
            logger.warning(f"[mail] Resend returned non-200: {resp.status_code} {resp.text}")
            return False
    except Exception as exc:
        logger.warning(f"[mail] Failed to send email to {to}: {exc}")
        return False


async def send_contact_notification(
    sender_name: str,
    sender_email: str,
    subject: str | None,
    message: str,
    to_email: str | None = None,
) -> bool:
    """Send a notification email to the portfolio owner when someone contacts them."""
    settings = get_settings()
    recipient = to_email or settings.CONTACT_NOTIFY_EMAIL or settings.ADMIN_EMAIL
    email_subject = f"Portfolio Contact: {subject or 'New Message'} from {sender_name}"

    text_body = (
        f"You have received a new message from your portfolio contact form:\n\n"
        f"Name: {sender_name}\n"
        f"Email: {sender_email}\n"
        f"Subject: {subject or 'N/A'}\n\n"
        f"Message:\n{message}\n"
    )

    html_body = f"""
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #333; margin-bottom: 16px;">New Contact Message</h2>
        <div style="background-color: #f7f9fa; border-left: 4px solid #0066cc; padding: 14px 18px; margin-bottom: 20px;">
            <p style="margin: 4px 0;"><strong>Name:</strong> {sender_name}</p>
            <p style="margin: 4px 0;"><strong>Email:</strong> <a href="mailto:{sender_email}">{sender_email}</a></p>
            <p style="margin: 4px 0;"><strong>Subject:</strong> {subject or "N/A"}</p>
        </div>
        <div style="white-space: pre-wrap; line-height: 1.6; color: #222; background: #fff; padding: 16px; border: 1px solid #e1e4e8; border-radius: 6px;">
{message}
        </div>
    </div>
    """

    return await send_email(
        to=recipient,
        subject=email_subject,
        text_content=text_body,
        html_content=html_body,
    )


async def send_password_reset_email(to_email: str, reset_token: str) -> bool:
    """Send a password reset email with the frontend reset link."""
    settings = get_settings()
    reset_url = f"{settings.FRONTEND_ORIGIN}/admin/reset-password?token={reset_token}"
    email_subject = "Portfolio Admin: Password Reset Request"

    text_body = (
        f"Hello,\n\n"
        f"A password reset was requested for your portfolio admin account.\n\n"
        f"Click the link below to set a new password:\n"
        f"{reset_url}\n\n"
        f"This link will expire in 30 minutes. If you did not request this, you can safely ignore this email.\n"
    )

    html_body = f"""
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #333; margin-bottom: 16px;">Password Reset Request</h2>
        <p style="color: #555; line-height: 1.5;">
            A password reset was requested for your portfolio admin account. Click the button below to choose a new password:
        </p>
        <p style="margin: 25px 0;">
            <a href="{reset_url}" style="background-color: #0066cc; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
                Reset Password
            </a>
        </p>
        <p style="color: #777; font-size: 14px; line-height: 1.4;">
            This link is valid for <strong>30 minutes</strong>. If you did not request a password reset, you can safely ignore this email.
        </p>
        <p style="color: #999; font-size: 12px; margin-top: 30px; word-break: break-all;">
            Or copy and paste this URL into your browser:<br/>{reset_url}
        </p>
    </div>
    """

    return await send_email(
        to=to_email,
        subject=email_subject,
        text_content=text_body,
        html_content=html_body,
    )
