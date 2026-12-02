import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AboutSection } from "@/components/home/about-section";
import type { components } from "@/lib/api/types.gen";

const profile: components["schemas"]["ProfileOut"] = {
  id: 1,
  full_name: "Sample Profile",
  headline: "Engineer",
  availability: "not_available",
  updated_at: "2026-12-02T00:00:00Z",
};

describe("public About section", () => {
  it("renders the saved About copy and facts without raw HTML", () => {
    const html = renderToStaticMarkup(
      <AboutSection
        profile={{
          ...profile,
          about_title: "Engineering Approach",
          about_intro: "A short introduction.",
          about_md:
            "## How I Work\n\n**Sample story.** <span data-raw>Sample</span>",
          location: "Sample City",
          quick_facts: [{ label: "Education", value: "Sample degree" }],
        }}
      />
    );

    expect(html).toContain("Engineering Approach");
    expect(html).toContain("A short introduction.");
    expect(html).toContain("<h3>How I Work</h3>");
    expect(html).toContain("<strong>Sample story.</strong>");
    expect(html).toContain("Sample degree");
    expect(html.match(/Sample City/g)).toHaveLength(1);
    expect(html).not.toContain("data-raw");
  });

  it("keeps the section anchor for a legacy profile and omits unavailable experience", () => {
    const html = renderToStaticMarkup(<AboutSection profile={profile} />);

    expect(html).toContain('id="about"');
    expect(html).toContain("Not currently available");
    expect(html).not.toContain("4+ years");
    expect(html).not.toContain("B.Sc.");
    expect(html).not.toContain("mailto:");
  });
});
