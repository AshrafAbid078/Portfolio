"use client";

import React, { useState, useMemo } from "react";
import { Search, FolderGit2 } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { ProjectCard } from "@/components/projects/project-card";
import { Input } from "@/components/ui/form";
import { MOTION_EASE } from "@/components/motion/motion-provider";
import { components } from "@/lib/api/types.gen";

type ProjectCardData = components["schemas"]["ProjectCard"];

export interface ProjectsViewProps {
  initialProjects: ProjectCardData[];
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({ initialProjects }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Extract unique categories
  const categories = useMemo(() => {
    const cats = new Set<string>();
    initialProjects.forEach((p) => {
      if (p.category) cats.add(p.category.toLowerCase());
    });
    return ["all", ...Array.from(cats)];
  }, [initialProjects]);

  // Filter projects by category and search query
  const filteredProjects = useMemo(() => {
    return initialProjects.filter((project) => {
      const matchesCategory =
        selectedCategory === "all" ||
        (project.category && project.category.toLowerCase() === selectedCategory);

      const matchesSearch =
        searchQuery === "" ||
        project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (project.summary && project.summary.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (Array.isArray(project.tech_stack) &&
          project.tech_stack.some((t: string) => t.toLowerCase().includes(searchQuery.toLowerCase())));

      return matchesCategory && matchesSearch;
    });
  }, [initialProjects, selectedCategory, searchQuery]);

  return (
    <div className="space-y-8">
      {/* Controls: Search & Category Filter Pills */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Category Filter Pills with Sliding Motion Indicator */}
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`relative px-3.5 py-1.5 rounded-chip text-xs font-mono capitalize transition-colors ${
                  isSelected
                    ? "text-accent-fg font-semibold"
                    : "bg-surface border border-border text-text-muted hover:text-text hover:bg-bg-subtle"
                }`}
              >
                {isSelected && (
                  <m.span
                    layoutId="activeProjectCategoryPill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-chip bg-accent shadow-soft"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects..."
            className="pl-9 h-9 text-xs"
          />
        </div>
      </div>

      {/* Grid of Projects */}
      {filteredProjects.length > 0 ? (
        <m.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, idx) => (
              <m.div
                key={project.slug}
                layout
                initial={{ opacity: 0, y: 14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{
                  duration: 0.32,
                  delay: Math.min(idx * 0.04, 0.2),
                  ease: MOTION_EASE,
                }}
              >
                <ProjectCard project={project} />
              </m.div>
            ))}
          </AnimatePresence>
        </m.div>
      ) : (
        <div className="rounded-card border border-border bg-surface p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-accent/10 text-accent flex items-center justify-center mx-auto">
            <FolderGit2 className="w-6 h-6" />
          </div>
          <h4 className="text-base font-bold text-text">No projects found</h4>
          <p className="text-xs text-text-muted max-w-sm mx-auto">
            No projects matched your active category filter or search query. Try clearing filters.
          </p>
          <button
            onClick={() => {
              setSelectedCategory("all");
              setSearchQuery("");
            }}
            className="text-xs text-accent font-semibold hover:underline"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
};

