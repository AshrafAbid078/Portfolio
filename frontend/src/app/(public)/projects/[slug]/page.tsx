import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Code2,
  ExternalLink,
  Maximize2,
  Play,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Badge } from "@/components/ui/badge";
import { Chip } from "@/components/ui/chip";
import { DemoFrame } from "@/components/demos/demo-frame";
import { ApiError, serverFetch } from "@/lib/api/server";
import type { components } from "@/lib/api/types.gen";

type Project = components["schemas"]["ProjectOut"];
type ProjectDetail = Project & {
  prev_slug?: string | null;
  next_slug?: string | null;
  linked_demo?: components["schemas"]["MLDemoOut"] | null;
};

interface PageProps {
  params: Promise<{ slug: string }>;
}

const categoryLabels: Record<Project["category"], string> = {
  web: "Web App",
  fullstack: "Full-Stack",
  ml: "Machine Learning",
  dl: "Deep Learning",
  other: "Other",
};

const statusLabels: Record<Project["status"], string> = {
  live: "Live",
  in_progress: "In Progress",
  archived: "Archived",
};

const actionLink =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-chip border px-4 text-sm font-semibold transition-colors";
const primaryAction =
  actionLink +
  " border-transparent bg-[color-mix(in_srgb,var(--accent),var(--text)_18%)] text-accent-fg hover:bg-[color-mix(in_srgb,var(--accent),var(--text)_27%)] dark:bg-accent dark:hover:bg-[color-mix(in_srgb,var(--accent),var(--bg)_12%)]";
const secondaryAction =
  actionLink +
  " border-border bg-surface text-text hover:bg-bg-subtle hover:border-text-muted";
const heading = "text-2xl font-bold tracking-tight text-text sm:text-3xl";
const dateFormat = new Intl.DateTimeFormat("en", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function getProject(slug: string) {
  return serverFetch<ProjectDetail>(`/public/projects/${slug}`, {
    tags: [`project:${slug}`],
    revalidate: 86400,
    maxRetries: 2,
  });
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const project = await getProject(slug);
    return {
      title: `${project.title} | Case Study`,
      description: project.summary,
    };
  } catch {
    return { title: "Project Case Study | Portfolio" };
  }
}

export async function generateStaticParams() {
  try {
    const projects =
      await serverFetch<
        components["schemas"]["PaginatedResponse_ProjectCard_"]
      >("/public/projects");
    return projects.items.map(({ slug }) => ({ slug }));
  } catch {
    return [];
  }
}

function ProjectScreenshot({
  src,
  alt,
  cover = false,
}: {
  src: string;
  alt: string;
  cover?: boolean;
}) {
  return (
    <a
      href={src}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`View full-size image: ${alt}`}
      className="group relative block aspect-[16/10] overflow-hidden rounded-card border border-border bg-bg-subtle"
    >
      {/* The project API supplies the image URL, including dashboard uploads. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        width={1280}
        height={800}
        loading={cover ? "eager" : "lazy"}
        fetchPriority={cover ? "high" : undefined}
        decoding="async"
        className="h-full w-full object-contain"
      />
      <span className="absolute bottom-2 right-2 rounded-chip border border-border bg-surface p-2 text-text transition-colors group-hover:bg-bg-subtle sm:bottom-3 sm:right-3">
        <Maximize2 className="size-4" aria-hidden="true" />
      </span>
    </a>
  );
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  let project: ProjectDetail;
  try {
    project = await getProject(slug);
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 404)) {
      console.error("Failed to fetch project detail:", error);
    }
    notFound();
  }

  const {
    title,
    summary,
    status,
    category,
    role,
    started_on: started,
    ended_on: ended,
    live_url: liveUrl,
    repo_url: repoUrl,
    cover_image_url: coverUrl,
    gallery = [],
    tech_stack: techStack = [],
    highlights = [],
    metrics = [],
    linked_demo: demo,
    prev_slug: previous,
    next_slug: next,
  } = project;
  const description = project.description_md?.trim();
  const demoEmbed = demo?.embed_url;
  const demoLink = demoEmbed ? "#project-demo" : demo?.external_url;
  const sourceLabel =
    repoUrl && /^https?:\/\/(?:www\.)?github\.com\//i.test(repoUrl)
      ? "GitHub"
      : "Source Code";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: title,
    description: summary,
    applicationCategory: categoryLabels[category],
    ...(liveUrl && { url: liveUrl }),
    ...(coverUrl && { image: coverUrl }),
  };

  return (
    <article className="mx-auto max-w-container px-4 pb-12 pt-7 sm:px-6 sm:pb-20 sm:pt-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Link
        href="/projects"
        className="inline-flex min-h-10 items-center gap-2 rounded-chip text-sm font-medium text-text-muted transition-colors hover:text-text"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        All Projects
      </Link>

      <header
        className={`mt-5 grid items-center gap-7 print:block sm:mt-7 sm:gap-10 ${
          coverUrl ? "md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]" : ""
        }`}
      >
        <div className="min-w-0 max-w-prose">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="neutral">{categoryLabels[category]}</Badge>
            <Badge variant={status} dot className="text-text">
              {statusLabels[status]}
            </Badge>
          </div>
          <h1 className="mt-3 break-words text-balance text-4xl font-bold leading-[1.05] tracking-tight text-text sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          <p className="mt-4 break-words text-pretty text-base leading-relaxed text-text-muted sm:text-lg">
            {summary}
          </p>

          {(role || started || ended) && (
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 break-words text-sm text-text-muted">
              {role && <span className="min-w-0">{role}</span>}
              {(started || ended) && (
                <span>
                  {started && (
                    <time dateTime={started}>
                      {dateFormat.format(new Date(started))}
                    </time>
                  )}
                  {started && ended && " – "}
                  {ended && (
                    <time dateTime={ended}>
                      {dateFormat.format(new Date(ended))}
                    </time>
                  )}
                </span>
              )}
            </div>
          )}

          {(liveUrl || repoUrl || demoLink) && (
            <div className="mt-5 flex flex-wrap gap-2 sm:gap-3">
              {liveUrl && (
                <a
                  href={liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={primaryAction}
                >
                  <ExternalLink className="size-4" aria-hidden="true" />
                  Live Demo
                </a>
              )}
              {repoUrl && (
                <a
                  href={repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={secondaryAction}
                >
                  <Code2 className="size-4" aria-hidden="true" />
                  {sourceLabel}
                </a>
              )}
              {demoLink && demoLink !== liveUrl && (
                <a
                  href={demoLink}
                  target={demoEmbed ? undefined : "_blank"}
                  rel={demoEmbed ? undefined : "noopener noreferrer"}
                  className={secondaryAction}
                >
                  <Play className="size-4" aria-hidden="true" />
                  Interactive Demo
                </a>
              )}
            </div>
          )}

          {techStack.length > 0 && (
            <ul aria-label="Tech stack" className="mt-5 flex flex-wrap gap-2">
              {techStack.map((tech, index) => (
                <li key={index} className="min-w-0 max-w-full break-words">
                  <Chip className="max-w-full [overflow-wrap:anywhere]">
                    {tech}
                  </Chip>
                </li>
              ))}
            </ul>
          )}
        </div>

        {coverUrl && (
          <ProjectScreenshot src={coverUrl} alt={`${title} screenshot`} cover />
        )}
      </header>

      {(description || highlights.length > 0) && (
        <div
          className={`mt-7 grid items-start gap-7 border-t border-border pt-6 sm:mt-12 sm:gap-10 sm:pt-10 ${
            description && highlights.length > 0
              ? "lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"
              : ""
          }`}
        >
          {description && (
            <section
              aria-labelledby="project-overview"
              className="min-w-0 max-w-prose"
            >
              <h2 id="project-overview" className={heading}>
                Overview
              </h2>
              <div className="markdown-copy mt-4 break-words text-base text-text-muted">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  skipHtml
                  components={{
                    h1: "h3",
                    h2: "h3",
                    table: ({ children }) => (
                      <div className="overflow-x-auto">
                        <table>{children}</table>
                      </div>
                    ),
                  }}
                >
                  {description}
                </ReactMarkdown>
              </div>
            </section>
          )}
          {highlights.length > 0 && (
            <section
              aria-labelledby="project-features"
              className="max-w-prose rounded-card border border-border bg-surface p-5 sm:p-6"
            >
              <h2
                id="project-features"
                className="text-xl font-semibold tracking-tight text-text"
              >
                Key Features
              </h2>
              <ul className="mt-4 space-y-3">
                {highlights.map((highlight, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 text-sm leading-relaxed text-text-muted sm:text-base"
                  >
                    <Check
                      className="mt-0.5 size-5 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <span className="min-w-0 break-words">{highlight}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {metrics.length > 0 && (
        <section aria-labelledby="project-metrics" className="mt-10 sm:mt-14">
          <h2 id="project-metrics" className={heading}>
            Results
          </h2>
          <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {metrics.map((metric, index) => (
              <div
                key={index}
                className="min-w-0 rounded-card border border-border bg-surface p-4"
              >
                <dt className="break-words text-sm font-medium text-text-muted">
                  {metric.label}
                </dt>
                <dd className="mt-1 break-words text-xl font-bold tabular-nums text-text">
                  {metric.value}
                </dd>
                {metric.note && (
                  <dd className="mt-2 break-words text-sm text-text-muted">
                    {metric.note}
                  </dd>
                )}
              </div>
            ))}
          </dl>
        </section>
      )}

      {gallery.length > 0 && (
        <section
          aria-labelledby="project-screenshots"
          className="mt-10 sm:mt-14"
        >
          <h2 id="project-screenshots" className={heading}>
            Screenshots
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {gallery.map((image, index) => (
              <ProjectScreenshot
                key={index}
                src={image.url}
                alt={image.alt || `${title} screenshot ${index + 1}`}
              />
            ))}
          </div>
        </section>
      )}

      {demo && demoEmbed && (
        <section
          id="project-demo"
          aria-labelledby="project-demo-title"
          className="mt-10 max-w-prose scroll-mt-24 sm:mt-14"
        >
          <h2 id="project-demo-title" className={heading}>
            Interactive Demo
          </h2>
          <div className="mt-4">
            <DemoFrame
              title={demo.title}
              embedUrl={demoEmbed}
              externalUrl={demo.external_url}
              sourceUrl={demo.source_url}
              thumbnailUrl={demo.thumbnail_url}
              provider={demo.provider}
            />
          </div>
        </section>
      )}

      {(previous || next) && (
        <nav
          aria-label="More projects"
          className="mt-10 flex flex-wrap justify-between gap-3 border-t border-border pt-4 sm:mt-14"
        >
          {previous && (
            <Link
              href={`/projects/${previous}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-chip text-sm font-medium text-text-muted hover:text-text"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Previous Project
            </Link>
          )}
          {next && (
            <Link
              href={`/projects/${next}`}
              className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-chip text-sm font-medium text-text-muted hover:text-text"
            >
              Next Project
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          )}
        </nav>
      )}
    </article>
  );
}
