import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Metadata } from "next";
import { Clock, Calendar, ChevronRight, BookOpen } from "lucide-react";
import { serverFetch, ApiError } from "@/lib/api/server";
import { components } from "@/lib/api/types.gen";
import { SectionHeading } from "@/components/ui/section-heading";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Chip } from "@/components/ui/chip";
import { Reveal, StaggerContainer, StaggerItem } from "@/components/motion/primitives";

type BlogPostCard = components["schemas"]["BlogPostCard"];

export const metadata: Metadata = {
  title: "Engineering Blog | Developer Portfolio",
  description: "Technical articles on distributed systems, AI/ML engineering, API design, and modern frontend architecture.",
};

export default async function BlogPage() {
  let posts: BlogPostCard[] = [];

  try {
    const res = await serverFetch<any>("/public/blog", {
      tags: ["blog"],
      revalidate: 86400,
      maxRetries: 2,
    });
    posts = Array.isArray(res) ? res : (res?.items || []);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      notFound();
    }
    console.warn("Could not fetch /public/blog:", err);
  }

  if (posts.length === 0) {
    notFound();
  }

  return (
    <div className="py-8 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-container px-4 sm:px-6 space-y-8 sm:space-y-12">
        <Reveal>
          <SectionHeading
            badge="Writing & Insights"
            title="Engineering Articles"
            subtitle="Thoughts, architectural case studies, and engineering tutorials on full-stack and machine learning."
          />
        </Reveal>

        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => {
            const tags: string[] = Array.isArray(post.tags)
              ? post.tags
              : typeof post.tags === "string"
              ? (post.tags as string).split(" ").filter(Boolean)
              : [];
            const formattedDate = post.published_at
              ? new Date(post.published_at).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : null;

            return (
              <StaggerItem key={post.slug} className="h-full">
                <Link href={`/blog/${post.slug}`} className="block h-full">
                  <SpotlightCard className="h-full flex flex-col p-5 sm:p-6">
                    {/* Meta */}
                    <div className="flex items-center justify-between text-xs font-mono text-text-muted mb-3">
                      {formattedDate && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formattedDate}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {post.reading_minutes} min read
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-text group-hover:text-accent transition-colors line-clamp-2 mb-3">
                      {post.title}
                    </h3>

                    {post.excerpt && (
                      <p className="text-sm text-text-muted leading-relaxed line-clamp-3 mb-4 flex-1">
                        {post.excerpt}
                      </p>
                    )}

                    {tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 my-3">
                        {tags.map((t) => (
                          <Chip key={t}>{t}</Chip>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center gap-1 text-xs font-semibold text-accent mt-auto pt-2">
                      Read Article <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </SpotlightCard>
                </Link>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </div>
    </div>
  );
}
