import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Download,
  Mail,
  MapPin,
  Calendar,
  Briefcase,
  GraduationCap,
  Terminal,
  ExternalLink,
  Code2,
  Sparkles,
  ChevronRight,
  Quote,
  Clock,
  Layers,
} from "lucide-react";
import { serverFetch } from "@/lib/api/server";
import { components } from "@/lib/api/types.gen";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Chip } from "@/components/ui/chip";
import { SectionHeading } from "@/components/ui/section-heading";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { ProjectCard } from "@/components/projects/project-card";
import { DemoFrame } from "@/components/demos/demo-frame";
import { ContactForm } from "@/components/home/contact-form";
import {
  HeroEntrance,
  HeroItem,
  PortraitReveal,
  Reveal,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/primitives";
import {
  GithubIcon,
  LinkedinIcon,
  FacebookIcon,
  XTwitterIcon,
  getSocialIcon,
} from "@/components/ui/social-icons";

type PublicHomeResponse = components["schemas"]["PublicHomeResponse"];

function getYearsExperience(startedOn?: string | null): string {
  if (!startedOn) return "4+ years";
  const start = new Date(startedOn);
  const diff = (Date.now() - start.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
  return `${Math.max(1, Math.floor(diff))}+ years`;
}

export default async function HomePage() {
  let homeData: PublicHomeResponse | null = null;

  try {
    homeData = await serverFetch<PublicHomeResponse>("/public/home", {
      tags: ["site", "home"],
      revalidate: 86400,
      maxRetries: 2,
    });
  } catch (err) {
    console.warn("Could not load /public/home from API:", err);
  }

  const profile = homeData?.profile;
  const site = homeData?.site;
  const sections = site?.sections || {};

  const rawName = profile?.full_name;
  const fullName = !rawName || rawName.startsWith("TODO:") ? "Ashraf Abid" : rawName;
  const headline =
    !profile?.headline || profile.headline.startsWith("TODO:")
      ? "Full-Stack Developer & AI/ML Engineer"
      : profile.headline;
  const tagline =
    profile?.tagline ||
    "Building resilient systems, scalable APIs & production machine learning platforms.";
  const shortBio =
    profile?.short_bio ||
    "Full-stack & machine learning engineer specializing in Python (FastAPI, PyTorch) and TypeScript (Next.js App Router). Focused on high-throughput backend architecture, distributed systems, and modern web craft.";

  const availabilityLabel =
    profile?.availability === "open_to_work"
      ? "Available for Full-Time Roles"
      : profile?.availability === "freelance"
      ? "Available for Select Contracts"
      : "Currently Engaged";

  const featuredProjects = homeData?.featured_projects || [];
  const skillGroups = homeData?.skill_groups || [];
  const experiences = homeData?.experiences || [];
  const demos = homeData?.demos || [];
  const testimonials = homeData?.testimonials || [];
  const latestPosts = homeData?.latest_posts || [];

  const activeExperiences =
    experiences && experiences.length > 0
      ? experiences
      : [
          {
            id: "work-1",
            kind: "work" as const,
            title: "Full-Stack & Machine Learning Engineer",
            organization: "Tech Systems & AI Lab",
            location: "Dhaka, Bangladesh",
            start_date: "2022-01-01",
            end_date: null,
            is_current: true,
            summary_md:
              "Architecting scalable FastAPI microservices, Next.js applications, and production PyTorch inference models with automated CI/CD pipelines.",
            bullets: [
              "Engineered real-time REST and WebSocket endpoints supporting high throughput",
              "Optimized PyTorch and ONNX model runtime latency by 4x",
              "Built clean Next.js App Router frontends with TypeScript and Tailwind",
            ],
            tech: ["Python", "FastAPI", "PyTorch", "Next.js", "Docker", "PostgreSQL"],
            sort_order: 0,
          },
          {
            id: "edu-1",
            kind: "education" as const,
            title: "B.Sc. in Computer Science & Engineering",
            organization: "University of Engineering & Technology",
            location: "Dhaka, Bangladesh",
            start_date: "2018-01-01",
            end_date: "2022-12-31",
            is_current: false,
            summary_md:
              "Graduated with foundational expertise in Software Engineering, Algorithms, Distributed Systems, Machine Learning, and Database Architecture.",
            bullets: [
              "Major in Software Systems & Machine Learning",
              "Published undergraduate research on automated computer vision defect classification",
              "Active competitor in national collegiate programming competitions",
            ],
            tech: ["Algorithms", "Data Structures", "Python", "C++", "SQL"],
            sort_order: 1,
          },
        ];

  const socialLinks =
    site?.social_links && site.social_links.length > 0
      ? site.social_links
      : [
          { id: "1", platform: "github", label: "GitHub", url: "https://github.com/AshrafAbid078", sort_order: 1, show_in_hero: true, show_in_footer: true, is_visible: true },
          { id: "2", platform: "linkedin", label: "LinkedIn", url: "https://linkedin.com", sort_order: 2, show_in_hero: true, show_in_footer: true, is_visible: true },
          { id: "3", platform: "facebook", label: "Facebook", url: "https://facebook.com", sort_order: 3, show_in_hero: true, show_in_footer: true, is_visible: true },
          { id: "4", platform: "twitter", label: "X / Twitter", url: "https://x.com", sort_order: 4, show_in_hero: true, show_in_footer: true, is_visible: true },
        ];
  const heroSocialLinks = socialLinks.filter(
    (s) => !("show_in_hero" in s) || s.show_in_hero !== false
  );

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        name: profile?.full_name || "Ashraf Abid",
        jobTitle: profile?.headline || "Full-Stack & Machine Learning Engineer",
        description: profile?.short_bio || profile?.tagline || "",
        url: siteUrl,
        sameAs: socialLinks.map((s) => s.url),
      },
      {
        "@type": "WebSite",
        name: profile?.full_name ? `${profile.full_name} Portfolio` : "Ashraf Abid Portfolio",
        url: siteUrl,
        description: profile?.tagline || "Full-Stack and Machine Learning developer portfolio.",
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="space-y-16 sm:space-y-24 lg:space-y-32 pb-16 sm:pb-24">
        {/* ========================================================================= */}
        {/* 1. HERO SECTION                                                           */}
        {/* ========================================================================= */}
        <section className="relative pt-6 sm:pt-12 lg:pt-16 overflow-hidden">
        {/* Subtle architectural dot grid pattern */}
        <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.07] bg-[radial-gradient(var(--accent)_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

        <div className="mx-auto max-w-container px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left column: Bio & CTAs */}
            <HeroEntrance className="lg:col-span-8 space-y-5 sm:space-y-6">
              {/* Availability badge */}
              <HeroItem className="inline-flex items-center gap-2">
                <Badge variant="live" dot>
                  {availabilityLabel}
                </Badge>
              </HeroItem>

              {/* Main Headline */}
              <HeroItem>
                <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-text leading-[1.1] break-words">
                  {headline}
                </h1>
              </HeroItem>

              {/* Tagline / Bio */}
              <HeroItem>
                <p className="text-base sm:text-lg md:text-xl text-text-muted leading-relaxed font-normal max-w-2xl">
                  {shortBio}
                </p>
              </HeroItem>

              {/* Action Buttons */}
              <HeroItem className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 pt-2">
                {sections.projects !== false && (
                  <Link href="#projects" className="w-full sm:w-auto group">
                    <Button variant="primary" size="lg" className="w-full sm:w-auto">
                      View Featured Work{" "}
                      <ArrowRight className="w-4 h-4 ml-1.5 transition-transform duration-150 group-hover:translate-x-1" />
                    </Button>
                  </Link>
                )}

                <Link href="/resume" target="_blank" className="w-full sm:w-auto">
                  <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                    <Download className="w-4 h-4 mr-2" />
                    Download Resume
                  </Button>
                </Link>
              </HeroItem>

              {/* Social Links Row */}
              {heroSocialLinks.length > 0 && (
                <HeroItem className="flex flex-wrap items-center gap-2.5 pt-1 text-text-muted">
                  <span className="text-xs font-mono uppercase tracking-wider text-text-muted mr-1">
                    Connect:
                  </span>
                  {heroSocialLinks.map((s, idx) => {
                    const icon = getSocialIcon(s.platform);
                    const displayLabel = "label" in s && s.label ? s.label : s.platform;
                    return (
                      <a
                        key={s.id || idx}
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={displayLabel}
                        title={displayLabel}
                        className="p-2 rounded-chip bg-surface border border-border text-text-muted hover:text-accent hover:border-accent/40 hover:-translate-y-0.5 hover:shadow-soft transition-all"
                      >
                        {icon}
                      </a>
                    );
                  })}
                </HeroItem>
              )}
            </HeroEntrance>

            {/* Right column: Editorial Circular Portrait Frame */}
            <PortraitReveal className="lg:col-span-4 flex justify-center lg:justify-end py-4">
              <div className="relative group">
                {/* Soft ambient accent backlight */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--accent)_24%,transparent)_0%,transparent_70%)] blur-2xl opacity-75 group-hover:opacity-100 transition-opacity duration-500"
                />

                {/* Outer architectural orbital ring (slow GPU rotation) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-3 rounded-full border border-dashed border-border/80 group-hover:border-accent/40 transition-colors duration-500 animate-orbit-slow"
                >
                  {/* Orbiting accent node */}
                  <span className="absolute -top-1 left-1/2 -translate-x-1/2 h-2 w-2 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]" />
                </div>

                {/* Precision gradient bezel */}
                <div className="relative w-56 h-56 sm:w-64 sm:h-64 md:w-72 md:h-72 rounded-full p-[3px] bg-gradient-to-tr from-accent via-accent/35 to-border shadow-card transition-transform duration-500 group-hover:scale-[1.015]">
                  {/* Inner recessed ring gap */}
                  <div className="w-full h-full rounded-full bg-bg p-1.5">
                    <div className="relative w-full h-full rounded-full overflow-hidden bg-surface flex flex-col items-center justify-center text-center">
                      {profile?.avatar_url ? (
                        <>
                          <img
                            src={profile.avatar_url}
                            alt={fullName}
                            className="w-full h-full object-cover object-top scale-[1.02] group-hover:scale-105 transition-transform duration-500"
                          />
                          {/* Subtle inner vignette for depth */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-black/15 dark:ring-white/15 bg-gradient-to-t from-black/25 via-transparent to-transparent"
                          />
                        </>
                      ) : (
                        <div className="flex flex-col items-center justify-center p-6">
                          <div className="w-20 h-20 rounded-full bg-accent/10 border border-accent/30 flex items-center justify-center text-accent mb-3 shadow-soft">
                            <span className="font-mono text-2xl font-extrabold tracking-tight">
                              {fullName
                                .split(" ")
                                .map((n) => n[0])
                                .slice(0, 2)
                                .join("")}
                            </span>
                          </div>
                          <h2 className="font-mono text-xs font-bold text-text uppercase tracking-wide">
                            {fullName}
                          </h2>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Grounded floating status & location pill */}
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 z-10 inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-border bg-bg/90 backdrop-blur-md px-3.5 py-1.5 text-xs font-mono text-text shadow-soft">
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
                  </span>
                  <span className="text-text-muted">
                    {profile?.location || "Dhaka, Bangladesh"}
                  </span>
                </div>
              </div>
            </PortraitReveal>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. ABOUT & QUICK FACTS SECTION                                            */}
      {/* ========================================================================= */}
      <section id="about" className="scroll-mt-24">
        <div className="mx-auto max-w-container px-4 sm:px-6">
          <Reveal>
            <SectionHeading
              badge="About Me"
              title="Engineering Background & Focus"
              subtitle="Bridging the gap between robust systems engineering and cutting-edge machine learning."
            />
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 2/3: About Prose */}
            <Reveal className="lg:col-span-8 rounded-card border border-border bg-surface p-5 sm:p-8 space-y-5 shadow-card">
              <h3 className="text-lg sm:text-xl font-bold text-text">
                Crafting dependable digital software with craft and intention.
              </h3>
              <div className="text-text-muted leading-relaxed space-y-4 text-sm sm:text-base">
                <p>
                  I am a passionate software engineer focused on high-throughput backend architecture, reliable API design, and deploying intelligent machine learning solutions into production.
                </p>
                <p>
                  With deep experience across Python and modern TypeScript ecosystems, I care about developer ergonomics, strict type safety, zero-dependency minimalism where possible, and micro-interactions that elevate the overall user experience.
                </p>
                <p>
                  Whether architecting asynchronous message queues, optimizing deep learning inference pipelines, or building delightful frontend interfaces, I believe in software that performs flawlessly under load and is built to last.
                </p>
              </div>

              <div className="pt-4 border-t border-border flex flex-wrap items-center gap-4 sm:gap-6 text-sm text-text-muted">
                <div className="flex items-center gap-2 min-w-0">
                  <MapPin className="w-4 h-4 text-accent shrink-0" />
                  <span>{profile?.location || "Dhaka, Bangladesh"}</span>
                </div>
                <div className="flex items-center gap-2 min-w-0">
                  <Mail className="w-4 h-4 text-accent shrink-0" />
                  <span className="break-all">{profile?.public_email || "ashraf.abid0849@gmail.com"}</span>
                </div>
              </div>
            </Reveal>

            {/* Right 1/3: Quick Facts Card */}
            <Reveal delay={0.1} className="lg:col-span-4">
              <SpotlightCard>
                <h3 className="font-mono text-xs uppercase tracking-wider font-bold text-text-muted mb-4">
                  {"// QUICK PROFILE METRICS"}
                </h3>

                <div className="space-y-4">
                  <div>
                    <span className="text-xs text-text-muted block">Experience</span>
                    <span className="text-lg font-bold text-text font-mono">
                      {getYearsExperience(profile?.started_career_on)}
                    </span>
                  </div>

                  <div className="border-t border-border pt-3">
                    <span className="text-xs text-text-muted block">Education</span>
                    <span className="text-sm font-semibold text-text">
                      B.Sc. in Computer Science & Engineering
                    </span>
                  </div>

                  <div className="border-t border-border pt-3">
                    <span className="text-xs text-text-muted block">Primary Specialization</span>
                    <span className="text-sm font-semibold text-text">
                      Full-Stack Architecture & AI/ML
                    </span>
                  </div>

                  <div className="border-t border-border pt-3">
                    <span className="text-xs text-text-muted block">Current Status</span>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                      <span className="text-xs font-semibold text-text">
                        {availabilityLabel}
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-border pt-3">
                    <span className="text-xs text-text-muted block">Location / Timezone</span>
                    <span className="text-sm font-semibold text-text">
                      {profile?.location || "Dhaka, Bangladesh"} (UTC+6)
                    </span>
                  </div>
                </div>
              </SpotlightCard>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. FEATURED PROJECTS SECTION                                              */}
      {/* ========================================================================= */}
      {sections.projects !== false && featuredProjects.length > 0 && (
        <section id="projects" className="scroll-mt-24">
          <div className="mx-auto max-w-container px-4 sm:px-6">
            <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
              <SectionHeading
                badge="Selected Work"
                title="Featured Projects"
                subtitle="Production systems, machine learning applications, and full-stack platforms."
                className="mb-0"
              />
              <Link href="/projects">
                <Button variant="secondary" size="sm" className="hidden sm:inline-flex">
                  View All Projects <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                </Button>
              </Link>
            </Reveal>

            <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProjects.map((proj) => (
                <StaggerItem key={proj.slug} className="h-full">
                  <ProjectCard project={proj} />
                </StaggerItem>
              ))}
            </StaggerContainer>

            <div className="mt-8 text-center sm:hidden">
              <Link href="/projects">
                <Button variant="secondary" size="md" className="w-full">
                  View All Projects <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 4. SKILLS & PROFICIENCIES                                                 */}
      {/* ========================================================================= */}
      {sections.skills !== false && skillGroups.length > 0 && (
        <section id="skills" className="scroll-mt-24">
          <div className="mx-auto max-w-container px-4 sm:px-6">
            <Reveal>
              <SectionHeading
                badge="Capabilities"
                title="Technical Arsenal"
                subtitle="Modern toolchains, languages, and frameworks leveraged across production systems."
              />
            </Reveal>

            <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {skillGroups.map((group) => (
                <StaggerItem key={group.id} className="h-full">
                  <SpotlightCard className="h-full p-5 sm:p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Terminal className="w-4 h-4 text-accent" />
                      <h3 className="font-bold text-base text-text">{group.name}</h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {group.skills?.map((skill) => (
                        <Chip key={skill.id}>{skill.name}</Chip>
                      ))}
                    </div>
                  </SpotlightCard>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 5. EXPERIENCE & EDUCATION SECTION                                         */}
      {/* ========================================================================= */}
      {sections.experience !== false && activeExperiences.length > 0 && (
        <section id="experience" className="scroll-mt-24">
          <div className="mx-auto max-w-container px-4 sm:px-6">
            <Reveal>
              <SectionHeading
                badge="Career & Academic History"
                title="Experience & Education"
                subtitle="Professional engineering roles, degrees, and academic milestones."
              />
            </Reveal>

            <StaggerContainer className="relative border-l border-border ml-2 sm:ml-6 pl-5 sm:pl-8 space-y-6 sm:space-y-8">
              {activeExperiences.map((exp) => {
                const isEdu = exp.kind === "education";
                const bullets = exp.bullets || [];
                const techList = exp.tech || [];

                return (
                  <StaggerItem key={exp.id} className="relative group">
                    {/* Timeline dot */}
                    <span className="absolute -left-[27px] sm:-left-[39px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-accent bg-bg group-hover:scale-125 transition-transform shadow-soft" />

                    <SpotlightCard className="p-4 sm:p-6 md:p-7">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-chip text-xs font-mono font-semibold uppercase tracking-wider ${
                              isEdu
                                ? "bg-accent/15 text-accent border border-accent/25"
                                : "bg-success/15 text-success border border-success/25"
                            }`}
                          >
                            {isEdu ? (
                              <GraduationCap className="w-3.5 h-3.5" />
                            ) : (
                              <Briefcase className="w-3.5 h-3.5" />
                            )}
                            {isEdu ? "Education" : "Experience"}
                          </span>
                        </div>

                        <span className="text-xs font-mono text-text-muted">
                          {exp.start_date ? String(exp.start_date).slice(0, 4) : ""} –{" "}
                          {exp.is_current ? "Present" : exp.end_date ? String(exp.end_date).slice(0, 4) : "Present"}
                        </span>
                      </div>

                      <h4 className="text-lg sm:text-xl font-bold text-text mb-1">
                        {exp.title}
                      </h4>

                      <div className="text-sm font-medium text-accent mb-3">
                        {exp.organization} {exp.location ? `• ${exp.location}` : ""}
                      </div>

                      {exp.summary_md && (
                        <p className="text-sm text-text-muted leading-relaxed mb-4">
                          {exp.summary_md}
                        </p>
                      )}

                      {bullets.length > 0 && (
                        <ul className="space-y-1.5 mb-4 text-xs text-text-muted">
                          {bullets.map((bullet, bIdx) => (
                            <li key={bIdx} className="flex items-start gap-2">
                              <span className="text-accent mt-0.5">•</span>
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {techList.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border">
                          {techList.map((t, tIdx) => (
                            <Chip key={tIdx}>{t}</Chip>
                          ))}
                        </div>
                      )}
                    </SpotlightCard>
                  </StaggerItem>
                );
              })}
            </StaggerContainer>
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 6. ML DEMOS (CONDITIONAL)                                                 */}
      {/* ========================================================================= */}
      {sections.demos && demos.length > 0 && (
        <section id="demos" className="scroll-mt-24">
          <div className="mx-auto max-w-container px-4 sm:px-6">
            <Reveal>
              <SectionHeading
                badge="Live Experiments"
                title="Interactive ML Demos"
                subtitle="Explore machine learning models running live in sandboxed environments."
              />
            </Reveal>

            <StaggerContainer className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {demos.map((demo) => (
                <StaggerItem key={demo.id} className="space-y-3">
                  <DemoFrame
                    title={demo.title}
                    embedUrl={demo.embed_url || ""}
                    externalUrl={demo.external_url}
                    sourceUrl={demo.source_url}
                    thumbnailUrl={demo.thumbnail_url}
                    provider={demo.provider}
                  />
                  {demo.description && (
                    <p className="text-xs text-text-muted px-1">{demo.description}</p>
                  )}
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 7. TESTIMONIALS (CONDITIONAL)                                             */}
      {/* ========================================================================= */}
      {sections.testimonials && testimonials.length > 0 && (
        <section id="testimonials" className="scroll-mt-24">
          <div className="mx-auto max-w-container px-4 sm:px-6">
            <Reveal>
              <SectionHeading
                badge="Endorsements"
                title="Recommendations & Feedback"
                subtitle="What engineering colleagues and leaders have to say."
              />
            </Reveal>

            <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {testimonials.map((test) => (
                <StaggerItem key={test.id} className="h-full">
                  <SpotlightCard className="h-full p-5 sm:p-6 flex flex-col justify-between">
                    <div className="mb-4">
                      <Quote className="w-8 h-8 text-accent/30 mb-2" />
                      <p className="text-sm sm:text-base text-text leading-relaxed italic">
                        &ldquo;{test.quote}&rdquo;
                      </p>
                    </div>

                    <div className="pt-4 border-t border-border flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center font-bold text-accent text-xs">
                        {test.author_name.charAt(0)}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-text">{test.author_name}</div>
                        <div className="text-xs text-text-muted">
                          {test.author_title} {test.company ? `• ${test.company}` : ""}
                        </div>
                      </div>
                    </div>
                  </SpotlightCard>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 8. LATEST BLOG POSTS (CONDITIONAL)                                        */}
      {/* ========================================================================= */}
      {sections.blog && latestPosts.length > 0 && (
        <section id="blog" className="scroll-mt-24">
          <div className="mx-auto max-w-container px-4 sm:px-6">
            <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
              <SectionHeading
                badge="Writing"
                title="Engineering Articles"
                subtitle="Thoughts on distributed systems, AI engineering, and software craft."
                className="mb-0"
              />
              <Link href="/blog">
                <Button variant="secondary" size="sm" className="hidden sm:inline-flex">
                  All Articles <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                </Button>
              </Link>
            </Reveal>

            <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {latestPosts.map((post) => (
                <StaggerItem key={post.slug} className="h-full">
                  <Link href={`/blog/${post.slug}`} className="block h-full">
                    <SpotlightCard className="h-full flex flex-col p-5 sm:p-6">
                      <div className="flex items-center gap-3 text-xs font-mono text-text-muted mb-3">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {post.reading_minutes} min read
                        </span>
                      </div>

                      <h4 className="text-lg font-bold text-text group-hover:text-accent transition-colors line-clamp-2 mb-2">
                        {post.title}
                      </h4>

                      {post.excerpt && (
                        <p className="text-xs sm:text-sm text-text-muted leading-relaxed line-clamp-3 mb-4 flex-1">
                          {post.excerpt}
                        </p>
                      )}

                      <div className="flex items-center gap-1 text-xs font-semibold text-accent mt-auto pt-2">
                        Read Article <ChevronRight className="w-3.5 h-3.5" />
                      </div>
                    </SpotlightCard>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerContainer>

            <div className="mt-8 text-center sm:hidden">
              <Link href="/blog">
                <Button variant="secondary" size="md" className="w-full">
                  All Articles <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 9. CONTACT SECTION                                                        */}
      {/* ========================================================================= */}
      {sections.contact !== false && (
        <section id="contact" className="scroll-mt-24">
          <div className="mx-auto max-w-container px-4 sm:px-6">
            <Reveal>
              <SectionHeading
                badge="Get in Touch"
                title="Let's Build Something Exceptional"
                subtitle="Have an opportunity, architecture challenge, or collaboration in mind? Reach out."
              />
            </Reveal>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
              {/* Left Column: Direct channels */}
              <Reveal className="lg:col-span-5 rounded-card border border-border bg-surface p-5 sm:p-8 space-y-6 shadow-card">
                <div>
                  <h4 className="text-lg sm:text-xl font-bold text-text">Direct Contact</h4>
                  <p className="text-sm text-text-muted mt-1 leading-relaxed">
                    I am actively seeking high-impact roles and compelling engineering opportunities. Feel free to send a message or email directly.
                  </p>
                </div>

                <div className="space-y-4 pt-2">
                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <span className="text-xs font-mono text-text-muted uppercase">Email</span>
                      <a
                        href={`mailto:${profile?.public_email || "ashraf.abid0849@gmail.com"}`}
                        className="block text-sm font-semibold text-text hover:text-accent transition-colors break-all"
                      >
                        {profile?.public_email || "ashraf.abid0849@gmail.com"}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <span className="text-xs font-mono text-text-muted uppercase">Location</span>
                      <span className="block text-sm font-semibold text-text">
                        {profile?.location || "Dhaka, Bangladesh"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Social Profiles Row */}
                <div className="pt-2">
                  <span className="text-xs font-mono text-text-muted uppercase block mb-3">
                    Socials & Profiles
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {socialLinks.map((s, idx) => {
                      const icon = getSocialIcon(s.platform);
                      return (
                        <a
                          key={idx}
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-chip border border-border bg-bg-subtle hover:bg-surface hover:border-accent/40 text-xs font-mono text-text hover:text-accent shadow-sm transition-all"
                        >
                          {icon}
                          <span className="capitalize">{s.platform}</span>
                        </a>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-border">
                  <span className="text-xs font-mono text-text-muted uppercase block mb-3">
                    Availability
                  </span>
                  <div className="inline-flex items-start sm:items-center gap-2 px-3 py-1.5 rounded-chip border border-success/30 bg-success/10 text-success text-xs font-semibold leading-snug">
                    <span className="w-2 h-2 rounded-full bg-success animate-pulse shrink-0 mt-1 sm:mt-0" />
                    <span>{profile?.availability_note || "Open to full-time roles & high-impact contracts"}</span>
                  </div>
                </div>
              </Reveal>

              {/* Right Column: Contact Form */}
              <Reveal delay={0.1} className="lg:col-span-7 rounded-card border border-border bg-surface p-5 sm:p-8 shadow-card">
                <h4 className="text-lg sm:text-xl font-bold text-text mb-2">Send a Message</h4>
                <p className="text-sm text-text-muted mb-6">
                  Protected with honeypot validation and Turnstile bot protection.
                </p>
                <ContactForm />
              </Reveal>
            </div>
          </div>
        </section>
      )}
      </div>
    </>
  );
}
