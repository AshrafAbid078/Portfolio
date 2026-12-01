import React from "react";
import { Metadata } from "next";
import { serverFetch } from "@/lib/api/server";
import { components } from "@/lib/api/types.gen";
import { SectionHeading } from "@/components/ui/section-heading";
import { ProjectsView } from "@/components/projects/projects-view";

type ProjectCardData = components["schemas"]["ProjectCard"];

export const metadata: Metadata = {
  title: "Projects | Developer Portfolio",
  description: "Explore all engineered full-stack applications, machine learning platforms, and open-source systems.",
};

export default async function ProjectsPage() {
  let projects: ProjectCardData[] = [];

  try {
    const res = await serverFetch<any>("/public/projects", {
      tags: ["projects"],
      revalidate: 86400,
      maxRetries: 2,
    });
    projects = Array.isArray(res) ? res : (res?.items || []);
  } catch (err) {
    console.warn("Could not fetch /public/projects:", err);
  }

  return (
    <div className="py-8 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-container px-4 sm:px-6">
        <SectionHeading
          badge="Engineering Index"
          title="All Projects"
          subtitle="A comprehensive directory of production applications, APIs, research models, and libraries."
        />

        <ProjectsView initialProjects={projects} />
      </div>
    </div>
  );
}
