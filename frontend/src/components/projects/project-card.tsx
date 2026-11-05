"use client";

import React from "react";
import Link from "next/link";
import { ExternalLink, Code2, ArrowRight } from "lucide-react";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Badge } from "@/components/ui/badge";
import { Chip } from "@/components/ui/chip";
import { components } from "@/lib/api/types.gen";

type ProjectCardData = components["schemas"]["ProjectCard"];

export interface ProjectCardProps {
  project: ProjectCardData;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const chips: string[] = Array.isArray(project.tech_stack)
    ? project.tech_stack
    : typeof project.tech_stack === "string"
    ? (project.tech_stack as string).split(" ").filter(Boolean)
    : [];
  const visibleChips = chips.slice(0, 5);
  const remainingCount = chips.length - 5;

  return (
    <SpotlightCard className="flex flex-col h-full">
      {/* 16:10 Cover Container */}
      <Link
        href={`/projects/${project.slug}`}
        className="block aspect-[16/10] bg-bg-subtle rounded-chip mb-5 border border-border relative overflow-hidden group-hover:scale-[1.01] transition-transform duration-300"
      >
        {project.cover_image_url ? (
          <img
            src={project.cover_image_url}
            alt={project.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center font-mono text-xs text-text-muted p-4 text-center">
            <div className="w-10 h-10 rounded-chip bg-accent/10 border border-accent/20 flex items-center justify-center text-accent mb-2">
              {"</>"}
            </div>
            <span>[16:10 Architecture Preview]</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-tr from-accent/5 to-transparent pointer-events-none" />
      </Link>

      {/* Meta Row */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          {project.category && (
            <Badge variant="neutral">
              {project.category.toUpperCase()}
            </Badge>
          )}
        </div>
        {project.status === "live" ? (
          <Badge variant="live" dot>Live</Badge>
        ) : (
          <Badge variant="neutral">Archived</Badge>
        )}
      </div>

      {/* Title */}
      <Link href={`/projects/${project.slug}`}>
        <h3 className="text-xl font-bold text-text group-hover:text-accent transition-colors line-clamp-1">
          {project.title}
        </h3>
      </Link>

      {/* Summary */}
      <p className="text-sm text-text-muted mt-2 leading-relaxed line-clamp-2 flex-1">
        {project.summary}
      </p>

      {/* Chips */}
      {visibleChips.length > 0 && (
        <div className="flex flex-wrap gap-1.5 my-4">
          {visibleChips.map((tech) => (
            <Chip key={tech}>{tech}</Chip>
          ))}
          {remainingCount > 0 && (
            <Chip>+{remainingCount}</Chip>
          )}
        </div>
      )}

      {/* Action Buttons Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-border mt-auto">
        <div className="flex items-center gap-3">
          {project.live_url && (
            <a
              href={project.live_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-text hover:text-accent transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Demo
            </a>
          )}
          {project.repo_url && (
            <a
              href={project.repo_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-text-muted hover:text-text transition-colors"
            >
              <Code2 className="w-3.5 h-3.5" />
              Code
            </a>
          )}
        </div>

        <Link
          href={`/projects/${project.slug}`}
          className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
        >
          Case Study <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </SpotlightCard>
  );
};
