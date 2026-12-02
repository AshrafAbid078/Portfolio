from datetime import UTC, date, datetime
from typing import Any

from sqlalchemy import CheckConstraint, Date, DateTime, SmallInteger, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, JSONBType


class Profile(Base):
    __tablename__ = "profile"
    __table_args__ = (
        CheckConstraint("id = 1", name="ck_profile_singleton"),
        CheckConstraint(
            "availability IN ('open_to_work', 'freelance', 'not_available')",
            name="ck_profile_availability",
        ),
    )

    id: Mapped[int] = mapped_column(SmallInteger, primary_key=True, default=1)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    headline: Mapped[str] = mapped_column(String(160), nullable=False)
    tagline: Mapped[str | None] = mapped_column(String(280), nullable=True)
    short_bio: Mapped[str | None] = mapped_column(Text, nullable=True)
    about_title: Mapped[str | None] = mapped_column(String(120), nullable=True)
    about_intro: Mapped[str | None] = mapped_column(String(280), nullable=True)
    about_md: Mapped[str | None] = mapped_column(Text, nullable=True)
    location: Mapped[str | None] = mapped_column(String(120), nullable=True)
    public_email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    avatar_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    resume_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    resume_public_id: Mapped[str | None] = mapped_column(String(255), nullable=True)
    resume_updated_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    availability: Mapped[str] = mapped_column(String(24), default="open_to_work", nullable=False)
    availability_note: Mapped[str | None] = mapped_column(String(160), nullable=True)
    started_career_on: Mapped[date | None] = mapped_column(Date, nullable=True)
    quick_facts: Mapped[list[dict[str, Any]]] = mapped_column(
        JSONBType, default=list, nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(UTC),
        onupdate=lambda: datetime.now(UTC),
        nullable=False,
    )
