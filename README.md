# my_portfolio_frontend

## Environment

The Vite dev server runs on port 8080 over plain http:

- `http://localhost:8080`
- `http://127.0.0.1:8080`

`Owen_portfolio_1/.env`:

```
# Optional. The default is /api.
VITE_API_URL=/api
# The backend that the Vite dev proxy calls.
BACKEND_URL=http://localhost:16000
# Server side only. Never goes into the browser bundle.
CORS_API_KEY=the-same-value-as-CORS_API_KEY-in-the-backend-.env
# Uploads go straight to the backend, not through /api.
VITE_UPLOAD_URL=http://localhost:16000
```

## The API key stays on the server

The browser never sends the API key. The app calls `/api/...` and the server adds the key:

- In development, the Vite dev proxy adds `X-API-Key` and sends the request to `BACKEND_URL`.
- Online, `api/[...path].js` is a Vercel serverless function. It reads `CORS_API_KEY`, adds `X-API-Key`, and sends the request to `BACKEND_URL` or `https://manga.asfischolar.org`.

Do not put `VITE_CORS_API_KEY` in the frontend env. Any `VITE_` value is copied into the browser files.

On Vercel, set these for the frontend project, then redeploy:

```
CORS_API_KEY=the-same-value-as-the-backend
BACKEND_URL=https://manga.asfischolar.org
VITE_UPLOAD_URL=https://manga.asfischolar.org
```

Do not enable the build cache after you change a value. A Vite build keeps the values it had at build time.

## Uploads

A Vercel function cannot take a body larger than 4.5 MB. File uploads skip the function and go straight to the backend:

- The app sends form-data to `VITE_UPLOAD_URL` (default `https://manga.asfischolar.org`).
- The request carries the user's `Authorization: Bearer` token, no API key.
- The backend accepts a valid signed token in place of `X-API-Key`, then `ValidateToken` checks the user.

The backend `CORS_ORIGIN` must include the frontend origin, which it already does.

## Routing on Vercel

`vercel.json` uses `rewrites`, not `routes`. A `routes` catch-all sends `/api/...` to `index.html`, so the browser gets the page instead of JSON. `rewrites` never touch a function or a real file, so:

- `/api/files` goes to `api/[...path].js`.
- `/assets/...`, `/sitemap.xml` and `/robots.txt` are served as files.
- Every other path gets `index.html`, for the React router.

## CORS

The backend must allow the exact origin of this app. For local development, set in `my_portfolio_backend/.env`:

```
CORS_ORIGIN=http://localhost:8080,http://127.0.0.1:8080,https://ben-owen.vercel.app
```

The scheme and host must match. `https://localhost:8080` is not the same origin as `http://localhost:8080`, so the browser blocks it. If you start the dev server on another port, add that origin to `CORS_ORIGIN` too.
