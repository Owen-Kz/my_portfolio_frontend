// Serverless proxy for the portfolio backend.
// CORS_API_KEY lives here, on the server. The browser never sees it.
import { Readable } from "node:stream";

// Keep the raw body: uploads use multipart/form-data.
export const config = { api: { bodyParser: false } };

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
    if (value === undefined) continue;
    for (const item of Array.isArray(value) ? value : [value]) {
      target.searchParams.append(name, String(item));
    }
  }

  const headers = { "X-API-Key": apiKey };
  const contentType = request.headers["content-type"];
  if (contentType) headers["Content-Type"] = contentType;
  if (request.headers.authorization) {
    headers["Authorization"] = request.headers.authorization;
  }

  const method = request.method || "GET";
  const hasBody = method !== "GET" && method !== "HEAD";

  try {
    const backendResponse = await fetch(target, {
      method,
      headers,
      body: hasBody ? Readable.toWeb(request) : undefined,
      duplex: hasBody ? "half" : undefined,
      redirect: "manual",
    });

    const buffer = Buffer.from(await backendResponse.arrayBuffer());
    const backendType = backendResponse.headers.get("content-type");
    if (backendType) response.setHeader("Content-Type", backendType);
    return response.status(backendResponse.status).send(buffer);
  } catch (error) {
    return response
      .status(502)
      .json({ error: `Backend request failed: ${error.message}` });
  }
}
