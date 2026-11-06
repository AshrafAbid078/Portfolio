import { describe, it, expect } from "vitest";

/**
 * PUB-17 Rule: A section is displayed on the public site ONLY IF:
 * 1. The admin flag for the section is enabled (true).
 * 2. At least one published item exists in the database for that section.
 */
function shouldRenderSection(flag: boolean | undefined, publishedCount: number): boolean {
  return Boolean(flag) && publishedCount > 0;
}

describe("PUB-17 Section Visibility Rule", () => {
  it("renders section when flag is enabled and has published items", () => {
    expect(shouldRenderSection(true, 5)).toBe(true);
    expect(shouldRenderSection(true, 1)).toBe(true);
  });

  it("does NOT render section when flag is enabled but published count is 0", () => {
    expect(shouldRenderSection(true, 0)).toBe(false);
  });

  it("does NOT render section when flag is disabled even if items exist", () => {
    expect(shouldRenderSection(false, 10)).toBe(false);
    expect(shouldRenderSection(false, 1)).toBe(false);
  });

  it("does NOT render section when flag is undefined/null and count is 0", () => {
    expect(shouldRenderSection(undefined, 0)).toBe(false);
  });
});

