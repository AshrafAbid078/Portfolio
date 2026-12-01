import { describe, it, expect, vi, beforeEach } from "vitest";
import { clientFetch, ClientApiError } from "@/lib/api/client";
import { serverFetch, ApiError } from "@/lib/api/server";

describe("API Clients", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("clientFetch", () => {
    it("includes CSRF headers and credentials by default", async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ success: true }),
      });
      global.fetch = mockFetch;

      const result = await clientFetch<{ success: boolean }>("/auth/me");
      expect(result.success).toBe(true);

      expect(mockFetch).toHaveBeenCalledWith(
        "/backend/auth/me",
        expect.objectContaining({
          credentials: "include",
          headers: expect.any(Headers),
        })
      );

      const calledHeaders = mockFetch.mock.calls[0][1].headers as Headers;
      expect(calledHeaders.get("X-Requested-With")).toBe("portfolio-admin");
    });

    it("throws ClientApiError on error responses", async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({
          error: { code: "VALIDATION_ERROR", message: "Invalid payload" },
        }),
      });

      await expect(clientFetch("/test")).rejects.toThrow(ClientApiError);
    });
  });

  describe("serverFetch", () => {
    it("throws ApiError immediately on 404 without retrying", async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
      });
      global.fetch = mockFetch;

      await expect(serverFetch("/public/unknown-project")).rejects.toThrow(ApiError);
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it("retries sleeping API (503) with backoff and succeeds once awake", async () => {
      const mockFetch = vi
        .fn()
        .mockResolvedValueOnce({ ok: false, status: 503 })
        .mockResolvedValueOnce({ ok: false, status: 502 })
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: async () => ({ status: "ok" }),
        });
      global.fetch = mockFetch;

      const result = await serverFetch<{ status: string }>("/public/site", {
        maxRetries: 4,
        initialBackoffMs: 5,
      });

      expect(result.status).toBe("ok");
      expect(mockFetch).toHaveBeenCalledTimes(3);
    });
  });
});

