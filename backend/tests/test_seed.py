import pytest
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.cli import create_admin, reset_admin_password, seed_data
from app.core.security import verify_password
from app.models.admin_users import AdminUser
from app.models.profile import Profile
from app.models.projects import Project
from app.models.site_settings import SiteSettings
from app.models.skill_categories import SkillCategory


@pytest.mark.asyncio
async def test_seed_idempotency(db_session: AsyncSession, monkeypatch: pytest.MonkeyPatch) -> None:
    class DummyContextManager:
        async def __aenter__(self) -> AsyncSession:
            return db_session

        async def __aexit__(self, exc_type, exc_val, exc_tb) -> None:  # type: ignore[no-untyped-def]
            pass

    monkeypatch.setattr("app.cli.async_session_factory", lambda: DummyContextManager())

    # First run of seed
    await seed_data(sample=False)

    admin_count = await db_session.scalar(select(func.count(AdminUser.id)))
    profile_count = await db_session.scalar(select(func.count(Profile.id)))
    settings_count = await db_session.scalar(select(func.count(SiteSettings.id)))
    cat_count = await db_session.scalar(select(func.count(SkillCategory.id)))

    assert admin_count == 1
    assert profile_count == 1
    assert settings_count == 1
    assert cat_count == 5

    # Second run of seed should be strictly idempotent
    await seed_data(sample=False)

    assert await db_session.scalar(select(func.count(AdminUser.id))) == 1
    assert await db_session.scalar(select(func.count(Profile.id))) == 1
    assert await db_session.scalar(select(func.count(SiteSettings.id))) == 1
    assert await db_session.scalar(select(func.count(SkillCategory.id))) == 5


@pytest.mark.asyncio
async def test_seed_sample_data(db_session: AsyncSession, monkeypatch: pytest.MonkeyPatch) -> None:
    class DummyContextManager:
        async def __aenter__(self) -> AsyncSession:
            return db_session

        async def __aexit__(self, exc_type, exc_val, exc_tb) -> None:  # type: ignore[no-untyped-def]
            pass

    monkeypatch.setattr("app.cli.async_session_factory", lambda: DummyContextManager())

    await seed_data(sample=True)

    projects_count = await db_session.scalar(select(func.count(Project.id)))
    assert projects_count >= 3


@pytest.mark.asyncio
async def test_create_and_reset_admin_cli(
    db_session: AsyncSession, monkeypatch: pytest.MonkeyPatch
) -> None:
    class DummyContextManager:
        async def __aenter__(self) -> AsyncSession:
            return db_session

        async def __aexit__(self, exc_type, exc_val, exc_tb) -> None:  # type: ignore[no-untyped-def]
            pass

    monkeypatch.setattr("app.cli.async_session_factory", lambda: DummyContextManager())

    test_email = "newadmin@example.com"
    await create_admin(test_email, "InitialPassword123!")

    stmt = select(AdminUser).where(AdminUser.email == test_email)
    res = await db_session.execute(stmt)
    admin = res.scalar_one_or_none()
    assert admin is not None
    assert verify_password("InitialPassword123!", admin.password_hash)

    # Reset password
    await reset_admin_password(test_email, "ChangedPassword456!")
    await db_session.refresh(admin)
    assert verify_password("ChangedPassword456!", admin.password_hash)
