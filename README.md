# my_portfolio_frontend

## Environment

The Vite dev server runs on port 8080 over plain http:

- `http://localhost:8080`
- `http://127.0.0.1:8080`

`Owen_portfolio_1/.env`:

```
VITE_API_URL=http://localhost:16000
VITE_CORS_API_KEY=the-same-value-as-CORS_API_KEY-in-the-backend-.env
```

Vite puts env values into the built files. Change a value on the host (for example Vercel), then build again. A running old build keeps the old value, or no key at all.

The code reads the key from `VITE_CORS_API_KEY` or `CORS_API_KEY`. `VITE_CORS_API_KEY` is the safe name. The same value goes in the backend `CORS_API_KEY`.

Only two values go into the browser bundle: the API base and the API key. `vite.config.ts` reads them from `VITE_API_URL` or `BACKEND_URL`, and from `VITE_CORS_API_KEY` or `CORS_API_KEY`. Every other variable stays on the server. Do not add `envPrefix` back: it would expose more.

If the API answers `Invalid API key provided: undefined`, the build did not get the key. Check the variable name, then redeploy without build cache.

## CORS

The backend must allow the exact origin of this app. For local development, set in `my_portfolio_backend/.env`:

```
CORS_ORIGIN=http://localhost:8080,http://127.0.0.1:8080,https://ben-owen.vercel.app
```

The scheme and host must match. `https://localhost:8080` is not the same origin as `http://localhost:8080`, so the browser blocks it. If you start the dev server on another port, add that origin to `CORS_ORIGIN` too.
