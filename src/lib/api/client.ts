const DEFAULT_BASE_URL = "http://localhost:8000";

let runtimeBaseUrl: string | null = null;

export function getBaseUrl(): string {
  return (
    runtimeBaseUrl ??
    import.meta.env.VITE_API_BASE_URL ??
    DEFAULT_BASE_URL
  );
}

export function setBaseUrl(url: string) {
  runtimeBaseUrl = url;
}

export function getWsBaseUrl(): string {
  const http = getBaseUrl();
  return http.replace(/^http/, "ws");
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public statusText: string,
    public data: unknown,
  ) {
    super(`API Error ${status}: ${statusText}`);
    this.name = "ApiError";
  }
}

/**
 * Get the auth token from localStorage (avoid circular dep with store)
 */
function getToken(): string | null {
  try {
    const raw = localStorage.getItem("dg-auth");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.state?.token ?? null;
  } catch {
    return null;
  }
}

/**
 * Core fetch wrapper with auth injection and error handling
 */
export async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const url = `${getBaseUrl()}${path}`;
  const token = getToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options.headers as Record<string, string>) ?? {}),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    // Clear stored auth on unauthorized
    localStorage.removeItem("dg-auth");
    window.dispatchEvent(new CustomEvent("auth:expired"));
  }

  if (!response.ok) {
    let data: unknown;
    try {
      data = await response.json();
    } catch {
      data = null;
    }
    throw new ApiError(response.status, response.statusText, data);
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

/** Convenience methods */
export function get<T>(path: string): Promise<T> {
  return request<T>(path, { method: "GET" });
}

export function post<T>(path: string, body?: unknown): Promise<T> {
  return request<T>(path, {
    method: "POST",
    body: body ? JSON.stringify(body) : undefined,
  });
}

export function put<T>(path: string, body?: unknown): Promise<T> {
  return request<T>(path, {
    method: "PUT",
    body: body ? JSON.stringify(body) : undefined,
  });
}

export function del<T>(path: string): Promise<T> {
  return request<T>(path, { method: "DELETE" });
}
