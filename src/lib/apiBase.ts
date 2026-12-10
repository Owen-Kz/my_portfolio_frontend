// The browser calls /api. api/[...path].js adds the API key on the server, so
// the key never reaches the bundle.
export const API_BASE = import.meta.env.VITE_API_URL || "/api";

// Uploads go straight to the backend: a Vercel function cannot take a large
// body. The backend accepts the user's signed token instead of the key.
export const UPLOAD_BASE =
  import.meta.env.VITE_UPLOAD_URL || "https://manga.asfischolar.org";

export const toJson = async <T>(response: Response): Promise<T> => {
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error || data?.message || "Request failed");
  }
  return data as T;
};

export const fetchPublic = async <T>(path: string) =>
  toJson<{ items: T[] }>(await fetch(`${API_BASE}${path}`));
