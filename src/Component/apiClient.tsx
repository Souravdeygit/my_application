// Shared API base URL (set VITE_API_URL in .env to override per environment)
export const BASE_URL = (
  import.meta.env.VITE_API_URL || "https://jwlapi.doasp.net" // "http://localhost/JwlApi"
).replace(/\/+$/, "");

export function getAuthToken(): string | null {
  return localStorage.getItem("token") ?? sessionStorage.getItem("token");
}

export function clearAuth(): void {
  localStorage.removeItem("token");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("user");
  sessionStorage.removeItem("token");
  sessionStorage.removeItem("refreshToken");
  sessionStorage.removeItem("user");
}

/**
 * Resolves relative asset paths (such as "/uploads/photo.jpg") against BASE_URL.
 */
export function resolveAssetUrl(path?: string | null): string {
  if (!path) return "";
  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("data:")
  ) {
    return path;
  }
  return `${BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export interface ApiRequestOptions extends RequestInit {
  /** Set to false for public endpoints such as login/register. Defaults to true. */
  requiresAuth?: boolean;
}

/**
 * Shared fetch wrapper for all API calls (JSON and FormData).
 */
export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const { requiresAuth = true, ...fetchOptions } = options;

  const headers = new Headers(fetchOptions.headers);
  headers.set("Accept", "application/json");

  if (requiresAuth) {
    const token = getAuthToken();
    if (!token) {
      throw new Error("You are not logged in. Please sign in first.");
    }
    headers.set("Authorization", `Bearer ${token}`);
  }

  // Only set Content-Type for non-FormData payloads; browser adds FormData boundary automatically
  if (
    fetchOptions.body &&
    !(fetchOptions.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${BASE_URL}${normalizedPath}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...fetchOptions,
      headers,
    });
  } catch (networkError: unknown) {
    if (
      networkError instanceof DOMException &&
      networkError.name === "AbortError"
    ) {
      throw networkError;
    }
    throw new Error(
      `Network/CORS error calling ${url}. If Swagger works at ${BASE_URL}, allow this frontend origin and Authorization header in ASP.NET Core CORS.`
    );
  }

  const text = await response.text();
  let parsed: unknown = null;

  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      if (!response.ok) {
        throw new Error(text);
      }
    }
  }

  if (!response.ok) {
    if (requiresAuth && response.status === 401) {
      throw new Error(
        "Session expired or unauthorized (401). Please sign in again."
      );
    }

    let serverMessage = `Request failed with status ${response.status}`;

    if (typeof parsed === "object" && parsed !== null) {
      const obj = parsed as {
        message?: unknown;
        title?: unknown;
        errors?: Record<string, string[]>;
      };

      if (typeof obj.message === "string" && obj.message.trim()) {
        serverMessage = obj.message;
      } else if (obj.errors && typeof obj.errors === "object") {
        const validationMessages = Object.values(obj.errors).flat().join(" ");
        serverMessage = validationMessages || serverMessage;
      } else if (typeof obj.title === "string" && obj.title.trim()) {
        serverMessage = obj.title;
      }
    }

    throw new Error(serverMessage);
  }

  return (parsed ?? {}) as T;
}