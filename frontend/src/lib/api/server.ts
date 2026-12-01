const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:8000";

export interface ServerFetchOptions {
  tags?: string[];
  revalidate?: number | false;
  headers?: Record<string, string>;
  maxRetries?: number;
  initialBackoffMs?: number;
  timeoutMs?: number;
}

export class ApiError extends Error {
  status: number;
  code?: string;
  details?: Record<string, unknown>;

  constructor(message: string, status: number, code?: string, details?: Record<string, unknown>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

/**
 * Server-side data fetching helper with Next.js ISR tags, cold-start retries, and typed errors.
 */
export async function serverFetch<T>(
  endpoint: string,
  options: ServerFetchOptions = {}
): Promise<T> {
  const {
    tags,
    revalidate = 86400, // 24-hour safety net; invalidated instantly on-demand via tags
    headers = {},
    maxRetries = 5,
    initialBackoffMs = 1000,
    timeoutMs = 15000,
  } = options;

  const url = `${BACKEND_URL}/api/v1${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;
  let backoffMs = initialBackoffMs;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const res = await fetch(url, {
        headers: {
          Accept: "application/json",
          ...headers,
        },
        signal: typeof AbortSignal !== "undefined" && "timeout" in AbortSignal
          ? AbortSignal.timeout(timeoutMs)
          : undefined,
        next: {
          tags,
          revalidate,
        },
      });

      if (res.ok) {
        return (await res.json()) as T;
      }

      // 404 Not Found should fail immediately without retries
      if (res.status === 404) {
        throw new ApiError(`Resource not found: ${endpoint}`, 404, "NOT_FOUND");
      }

      // 502/503/504 indicate server waking up / cold start -> retry with capped exponential backoff
      if ((res.status >= 500 && res.status <= 504) && attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, backoffMs));
        backoffMs = Math.min(backoffMs * 2, 10000);
        continue;
      }

      let errorData: { error?: { message?: string; code?: string; details?: Record<string, unknown> } } = {};
      try {
        errorData = await res.json();
      } catch {
        // Fallback if not JSON
      }

      throw new ApiError(
        errorData.error?.message || `API request failed with status ${res.status}`,
        res.status,
        errorData.error?.code,
        errorData.error?.details
      );
    } catch (err) {
      if (err instanceof ApiError) {
        throw err;
      }

      // Connection/network error (cold start) -> retry
      if (attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, backoffMs));
        backoffMs *= 2;
        continue;
      }

      throw new ApiError(
        `Failed to reach backend service: ${err instanceof Error ? err.message : String(err)}`,
        503,
        "SERVICE_UNAVAILABLE"
      );
    }
  }

  throw new ApiError("Failed to fetch data after retries", 503, "TIMEOUT");
}

