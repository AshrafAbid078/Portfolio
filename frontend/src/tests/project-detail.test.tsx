import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import ProjectDetailPage from "@/app/(public)/projects/[slug]/page";
import { serverFetch } from "@/lib/api/server";
import type { components } from "@/lib/api/types.gen";

vi.mock("@/lib/api/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/api/server")>()),
  serverFetch: vi.fn(),
}));

const project: components["schemas"]["ProjectOut"] = {
  id: "project-1",
  slug: "sample-catalog",
  title: "Sample Catalog",
  summary: "Browse and filter products.",
  category: "web",
  status: "live",
  description_md: "A small catalog.\n\n## How It Works\n\nFilter by category.",
  tech_stack: ["React", "TypeScript"],
  highlights: ["Category filters"],
  featured: true,
  is_published: true,
  sort_order: 0,
  created_at: "2026-12-02T00:00:00Z",
  updated_at: "2026-12-02T00:00:00Z",
};

async function renderProject(fields: Partial<typeof project> = {}) {
  vi.mocked(serverFetch).mockResolvedValue({ ...project, ...fields });
  return renderToStaticMarkup(
    await ProjectDetailPage({ params: Promise.resolve({ slug: project.slug }) })
  );
}

describe("project case study", () => {
  it("renders the description and features saved in the editor", async () => {
    const html = await renderProject();

    expect(html).toContain("<p>A small catalog.</p>");
    expect(html).toContain("How It Works</h");
    expect(html).toContain("Category filters");
    expect(html).toContain("TypeScript");
  });

  it("renders dashboard screenshots with their descriptions", async () => {
    const html = await renderProject({
      cover_image_url:
        "https://res.cloudinary.com/example/image/upload/cover.jpg",
      gallery: [
        {
          url: "https://res.cloudinary.com/example/image/upload/filters.jpg",
          alt: "Open product category filters",
        },
      ],
    });

    expect(html).toContain('alt="Sample Catalog screenshot"');
    expect(html).toContain('alt="Open product category filters"');
  });

  it("omits optional sections when a project has only a title and summary", async () => {
    const html = await renderProject({
      description_md: null,
      tech_stack: [],
      highlights: [],
    });

    expect(html).toContain(project.summary);
    expect(html).not.toContain("<img");
    expect(html).not.toContain("Architecture Diagram");
    expect(html).not.toContain("being drafted");
  });
});
