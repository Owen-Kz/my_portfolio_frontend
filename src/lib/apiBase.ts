// Public API base for sections that do not need a token (brands, videos)
export const API_BASE = import.meta.env.VITE_API_URL || "https://manga.asfischolar.org";

const API_KEY = import.meta.env.VITE_CORS_API_KEY;

export const apiHeaders = (): Record<string, string> => {
  const headers: Record<string, string> = {};
  if (API_KEY) headers["X-API-Key"] = API_KEY;
  return headers;
};

export const fetchPublic = async (path: string) => {
  const response = await fetch(`${API_BASE}${path}`, { headers: apiHeaders() });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error((error as any).error || "Request failed");
  }
  return response.json();
};
