// Serverless proxy for the portfolio backend.
const BACKEND_URL = (
  process.env.BACKEND_URL || "https://manga.asfischolar.org"
).replace(/\/+$/, "");

export default async function handler(request, response) {
  const apiKey = process.env.CORS_API_KEY;

  if (!apiKey) {
    return response
      .status(500)
      .json({ error: "API key is not configured on the server." });
  }

  // 1. Parse the URL robustly
  // Use request.headers.host to construct a valid base URL
  const url = new URL(request.url, `https://${request.headers.host}`);
  
  // 2. Extract segments from the pathname (e.g., "/api/videos" -> ["videos"])
  const pathname = url.pathname;
  const segments = pathname.replace(/^\/api\/?/, "").split("/").filter(Boolean);
  
  // 3. Extract query parameters
  const query = Object.fromEntries(url.searchParams);

  // 4. Construct the target URL
  const target = new URL(`${BACKEND_URL}/${segments.join("/")}`);
  for (const [name, value] of Object.entries(query)) {
    target.searchParams.append(name, String(value));
  }

  const method = request.method || "GET";
  const hasBody = request.body !== undefined && method !== "GET" && method !== "HEAD";

  const headers = { "X-API-Key": apiKey, "Content-Type": "application/json" };
  if (request.headers.authorization) {
    headers.Authorization = request.headers.authorization;
  }

  try {
    const backend = await fetch(target, {
      method,
      headers,
      body: hasBody ? JSON.stringify(request.body) : undefined,
    });

    response.setHeader("Content-Type", "application/json");
    return response.status(backend.status).send(await backend.text());
  } catch (error) {
    return response
      .status(502)
      .json({ error: `Backend request failed: ${error.message}` });
  }
}