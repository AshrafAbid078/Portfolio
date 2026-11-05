import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST } from "@/app/api/revalidate/route";
import { NextRequest } from "next/server";

vi.mock("next/cache", () => ({
  revalidateTag: vi.fn(),
  revalidatePath: vi.fn(),
}));

describe("POST /api/revalidate", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.REVALIDATE_SECRET = "test-secret-12345";
  });

  it("returns 401 when x-revalidate-secret header is missing", async () => {
    const req = new NextRequest("http://localhost:3000/api/revalidate", {
      method: "POST",
      body: JSON.stringify({ tags: ["site"], paths: ["/"] }),
    });

    const res = await POST(req);
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.message).toContain("Invalid revalidation secret");
  });

  it("returns 401 when x-revalidate-secret is incorrect", async () => {
    const req = new NextRequest("http://localhost:3000/api/revalidate", {
      method: "POST",
      headers: { "x-revalidate-secret": "wrong-secret-999" },
      body: JSON.stringify({ tags: ["site"], paths: ["/"] }),
    });

    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("revalidates tags and paths with valid secret", async () => {
    const { revalidateTag, revalidatePath } = await import("next/cache");

    const req = new NextRequest("http://localhost:3000/api/revalidate", {
      method: "POST",
      headers: { "x-revalidate-secret": "test-secret-12345" },
      body: JSON.stringify({
        tags: ["site", "home"],
        paths: ["/", "/resume"],
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.revalidated).toBe(true);
    expect(body.tags).toEqual(["site", "home"]);

    expect(revalidateTag).toHaveBeenCalledWith("site");
    expect(revalidateTag).toHaveBeenCalledWith("home");
    expect(revalidatePath).toHaveBeenCalledWith("/");
    expect(revalidatePath).toHaveBeenCalledWith("/resume");
  });
});

