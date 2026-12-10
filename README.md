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

## CORS

The backend must allow the exact origin of this app. For local development, set in `my_portfolio_backend/.env`:

```
CORS_ORIGIN=http://localhost:8080,http://127.0.0.1:8080,https://ben-owen.vercel.app
```

The scheme and host must match. `https://localhost:8080` is not the same origin as `http://localhost:8080`, so the browser blocks it. If you start the dev server on another port, add that origin to `CORS_ORIGIN` too.
