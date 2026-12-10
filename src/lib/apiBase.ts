// vite.config.ts copies the API base and the API key to these two VITE_
// names. No other env variable reaches the client bundle.
export const API_BASE = (
  import.meta.env.VITE_API_URL || "https://manga.asfischolar.org"
).replace(/\/+$/, "");

const API_KEY = import.meta.env.VITE_CORS_API_KEY || "";

export const apiHeaders = (): Record<string, string> => {
  const headers: Record<string, string> = {};
  if (API_KEY) headers["X-API-Key"] = API_KEY;
  return headers;
};

interface PublicListResponse<T> {
  items: T[];
}

export const fetchPublic = async <T = unknown>(
  path: string
): Promise<PublicListResponse<T>> => {
  const response = await fetch(`${API_BASE}${path}`, { headers: apiHeaders() });
  if (!response.ok) {
    let message = "Request failed";
    try {
      const error: unknown = await response.json();
      if (
        typeof error === "object" &&
        error !== null &&
        "error" in error &&
        typeof error.error === "string"
      ) {
        message = error.error;
      }
    } catch {
      // Keep the generic message when the server does not return JSON.
    }
    throw new Error(message);
  }
  return response.json() as Promise<PublicListResponse<T>>;
};
