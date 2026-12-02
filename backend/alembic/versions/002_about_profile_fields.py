"""Add editable About title and introduction."""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "002_about_profile_fields"
down_revision: str = "001_initial_schema"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column("profile", sa.Column("about_title", sa.String(length=120), nullable=True))
    op.add_column("profile", sa.Column("about_intro", sa.String(length=280), nullable=True))


def downgrade() -> None:
    op.drop_column("profile", "about_intro")
    op.drop_column("profile", "about_title")
