// Public API base for sections that do not need a token (brands, videos)
export const API_BASE = import.meta.env.VITE_API_URL || "https://manga.asfischolar.org";

export const fetchPublic = async (path: string) => {
  const response = await fetch(`${API_BASE}${path}`);
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error((error as any).error || "Request failed");
  }
  return response.json();
};
