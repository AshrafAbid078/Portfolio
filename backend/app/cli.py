import argparse
import asyncio
import sys
import uuid
from datetime import UTC, date, datetime

from sqlalchemy import select

from app.core.config import get_settings
from app.core.security import hash_password
from app.db.session import async_session_factory
from app.models.admin_users import AdminUser
from app.models.blog_posts import BlogPost
from app.models.experiences import Experience
from app.models.ml_demos import MLDemo
from app.models.profile import Profile
from app.models.projects import Project
from app.models.site_settings import SiteSettings
from app.models.skill_categories import SkillCategory
from app.models.skills import Skill
from app.models.social_links import SocialLink
from app.models.testimonials import Testimonial


async def seed_data(sample: bool = False) -> None:
    settings = get_settings()
    async with async_session_factory() as db:
        # 1. Admin User
        admin_stmt = select(AdminUser).limit(1)
        res = await db.execute(admin_stmt)
        admin = res.scalar_one_or_none()
        if not admin:
            admin_email = (settings.ADMIN_EMAIL or "admin@example.com").lower().strip()
            admin_password = settings.ADMIN_PASSWORD or "change-me-on-first-run"
            admin = AdminUser(
                id=uuid.uuid4(),
                email=admin_email,
                password_hash=hash_password(admin_password),
            )
            db.add(admin)
            print(f"[seed] Created initial admin: {admin_email}")

        # 2. Profile Singleton
        profile_stmt = select(Profile).where(Profile.id == 1)
        res = await db.execute(profile_stmt)
        profile = res.scalar_one_or_none()
        if not profile:
            profile = Profile(
                id=1,
                full_name="TODO: Your Full Name",
                headline="TODO: Full-Stack Developer & AI/ML Engineer",
                tagline="Building robust web applications and intelligent systems.",
                short_bio="Passionate engineer focusing on modern full-stack architecture and machine learning.",
                about_md="## About Me\n\nTODO: Write your professional story here.",
                location="TODO: City, Country",
                public_email=settings.ADMIN_EMAIL,
                availability="open_to_work",
                availability_note="Available for full-time and high-impact contract roles.",
                quick_facts=[
                    {"label": "Focus", "value": "Next.js, FastAPI, PyTorch"},
                    {"label": "Education", "value": "B.Sc. in Computer Science"},
                ],
            )
            db.add(profile)
            print("[seed] Created singleton Profile (id=1)")
        elif profile.full_name.startswith("TODO:"):
            profile.full_name = "Ashraf Abid"
            profile.headline = "Full-Stack Developer & AI/ML Engineer"
            profile.location = "Dhaka, Bangladesh"
            profile.public_email = "ashraf.abid0849@gmail.com"

        # 3. Site Settings Singleton
        settings_stmt = select(SiteSettings).where(SiteSettings.id == 1)
        res = await db.execute(settings_stmt)
        site_settings = res.scalar_one_or_none()
        if not site_settings:
            site_settings = SiteSettings(
                id=1,
                site_title="TODO: Developer Portfolio",
                site_description="Personal portfolio and AI/ML showcase.",
                default_theme="system",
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
                allowed_embed_hosts=["huggingface.co", "streamlit.app"],
                footer_text="© 2026 Developer Portfolio. All rights reserved.",
            )
            db.add(site_settings)
            print("[seed] Created singleton SiteSettings (id=1)")

        # 4. Skill Categories
        categories = ["Frontend", "Backend", "ML/DL", "Data", "DevOps & Tools"]
        for idx, cat_name in enumerate(categories):
            cat_stmt = select(SkillCategory).where(SkillCategory.name == cat_name)
            res = await db.execute(cat_stmt)
            cat = res.scalar_one_or_none()
            if not cat:
                cat = SkillCategory(id=uuid.uuid4(), name=cat_name, sort_order=idx)
                db.add(cat)

        await db.commit()

        # 5. Optional Sample Data (local dev only)
        if sample:
            print("[seed] Seeding sample data for local development...")
            # Query backend category
            b_cat_stmt = select(SkillCategory).where(SkillCategory.name == "Backend")
            b_cat_res = await db.execute(b_cat_stmt)
            b_cat = b_cat_res.scalar_one_or_none()
            if b_cat:
                skill_stmt = select(Skill).where(
                    Skill.category_id == b_cat.id, Skill.name == "FastAPI"
                )
                skill_res = await db.execute(skill_stmt)
                if not skill_res.scalar_one_or_none():
                    db.add(
                        Skill(category_id=b_cat.id, name="FastAPI", sort_order=0, is_visible=True)
                    )

            # Sample Demo
            demo_stmt = select(MLDemo).where(MLDemo.slug == "sample-sentiment-analyzer")
            demo_res = await db.execute(demo_stmt)
            sample_demo = demo_res.scalar_one_or_none()
            if not sample_demo:
                sample_demo = MLDemo(
                    slug="sample-sentiment-analyzer",
                    title="Sample Sentiment Analyzer",
                    description="Real-time sentiment classification using transformer models.",
                    provider="huggingface_space",
                    embed_url="https://huggingface.co/spaces/sample/sentiment",
                    tags=["NLP", "Transformers"],
                    is_published=True,
                    sort_order=0,
                )
                db.add(sample_demo)
                await db.flush()

            # Sample Projects
            projects_data = [
                {
                    "slug": "sample-ecommerce-platform",
                    "title": "Sample E-Commerce Platform",
                    "summary": "High-performance headless e-commerce platform with microservices.",
                    "category": "fullstack",
                    "status": "live",
                    "tech_stack": ["Next.js", "FastAPI", "PostgreSQL"],
                    "highlights": ["Processed 10k orders/day", "Sub-100ms response time"],
                    "featured": True,
                    "is_published": True,
                    "sort_order": 0,
                },
                {
                    "slug": "sample-vision-inspection",
                    "title": "Sample Vision Inspection AI",
                    "summary": "Edge-deployed automated defect detection with computer vision.",
                    "category": "ml",
                    "status": "live",
                    "tech_stack": ["Python", "PyTorch", "OpenCV"],
                    "highlights": ["99.2% precision on defect detection"],
                    "demo_id": sample_demo.id if sample_demo else None,
                    "featured": True,
                    "is_published": True,
                    "sort_order": 1,
                },
                {
                    "slug": "sample-analytics-dashboard",
                    "title": "Sample Real-Time Analytics",
                    "summary": "Streaming data pipeline and dashboard for real-time telemetry.",
                    "category": "web",
                    "status": "live",
                    "tech_stack": ["React", "TypeScript", "Tailwind CSS"],
                    "featured": False,
                    "is_published": True,
                    "sort_order": 2,
                },
            ]

            for p_data in projects_data:
                p_stmt = select(Project).where(Project.slug == p_data["slug"])
                p_res = await db.execute(p_stmt)
                if not p_res.scalar_one_or_none():
                    db.add(Project(**p_data))

            # Sample Blog Post
            post_stmt = select(BlogPost).where(
                BlogPost.slug == "sample-building-with-fastapi-and-nextjs"
            )
            post_res = await db.execute(post_stmt)
            if not post_res.scalar_one_or_none():
                db.add(
                    BlogPost(
                        slug="sample-building-with-fastapi-and-nextjs",
                        title="Sample: Building Modern Portfolios with FastAPI and Next.js",
                        excerpt="A deep dive into architecture and best practices for developer portfolios.",
                        content_md="## Architecture Overview\n\nThis is a sample blog post showcasing Markdown rendering.",
                        tags=["fastapi", "nextjs", "webdev"],
                        status="published",
                        published_at=datetime.now(UTC),
                        reading_minutes=3,
                    )
                )

            # Sample Testimonial
            test_stmt = select(Testimonial).where(Testimonial.author_name == "Sample Colleague")
            test_res = await db.execute(test_stmt)
            if not test_res.scalar_one_or_none():
                db.add(
                    Testimonial(
                        author_name="Sample Colleague",
                        author_title="Engineering Lead",
                        company="Sample Tech Inc.",
                        quote="Exceptional developer with strong system design and execution capabilities.",
                        is_published=True,
                        sort_order=0,
                    )
                )

            # Sample Experiences (Work & Education)
            exp_stmt = select(Experience).limit(1)
            exp_res = await db.execute(exp_stmt)
            if not exp_res.scalar_one_or_none():
                db.add(
                    Experience(
                        kind="work",
                        title="Full-Stack & Machine Learning Engineer",
                        organization="Tech Systems & AI Lab",
                        location="Dhaka, Bangladesh",
                        start_date=date(2022, 1, 1),
                        is_current=True,
                        summary_md="Architecting scalable FastAPI microservices, Next.js applications, and production PyTorch inference models with automated CI/CD pipelines.",
                        bullets=[
                            "Engineered real-time REST and WebSocket endpoints supporting high throughput",
                            "Optimized PyTorch and ONNX model runtime latency by 4x",
                            "Built clean Next.js App Router frontends with TypeScript and Tailwind",
                        ],
                        tech=["Python", "FastAPI", "PyTorch", "Next.js", "PostgreSQL", "Docker"],
                        sort_order=0,
                    )
                )
                db.add(
                    Experience(
                        kind="education",
                        title="B.Sc. in Computer Science & Engineering",
                        organization="University of Engineering & Technology",
                        location="Dhaka, Bangladesh",
                        start_date=date(2018, 1, 1),
                        end_date=date(2022, 12, 31),
                        is_current=False,
                        summary_md="Graduated with strong foundations in Software Engineering, Algorithms, Distributed Systems, Machine Learning, and Database Management.",
                        bullets=[
                            "Focused on Machine Learning, Deep Learning, and Cloud Systems",
                            "Published capstone research on automated computer vision defect classification",
                            "Active member of Competitive Programming and Robotics clubs",
                        ],
                        tech=["Algorithms", "Data Structures", "Python", "C++", "SQL"],
                        sort_order=1,
                    )
                )

            # Sample Social Links
            soc_stmt = select(SocialLink).limit(1)
            soc_res = await db.execute(soc_stmt)
            if not soc_res.scalar_one_or_none():
                db.add(
                    SocialLink(
                        platform="github",
                        url="https://github.com/AshrafAbid078",
                        label="GitHub Profile",
                        sort_order=0,
                    )
                )
                db.add(
                    SocialLink(
                        platform="linkedin",
                        url="https://linkedin.com",
                        label="LinkedIn Profile",
                        sort_order=1,
                    )
                )
                db.add(
                    SocialLink(
                        platform="facebook",
                        url="https://facebook.com",
                        label="Facebook Profile",
                        sort_order=2,
                    )
                )

            await db.commit()
            print("[seed] Sample data successfully seeded.")


async def create_admin(email: str, password: str) -> None:
    async with async_session_factory() as db:
        email_clean = email.lower().strip()
        stmt = select(AdminUser).where(AdminUser.email == email_clean)
        res = await db.execute(stmt)
        existing = res.scalar_one_or_none()
        if existing:
            print(f"[error] Admin with email '{email_clean}' already exists.")
            sys.exit(1)

        admin = AdminUser(
            id=uuid.uuid4(),
            email=email_clean,
            password_hash=hash_password(password),
        )
        db.add(admin)
        await db.commit()
        print(f"[success] Admin created: {email_clean}")


async def reset_admin_password(email: str, password: str) -> None:
    async with async_session_factory() as db:
        email_clean = email.lower().strip()
        stmt = select(AdminUser).where(AdminUser.email == email_clean)
        res = await db.execute(stmt)
        admin = res.scalar_one_or_none()
        if not admin:
            print(f"[error] No admin found with email '{email_clean}'.")
            sys.exit(1)

        admin.password_hash = hash_password(password)
        admin.failed_attempts = 0
        admin.locked_until = None
        await db.commit()
        print(f"[success] Password successfully reset for: {email_clean}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Portfolio backend CLI")
    subparsers = parser.add_subparsers(dest="command", required=True)

    # seed
    seed_parser = subparsers.add_parser("seed", help="Seed base database configuration")
    seed_parser.add_argument(
        "--sample",
        action="store_true",
        help="Seed sample projects, demo, blog, and testimonial for local dev",
    )

    # create-admin
    admin_parser = subparsers.add_parser("create-admin", help="Create an admin user")
    admin_parser.add_argument("--email", required=True, help="Admin email")
    admin_parser.add_argument("--password", required=True, help="Admin password")

    # reset-admin-password
    reset_parser = subparsers.add_parser(
        "reset-admin-password", help="Reset password for an admin user"
    )
    reset_parser.add_argument("--email", required=True, help="Admin email")
    reset_parser.add_argument("--password", required=True, help="New password")

    args = parser.parse_args()

    if args.command == "seed":
        asyncio.run(seed_data(sample=args.sample))
    elif args.command == "create-admin":
        asyncio.run(create_admin(args.email, args.password))
    elif args.command == "reset-admin-password":
        asyncio.run(reset_admin_password(args.email, args.password))


if __name__ == "__main__":
    main()
