// The browser calls the serverless function at /api (api/[...path].js), which
// adds the API key on the server. No key is in the client bundle.
export const API_BASE = (import.meta.env.VITE_API_URL || "/api").replace(
  /\/+$/,
  ""
);

// Uploads go straight to the backend. A Vercel function cannot take a large
// body, and file uploads are too big for it. The backend accepts the signed
// user token from the Authorization header on these calls.
export const UPLOAD_BASE = (
  import.meta.env.VITE_UPLOAD_URL || "https://manga.asfischolar.org"
).replace(/\/+$/, "");

interface PublicListResponse<T> {
  items: T[];
}

export const fetchPublic = async <T = unknown>(
  path: string
): Promise<PublicListResponse<T>> => {
  const response = await fetch(`${API_BASE}${path}`);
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
