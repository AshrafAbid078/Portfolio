import uuid

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    ForeignKey,
    Integer,
    SmallInteger,
    String,
    UniqueConstraint,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, generate_uuid


class Skill(Base):
    __tablename__ = "skills"
    __table_args__ = (
        UniqueConstraint("category_id", "name", name="uq_skills_category_name"),
        CheckConstraint("level IS NULL OR (level >= 1 AND level <= 5)", name="ck_skills_level"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=generate_uuid,
    )
    category_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("skill_categories.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    name: Mapped[str] = mapped_column(String(60), nullable=False)
    icon_key: Mapped[str | None] = mapped_column(String(40), nullable=True)
    level: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    is_visible: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    category = relationship("SkillCategory", back_populates="skills")
