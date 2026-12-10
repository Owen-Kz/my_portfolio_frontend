// Serverless proxy for the portfolio backend. The API key lives here, on the
// server, so the browser never holds it. Only JSON requests come here; file
// uploads go straight to the backend because a function body is limited to
// 4.5 MB.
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

  const { path, ...query } = request.query;
  const segments = Array.isArray(path) ? path : path ? [path] : [];

  const target = new URL(`${BACKEND_URL}/${segments.join("/")}`);
  for (const [name, value] of Object.entries(query)) {
    for (const item of Array.isArray(value) ? value : [value]) {
      if (item !== undefined) target.searchParams.append(name, String(item));
    }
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
