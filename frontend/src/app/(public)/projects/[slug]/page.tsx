import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Metadata } from "next";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Code2,
  Calendar,
  Layers,
  Sparkles,
  CheckCircle,
} from "lucide-react";
import { serverFetch, ApiError } from "@/lib/api/server";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Chip } from "@/components/ui/chip";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { DemoFrame } from "@/components/demos/demo-frame";

interface ProjectDetailData {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category?: string;
  status: string;
  tech_stack: string[];
  cover_image_url?: string | null;
  live_url?: string | null;
  repo_url?: string | null;
  featured: boolean;
  body_md?: string | null;
  highlights?: string[];
  metrics?: { label: string; value: string }[];
  gallery?: string[];
  prev_slug?: string | null;
  next_slug?: string | null;
  linked_demo?: any | null;
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const project = await serverFetch<ProjectDetailData>(`/public/projects/${slug}`, {
      tags: [`project:${slug}`],
      revalidate: 86400,
    });
    return {
      title: `${project.title} | Case Study`,
      description: project.summary,
    };
  } catch {
    return {
      title: "Project Case Study | Portfolio",
    };
  }
}

export async function generateStaticParams() {
  try {
    const res = await serverFetch<any>("/public/projects");
    const projects = Array.isArray(res) ? res : (res?.items || []);
    return projects.map((p: any) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  let project: ProjectDetailData | null = null;

  try {
    project = await serverFetch<ProjectDetailData>(`/public/projects/${slug}`, {
      tags: [`project:${slug}`],
      revalidate: 86400,
      maxRetries: 2,
    });
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      notFound();
    }
    console.error(`Failed to fetch project detail for slug ${slug}:`, err);
    notFound();
  }

  if (!project) {
    notFound();
  }

  const chips: string[] = Array.isArray(project.tech_stack)
    ? project.tech_stack
    : typeof project.tech_stack === "string"
    ? (project.tech_stack as string).split(" ").filter(Boolean)
    : [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: project.title,
    description: project.summary,
    applicationCategory: project.category || "DeveloperApplication",
    operatingSystem: "Web",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    author: {
      "@type": "Person",
      name: "Ashraf Abid",
    },
  };

  return (
    <article className="py-8 sm:py-16 lg:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto max-w-container px-4 sm:px-6 space-y-8 sm:space-y-12">
        {/* Navigation Back Link */}
        <div>
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-text-muted hover:text-accent transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            BACK TO ALL PROJECTS
          </Link>
        </div>

        {/* Header Block */}
        <div className="space-y-4 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            {project.category && (
              <Badge variant="neutral">
                {project.category.toUpperCase()}
              </Badge>
            )}
            {project.status === "live" ? (
              <Badge variant="live" dot>Live Production</Badge>
            ) : (
              <Badge variant="neutral">Archived / Research</Badge>
            )}
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-text leading-[1.12] break-words">
            {project.title}
          </h1>

          <p className="text-base sm:text-lg lg:text-xl text-text-muted leading-relaxed font-normal">
            {project.summary}
          </p>

          {/* Action links */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-3">
            {project.live_url && (
              <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto">
                <Button variant="primary" size="md" className="w-full sm:w-auto">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Live Application
                </Button>
              </a>
            )}

            {project.repo_url && (
              <a href={project.repo_url} target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto">
                <Button variant="secondary" size="md" className="w-full sm:w-auto">
                  <Code2 className="w-4 h-4 mr-2" />
                  Source Code
                </Button>
              </a>
            )}
          </div>
        </div>

        {/* Metrics Grid (Highlights & Quantifiable Performance) */}
        {project.metrics && project.metrics.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {project.metrics.map((metric, idx) => (
              <SpotlightCard key={idx} className="p-4 sm:p-5 text-center">
                <span className="block font-mono text-xl sm:text-3xl font-extrabold text-accent break-words">
                  {metric.value}
                </span>
                <span className="block text-[11px] sm:text-xs font-mono uppercase tracking-wider text-text-muted mt-1 break-words">
                  {metric.label}
                </span>
              </SpotlightCard>
            ))}
          </div>
        )}

        {/* Cover Preview Image */}
        {project.cover_image_url ? (
          <div className="aspect-[16/9] rounded-card border border-border overflow-hidden bg-surface shadow-card">
            <img
              src={project.cover_image_url}
              alt={project.title}
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="aspect-[16/9] rounded-card border border-border overflow-hidden bg-bg-subtle flex flex-col items-center justify-center text-text-muted font-mono text-sm p-6 text-center">
            <div className="w-12 h-12 rounded-chip bg-accent/10 border border-accent/20 flex items-center justify-center text-accent mb-3">
              {"</>"}
            </div>
            <span>[Architecture Diagram & System Topology]</span>
          </div>
        )}

        {/* Tech Stack Chips Strip */}
        {chips.length > 0 && (
          <div className="p-6 rounded-card border border-border bg-surface flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-text-muted">
              <Layers className="w-4 h-4 text-accent" />
              Technologies & Infrastructure
            </div>
            <div className="flex flex-wrap gap-2">
              {chips.map((tech) => (
                <Chip key={tech}>{tech}</Chip>
              ))}
            </div>
          </div>
        )}

        {/* Main Case Study Content & Highlights */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Markdown Case Study */}
          <div className="lg:col-span-8 rounded-card border border-border bg-surface p-5 sm:p-8 lg:p-10 space-y-6 shadow-card min-w-0">
            <h2 className="text-base sm:text-xl lg:text-2xl font-bold text-text border-b border-border pb-4 font-mono break-words">
              {"// ARCHITECTURAL OVERVIEW & IMPLEMENTATION"}
            </h2>

            {project.body_md ? (
              <div className="prose dark:prose-invert prose-sm sm:prose-base max-w-none text-text-muted leading-relaxed space-y-4 overflow-x-hidden break-words [&_pre]:overflow-x-auto [&_pre]:max-w-full [&_table]:block [&_table]:overflow-x-auto [&_code]:break-words">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {project.body_md}
                </ReactMarkdown>
              </div>
            ) : (
              <p className="text-text-muted text-sm leading-relaxed">
                Detailed architecture specifications and engineering case studies are being drafted. Explore the repository source code above for full technical implementation details.
              </p>
            )}
          </div>

          {/* Right Column: Highlights & Linked Demo */}
          <div className="lg:col-span-4 space-y-6">
            {project.highlights && project.highlights.length > 0 && (
              <SpotlightCard className="p-6">
                <h3 className="font-mono text-xs uppercase tracking-wider font-bold text-text mb-4 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-accent" />
                  Key Highlights
                </h3>
                <ul className="space-y-3">
                  {project.highlights.map((highlight, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs text-text-muted leading-relaxed">
                      <CheckCircle className="w-4 h-4 text-success shrink-0 mt-0.5" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </SpotlightCard>
            )}

            {/* Linked Live Demo */}
            {project.linked_demo && (
              <div className="space-y-3">
                <h3 className="font-mono text-xs uppercase tracking-wider font-bold text-text-muted">
                  {"// INTERACTIVE DEMO PREVIEW"}
                </h3>
                <DemoFrame
                  title={project.linked_demo.title}
                  embedUrl={project.linked_demo.embed_url || ""}
                  externalUrl={project.linked_demo.external_url}
                  sourceUrl={project.linked_demo.source_url}
                  provider={project.linked_demo.provider}
                />
              </div>
            )}
          </div>
        </div>

        {/* Prev / Next Project Footer Navigation */}
        <div className="pt-8 border-t border-border flex flex-wrap items-center justify-between gap-4">
          {project.prev_slug ? (
            <Link
              href={`/projects/${project.prev_slug}`}
              className="inline-flex items-center gap-2 text-xs font-mono text-text-muted hover:text-accent transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              PREVIOUS PROJECT
            </Link>
          ) : (
            <span />
          )}

          {project.next_slug ? (
            <Link
              href={`/projects/${project.next_slug}`}
              className="inline-flex items-center gap-2 text-xs font-mono text-text-muted hover:text-accent transition-colors"
            >
              NEXT PROJECT
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <span />
          )}
        </div>
      </div>
    </article>
  );
}
