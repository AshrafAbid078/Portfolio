from app.models.site_settings import SiteSettings
from app.services.visibility import compute_sections


def test_visibility_all_enabled_with_items() -> None:
    settings = SiteSettings(
        id=1,
        site_title="Test",
        site_description="Test",
        section_flags={
            "projects": True,
            "skills": True,
            "experience": True,
            "demos": True,
            "testimonials": True,
            "blog": True,
            "contact": True,
        },
        contact_enabled=True,
    )
    counts = {
        "projects": 5,
        "skills": 10,
        "experience": 3,
        "demos": 2,
        "testimonials": 4,
        "blog": 7,
    }
    sections = compute_sections(settings, counts)
    assert sections == {
        "projects": True,
        "skills": True,
        "experience": True,
        "demos": True,
        "testimonials": True,
        "blog": True,
        "contact": True,
    }


def test_visibility_auto_hide_when_zero_items() -> None:
    settings = SiteSettings(
        id=1,
        site_title="Test",
        site_description="Test",
        section_flags={
            "projects": True,
            "skills": True,
            "experience": True,
            "demos": True,
            "testimonials": True,
            "blog": True,
            "contact": True,
        },
        contact_enabled=True,
    )
    # Projects and blog have zero published items
    counts = {
        "projects": 0,
        "skills": 2,
        "experience": 1,
        "demos": 1,
        "testimonials": 1,
        "blog": 0,
    }
    sections = compute_sections(settings, counts)
    assert sections["projects"] is False
    assert sections["blog"] is False
    assert sections["skills"] is True
    assert sections["experience"] is True
    assert sections["demos"] is True
    assert sections["testimonials"] is True
    assert sections["contact"] is True


def test_visibility_admin_toggle_off_overrides_items() -> None:
    settings = SiteSettings(
        id=1,
        site_title="Test",
        site_description="Test",
        section_flags={
            "projects": False,  # Turned off by admin despite having items
            "skills": True,
            "experience": True,
            "demos": False,  # Turned off by admin
            "testimonials": True,
            "blog": True,
            "contact": True,
        },
        contact_enabled=True,
    )
    counts = {
        "projects": 10,
        "skills": 5,
        "experience": 3,
        "demos": 5,
        "testimonials": 2,
        "blog": 1,
    }
    sections = compute_sections(settings, counts)
    assert sections["projects"] is False
    assert sections["demos"] is False
    assert sections["skills"] is True


def test_visibility_contact_disabled_toggle() -> None:
    settings = SiteSettings(
        id=1,
        site_title="Test",
        site_description="Test",
        section_flags={"contact": True},
        contact_enabled=False,  # Master contact switch off
    )
    sections = compute_sections(settings, {})
    assert sections["contact"] is False

    settings.contact_enabled = True
    settings.section_flags = {"contact": False}  # Section flag off
    sections = compute_sections(settings, {})
    assert sections["contact"] is False
