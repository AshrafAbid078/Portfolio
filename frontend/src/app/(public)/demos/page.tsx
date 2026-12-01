import React from "react";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { serverFetch, ApiError } from "@/lib/api/server";
import { components } from "@/lib/api/types.gen";
import { SectionHeading } from "@/components/ui/section-heading";
import { DemoFrame } from "@/components/demos/demo-frame";
import { Chip } from "@/components/ui/chip";
import { Reveal, StaggerContainer, StaggerItem } from "@/components/motion/primitives";

type MLDemoOut = components["schemas"]["MLDemoOut"];

export const metadata: Metadata = {
  title: "Interactive ML Demos | Developer Portfolio",
  description: "Live sandboxed machine learning models, transformer demos, and computer vision experiments.",
};

export default async function DemosPage() {
  let demos: MLDemoOut[] = [];

  try {
    const res = await serverFetch<any>("/public/demos", {
      tags: ["demos"],
      revalidate: 86400,
      maxRetries: 2,
    });
    demos = Array.isArray(res) ? res : (res?.items || []);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      notFound();
    }
    console.warn("Could not fetch /public/demos:", err);
  }

  if (demos.length === 0) {
    notFound();
  }

  return (
    <div className="py-8 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-container px-4 sm:px-6 space-y-8 sm:space-y-12">
        <Reveal>
          <SectionHeading
            badge="Live Sandboxes"
            title="Interactive ML Demos"
            subtitle="Explore machine learning models running in production environments. Click to launch sandboxed containers."
          />
        </Reveal>

        <StaggerContainer className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {demos.map((demo) => {
            const tags: string[] = Array.isArray(demo.tags)
              ? demo.tags
              : typeof demo.tags === "string"
              ? (demo.tags as string).split(" ").filter(Boolean)
              : [];
            return (
              <StaggerItem key={demo.id} className="space-y-4">
                <DemoFrame
                  title={demo.title}
                  embedUrl={demo.embed_url || ""}
                  externalUrl={demo.external_url}
                  sourceUrl={demo.source_url}
                  thumbnailUrl={demo.thumbnail_url}
                  provider={demo.provider}
                />

                <div className="space-y-2 px-1">
                  <h3 className="text-xl font-bold text-text">{demo.title}</h3>
                  {demo.description && (
                    <p className="text-sm text-text-muted leading-relaxed">
                      {demo.description}
                    </p>
                  )}
                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {tags.map((tag) => (
                        <Chip key={tag}>{tag}</Chip>
                      ))}
                    </div>
                  )}
                </div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </div>
    </div>
  );
}
