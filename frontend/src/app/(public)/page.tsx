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
          { id: "1", platform: "github", url: "https://github.com/AshrafAbid078", sort_order: 1 },
          { id: "2", platform: "linkedin", url: "https://linkedin.com", sort_order: 2 },
          { id: "3", platform: "facebook", url: "https://facebook.com", sort_order: 3 },
          { id: "4", platform: "twitter", url: "https://x.com", sort_order: 4 },
        ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        name: profile?.full_name || "Ashraf Abid",
        jobTitle: profile?.headline || "Full-Stack & Machine Learning Engineer",
        description: profile?.short_bio || profile?.tagline || "",
        url: "https://ashrafabid.dev",
        sameAs: socialLinks.map((s) => s.url),
      },
      {
        "@type": "WebSite",
        name: profile?.full_name ? `${profile.full_name} Portfolio` : "Ashraf Abid Portfolio",
        url: "https://ashrafabid.dev",
        description: profile?.tagline || "Full-Stack and Machine Learning developer portfolio.",
      },
    ],
  };

  return (
    <div className="space-y-24 sm:space-y-32 pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* ========================================================================= */}
      {/* 1. HERO SECTION                                                           */}
      {/* ========================================================================= */}
      <section className="relative pt-12 sm:pt-20 lg:pt-28 overflow-hidden">
        {/* Subtle architectural dot grid pattern */}
        <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.07] bg-[radial-gradient(var(--accent)_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

        <div className="mx-auto max-w-container px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left column: Bio & CTAs */}
            <div className="lg:col-span-8 space-y-6">
              {/* Availability badge */}
              <div className="inline-flex items-center gap-2">
                <Badge variant="live" dot>
                  {availabilityLabel}
                </Badge>
              </div>

              {/* Main Headline */}
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-text leading-[1.08]">
                {headline}
              </h1>

              {/* Tagline / Bio */}
              <p className="text-lg sm:text-xl text-text-muted leading-relaxed font-normal max-w-2xl">
                {shortBio}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                {sections.projects !== false && (
                  <Link href="#projects">
                    <Button variant="primary" size="lg">
                      View Featured Work <ArrowRight className="w-4 h-4 ml-1.5" />
                    </Button>
                  </Link>
                )}

                <Link href="/resume" target="_blank">
                  <Button variant="secondary" size="lg">
                    <Download className="w-4 h-4 mr-2" />
                    Download Resume
                  </Button>
                </Link>

                {sections.contact !== false && (
                  <Link href="#contact">
                    <Button variant="ghost" size="lg">
                      Get in Touch
                    </Button>
                  </Link>
                )}
              </div>

              {/* Social Links Row */}
              <div className="flex items-center gap-2.5 pt-1 text-text-muted">
                <span className="text-xs font-mono uppercase tracking-wider text-text-muted mr-1">
                  Connect:
                </span>
                {socialLinks.map((s, idx) => {
                  const icon = getSocialIcon(s.platform);
                  return (
                    <a
                      key={idx}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.platform}
                      title={s.platform}
                      className="p-2 rounded-chip bg-surface border border-border text-text-muted hover:text-accent hover:border-accent/40 hover:shadow-soft transition-all"
                    >
                      {icon}
                    </a>
                  );
                })}
              </div>

              {/* Stack Strip */}
              <div className="pt-6 border-t border-border flex flex-wrap items-center gap-2 sm:gap-3 text-xs font-mono text-text-muted">
                <span className="font-semibold uppercase tracking-wider text-text">Core Stack:</span>
                <span className="bg-surface px-2.5 py-1 rounded-chip border border-border">Python</span>
                <span className="bg-surface px-2.5 py-1 rounded-chip border border-border">FastAPI</span>
                <span className="bg-surface px-2.5 py-1 rounded-chip border border-border">PyTorch</span>
                <span className="bg-surface px-2.5 py-1 rounded-chip border border-border">TypeScript</span>
                <span className="bg-surface px-2.5 py-1 rounded-chip border border-border">Next.js 15</span>
                <span className="bg-surface px-2.5 py-1 rounded-chip border border-border">PostgreSQL</span>
                <span className="bg-surface px-2.5 py-1 rounded-chip border border-border">Docker</span>
              </div>
            </div>

            {/* Right column: Owner Portrait Frame */}
            <div className="lg:col-span-4 flex justify-center lg:justify-end">
              <div className="relative group w-56 h-56 sm:w-64 sm:h-64 md:w-72 md:h-72 rounded-2xl p-1 bg-gradient-to-b from-accent/50 via-accent/15 to-transparent shadow-card">
                <div className="w-full h-full rounded-[14px] bg-surface border border-border flex flex-col items-center justify-center text-center p-6 relative overflow-hidden backdrop-blur-sm">
                  {/* Subtle inner accent glow */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-accent/10 to-transparent pointer-events-none" />

                  {profile?.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={fullName}
                      className="w-full h-full object-cover rounded-xl"
                    />
                  ) : (
                    <>
                      {/* Avatar Initials Placeholder */}
                      <div className="w-24 h-24 rounded-full bg-accent/10 border-2 border-accent/30 flex items-center justify-center text-accent mb-4 group-hover:scale-105 transition-transform duration-300 shadow-soft">
                        <span className="font-mono text-3xl font-extrabold tracking-tight">
                          {fullName
                            .split(" ")
                            .map((n) => n[0])
                            .slice(0, 2)
                            .join("")}
                        </span>
                      </div>

                      <h2 className="font-mono text-sm font-bold text-text uppercase tracking-wide">
                        {fullName}
                      </h2>
                      <p className="text-xs text-text-muted mt-1 leading-tight max-w-[180px]">
                        {profile?.location || "Dhaka, Bangladesh"}
                      </p>
                    </>
                  )}

                  {/* Active status pill */}
                  <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-bg/85 backdrop-blur px-2.5 py-1 rounded-full border border-border text-[11px] font-mono text-success shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                    Live
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. ABOUT & QUICK FACTS SECTION                                            */}
      {/* ========================================================================= */}
      <section id="about" className="scroll-mt-24">
        <div className="mx-auto max-w-container px-4 sm:px-6">
          <SectionHeading
            badge="About Me"
            title="Engineering Background & Focus"
            subtitle="Bridging the gap between robust systems engineering and cutting-edge machine learning."
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 2/3: About Prose */}
            <div className="lg:col-span-8 rounded-card border border-border bg-surface p-6 sm:p-8 space-y-5 shadow-card">
              <h3 className="text-xl font-bold text-text">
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

              <div className="pt-4 border-t border-border flex flex-wrap items-center gap-6 text-sm text-text-muted">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-accent" />
                  <span>{profile?.location || "Dhaka, Bangladesh"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-accent" />
                  <span>{profile?.public_email || "ashraf.abid0849@gmail.com"}</span>
                </div>
              </div>
            </div>

            {/* Right 1/3: Quick Facts Card */}
            <div className="lg:col-span-4">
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
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. FEATURED PROJECTS SECTION                                              */}
      {/* ========================================================================= */}
      {sections.projects !== false && featuredProjects.length > 0 && (
        <section id="projects" className="scroll-mt-24">
          <div className="mx-auto max-w-container px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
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
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProjects.map((proj) => (
                <ProjectCard key={proj.slug} project={proj} />
              ))}
            </div>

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
            <SectionHeading
              badge="Capabilities"
              title="Technical Arsenal"
              subtitle="Modern toolchains, languages, and frameworks leveraged across production systems."
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {skillGroups.map((group) => (
                <SpotlightCard key={group.id} className="p-6">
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
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 5. EXPERIENCE & EDUCATION SECTION                                         */}
      {/* ========================================================================= */}
      {sections.experience !== false && activeExperiences.length > 0 && (
        <section id="experience" className="scroll-mt-24">
          <div className="mx-auto max-w-container px-4 sm:px-6">
            <SectionHeading
              badge="Career & Academic History"
              title="Experience & Education"
              subtitle="Professional engineering roles, degrees, and academic milestones."
            />

            <div className="relative border-l border-border ml-4 sm:ml-6 pl-6 sm:pl-8 space-y-8">
              {activeExperiences.map((exp) => {
                const isEdu = exp.kind === "education";
                const bullets = exp.bullets || [];
                const techList = exp.tech || [];

                return (
                  <div key={exp.id} className="relative group">
                    {/* Timeline dot */}
                    <span className="absolute -left-[31px] sm:-left-[39px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-accent bg-bg group-hover:scale-125 transition-transform shadow-soft" />

                    <SpotlightCard className="p-6 sm:p-7">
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

                      <h4 className="text-xl font-bold text-text mb-1">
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
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 6. ML DEMOS (CONDITIONAL)                                                 */}
      {/* ========================================================================= */}
      {sections.demos && demos.length > 0 && (
        <section id="demos" className="scroll-mt-24">
          <div className="mx-auto max-w-container px-4 sm:px-6">
            <SectionHeading
              badge="Live Experiments"
              title="Interactive ML Demos"
              subtitle="Explore machine learning models running live in sandboxed environments."
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {demos.map((demo) => (
                <div key={demo.id} className="space-y-3">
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
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 7. TESTIMONIALS (CONDITIONAL)                                             */}
      {/* ========================================================================= */}
      {sections.testimonials && testimonials.length > 0 && (
        <section id="testimonials" className="scroll-mt-24">
          <div className="mx-auto max-w-container px-4 sm:px-6">
            <SectionHeading
              badge="Endorsements"
              title="Recommendations & Feedback"
              subtitle="What engineering colleagues and leaders have to say."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {testimonials.map((test) => (
                <SpotlightCard key={test.id} className="p-6 flex flex-col justify-between">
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
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 8. LATEST BLOG POSTS (CONDITIONAL)                                        */}
      {/* ========================================================================= */}
      {sections.blog && latestPosts.length > 0 && (
        <section id="blog" className="scroll-mt-24">
          <div className="mx-auto max-w-container px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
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
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {latestPosts.map((post) => (
                <Link key={post.slug} href={`/blog/${post.slug}`}>
                  <SpotlightCard className="h-full flex flex-col p-6">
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
              ))}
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
            <SectionHeading
              badge="Get in Touch"
              title="Let's Build Something Exceptional"
              subtitle="Have an opportunity, architecture challenge, or collaboration in mind? Reach out."
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Direct channels */}
              <div className="lg:col-span-5 rounded-card border border-border bg-surface p-6 sm:p-8 space-y-6 shadow-card">
                <div>
                  <h4 className="text-xl font-bold text-text">Direct Contact</h4>
                  <p className="text-sm text-text-muted mt-1 leading-relaxed">
                    I am actively seeking high-impact roles and compelling engineering opportunities. Feel free to send a message or email directly.
                  </p>
                </div>

                <div className="space-y-4 pt-2">
                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                    <div>
                      <span className="text-xs font-mono text-text-muted uppercase">Email</span>
                      <a
                        href={`mailto:${profile?.public_email || "ashraf.abid0849@gmail.com"}`}
                        className="block text-sm font-semibold text-text hover:text-accent transition-colors"
                      >
                        {profile?.public_email || "ashraf.abid0849@gmail.com"}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                    <div>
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
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-chip border border-success/30 bg-success/10 text-success text-xs font-semibold">
                    <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                    {profile?.availability_note || "Open to full-time roles & high-impact contracts"}
                  </div>
                </div>
              </div>

              {/* Right Column: Contact Form */}
              <div className="lg:col-span-7 rounded-card border border-border bg-surface p-6 sm:p-8 shadow-card">
                <h4 className="text-xl font-bold text-text mb-2">Send a Message</h4>
                <p className="text-sm text-text-muted mb-6">
                  Protected with honeypot validation and Turnstile bot protection.
                </p>
                <ContactForm />
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
