"use client";

import React, { useState, useMemo } from "react";
import { Search, FolderGit2 } from "lucide-react";
import { ProjectCard } from "@/components/projects/project-card";
import { Input } from "@/components/ui/form";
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
        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-chip text-xs font-mono capitalize transition-all ${
                selectedCategory === cat
                  ? "bg-accent text-accent-fg font-semibold shadow-soft"
                  : "bg-surface border border-border text-text-muted hover:text-text hover:bg-bg-subtle"
              }`}
            >
              {cat}
            </button>
          ))}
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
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

