import { describe, it, expect } from "vitest";

// Utility function to calculate reading time based on 200 words per minute
function calculateReadingMinutes(markdown: string): number {
  if (!markdown) return 1;
  const wordCount = markdown.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(wordCount / 200));
}

// Utility function to generate URL slug
function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Validate whether a URL host belongs to the allowed embed hosts
function isAllowedEmbedHost(url: string, allowedHosts: string[]): boolean {
  try {
    const parsed = new URL(url);
    return allowedHosts.some(
      (host) => parsed.hostname === host || parsed.hostname.endsWith(`.${host}`)
    );
  } catch {
    return false;
  }
}

describe("Frontend Utility Helpers", () => {
  describe("calculateReadingMinutes", () => {
    it("returns 1 for short texts under 200 words", () => {
      expect(calculateReadingMinutes("Hello world")).toBe(1);
      expect(calculateReadingMinutes("")).toBe(1);
    });

    it("calculates accurate minutes for long articles", () => {
      const words = new Array(450).fill("word").join(" ");
      expect(calculateReadingMinutes(words)).toBe(3);
    });
  });

  describe("generateSlug", () => {
    it("converts titles into clean, URL-safe slugs", () => {
      expect(generateSlug("Scaling Next.js with Vector Search!")).toBe(
        "scaling-nextjs-with-vector-search"
      );
      expect(generateSlug("   Multiple   Spaces   Here   ")).toBe(
        "multiple-spaces-here"
      );
    });
  });

  describe("isAllowedEmbedHost", () => {
    const allowed = ["hf.space", "huggingface.co", "streamlit.app"];

    it("accepts allowed domains and subdomains", () => {
      expect(
        isAllowedEmbedHost("https://username-space.hf.space", allowed)
      ).toBe(true);
      expect(
        isAllowedEmbedHost("https://app-demo.streamlit.app", allowed)
      ).toBe(true);
      expect(
        isAllowedEmbedHost("https://huggingface.co/spaces/user/demo", allowed)
      ).toBe(true);
    });

    it("rejects unauthorized external domains", () => {
      expect(
        isAllowedEmbedHost("https://malicious-site.com/embed", allowed)
      ).toBe(false);
      expect(
        isAllowedEmbedHost("https://fakehf.space.phishing.com", allowed)
      ).toBe(false);
      expect(isAllowedEmbedHost("invalid-url", allowed)).toBe(false);
    });
  });
});

