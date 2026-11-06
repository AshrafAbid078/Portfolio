import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Metadata } from "next";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowLeft, Calendar, Clock, BookOpen } from "lucide-react";
import { serverFetch, ApiError } from "@/lib/api/server";
import { Chip } from "@/components/ui/chip";

interface BlogPostDetail {
  id: string;
  slug: string;
  title: string;
  excerpt?: string | null;
  body_md: string;
  reading_minutes: number;
  tags?: string | null;
  published_at?: string | null;
  cover_image_url?: string | null;
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const post = await serverFetch<BlogPostDetail>(`/public/blog/${slug}`, {
      tags: [`post:${slug}`],
      revalidate: 86400,
    });
    return {
      title: `${post.title} | Engineering Blog`,
      description: post.excerpt || `Read ${post.title}`,
    };
  } catch {
    return {
      title: "Engineering Blog | Portfolio",
    };
  }
}

export async function generateStaticParams() {
  try {
    const res = await serverFetch<any>("/public/blog");
    const posts = Array.isArray(res) ? res : (res?.items || []);
    return posts.map((p: any) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  let post: BlogPostDetail | null = null;

  try {
    post = await serverFetch<BlogPostDetail>(`/public/blog/${slug}`, {
      tags: [`post:${slug}`],
      revalidate: 86400,
      maxRetries: 2,
    });
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      notFound();
    }
    console.error(`Failed to fetch blog post for slug ${slug}:`, err);
    notFound();
  }

  if (!post) {
    notFound();
  }

  const tags: string[] = Array.isArray(post.tags)
    ? post.tags
    : typeof post.tags === "string"
    ? (post.tags as string).split(" ").filter(Boolean)
    : [];
  const formattedDate = post.published_at
    ? new Date(post.published_at).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt || post.title,
    datePublished: post.published_at || undefined,
    image: post.cover_image_url || undefined,
    author: {
      "@type": "Person",
      name: "Ashraf Abid",
    },
  };

  return (
    <article className="py-12 sm:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto max-w-3xl px-4 sm:px-6 space-y-10">
        {/* Navigation Back Link */}
        <div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-text-muted hover:text-accent transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            BACK TO ARTICLES
          </Link>
        </div>

        {/* Title & Metadata */}
        <header className="space-y-4 border-b border-border pb-8">
          <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-text-muted">
            {formattedDate && (
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-accent" />
                {formattedDate}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-accent" />
              {post.reading_minutes} min read
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-text leading-[1.1]">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="text-lg text-text-muted leading-relaxed font-normal">
              {post.excerpt}
            </p>
          )}

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-2">
              {tags.map((t) => (
                <Chip key={t}>{t}</Chip>
              ))}
            </div>
          )}
        </header>

        {/* Markdown Body */}
        <div className="rounded-card border border-border bg-surface p-6 sm:p-10 shadow-card">
          <div className="prose dark:prose-invert max-w-none text-text-muted leading-relaxed space-y-5">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {post.body_md}
            </ReactMarkdown>
          </div>
        </div>
      </div>
    </article>
  );
}
