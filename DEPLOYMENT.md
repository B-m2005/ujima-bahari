# Deployment

Target: frontend on Vercel (or Netlify), API on Render, managed PostgreSQL.

## 1. Database

Create a managed PostgreSQL instance (Render PostgreSQL, Neon or Supabase). Copy its connection string as `DATABASE_URL`. Require SSL if the provider does (`?sslmode=require`).

## 2. API on Render

Create a **Web Service** from the repository.

| Setting | Value |
| --- | --- |
| Root directory | `api` |
| Build command | `npm ci && npx prisma generate && npm run build && npx prisma migrate deploy` |
| Start command | `npm run start:prod` |
| Health check path | `/api/v1/health` |

Environment variables:

| Name | Notes |
| --- | --- |
| `NODE_ENV` | `production` |
| `DATABASE_URL` | From step 1 |
| `JWT_SECRET` | Long random string, e.g. `openssl rand -hex 48` |
| `JWT_ACCESS_TTL` | `15m` |
| `REFRESH_TOKEN_TTL_DAYS` | `7` |
| `CORS_ORIGIN` | Your frontend origin, e.g. `https://ujima-bahari.vercel.app` (comma-separate several) |
| `PORT` | Provided by Render |

Seed the first administrator once, from a Render shell or locally against the production database:

```bash
SEED_ADMIN_EMAIL=you@example.com SEED_ADMIN_PASSWORD='a-strong-password' npm run prisma:seed
```

Then replace the demo BMUs with verified records from the admin screen.

Render's free tier sleeps when idle. Open the health URL a few minutes before a demonstration.

## 3. Frontend on Vercel

| Setting | Value |
| --- | --- |
| Root directory | `client` |
| Framework preset | Vite |
| Build command | `npm run build` |
| Output directory | `dist` |
| `VITE_API_URL` | `https://<your-api>.onrender.com/api/v1` |

Add a rewrite so deep links work: create `client/vercel.json` with `{ "rewrites": [{ "source": "/(.*)", "destination": "/" }] }`. On Netlify, add `client/public/_redirects` containing `/* /index.html 200`.

## 4. Verify

1. `GET /api/v1/health` returns `status: ok`.
2. Register a fisher, submit an application.
3. Sign in as the admin, verify the guarantor, approve.
4. Confirm the fisher sees the decision.

## Releases and migrations

Create migrations locally with `npx prisma migrate dev --name <change>`, commit the generated folder under `api/prisma/migrations`, and let the build command apply them with `prisma migrate deploy`. Never run `migrate dev` against production.
