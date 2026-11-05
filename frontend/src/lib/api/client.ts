export interface ClientFetchOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
}

export class ClientApiError extends Error {
  status: number;
  code?: string;
  details?: Record<string, unknown>;

  constructor(message: string, status: number, code?: string, details?: Record<string, unknown>) {
    super(message);
    this.name = "ClientApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

/**
 * Browser-side API client routing through the Next.js rewrite (/backend/...)
 * with credentials: 'include', CSRF headers, and structured error responses.
 */
export async function clientFetch<T>(
  endpoint: string,
  options: ClientFetchOptions = {}
): Promise<T> {
  const { params, headers = {}, ...rest } = options;

  let url = `/backend${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  if (params) {
    const searchParams = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) {
        searchParams.append(key, String(value));
      }
    }
    const query = searchParams.toString();
    if (query) {
      url += `?${query}`;
    }
  }

  const customHeaders = new Headers(headers);
  if (!customHeaders.has("Accept")) {
    customHeaders.set("Accept", "application/json");
  }
  // CSRF protection header required by backend
  if (!customHeaders.has("X-Requested-With")) {
    customHeaders.set("X-Requested-With", "portfolio-admin");
  }

  // Set Content-Type only if body is not FormData
  if (rest.body && !(rest.body instanceof FormData) && !customHeaders.has("Content-Type")) {
    customHeaders.set("Content-Type", "application/json");
  }

  const res = await fetch(url, {
    credentials: "include",
    headers: customHeaders,
    ...rest,
  });

  if (res.status === 204) {
    return null as T;
  }

  let data: Record<string, unknown> = {};
  try {
    data = await res.json();
  } catch {
    // Non-JSON response
  }

  if (!res.ok) {
    const errObj = (data.error || {}) as {
      message?: string;
      code?: string;
      details?: Record<string, unknown>;
    };
    throw new ClientApiError(
      errObj.message || (data.message as string) || `Request failed with status ${res.status}`,
      res.status,
      errObj.code,
      errObj.details
    );
  }

  return data as T;
}

