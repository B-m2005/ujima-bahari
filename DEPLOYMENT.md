# Deployment

Ujima Bahari runs on Render: a PostgreSQL database, the NestJS API as a Web Service (`api/`), and the React client as a Static Site (`client/`). Everything is built from the `main` branch of this repository and redeploys on every push.

| Part | Host | Address |
| --- | --- | --- |
| Database | Render PostgreSQL (Oregon, US West) | internal only |
| API | Render Web Service, free plan | https://ujima-bahari.onrender.com |
| Client | Render Static Site, free plan | https://ujima-bahari-app.onrender.com |

The database and API share a region so they can talk over Render's private network.

## 1. Database

1. Render dashboard, **New**, **PostgreSQL**. Name `ujima-bahari-db`, region Oregon (US West), free plan.
2. Wait for the status **Available**.
3. 3. Copy the **Internal Database URL**. It is used as `DATABASE_URL` for the API. The **External Database URL** is used only once, to seed the first administrator (step 1.1).

## 2. API (`api/`)

**New**, **Web Service**, connect the repository, then:

| Setting | Value |
| --- | --- |
| Name | `ujima-bahari` |
| Region | Oregon (US West), same as the database |
| Root Directory | `api` |
| Runtime | Node |
| Build Command | `npm ci --include=dev && npx prisma generate && npm run build && npx prisma migrate deploy` |
| Start Command | `npm run start:prod` |
| Health Check Path | `/api/v1/health` |
| Instance type | Free |

Environment variables:

| Name | Value |
| --- | --- |
| `NODE_VERSION` | `20` |
| `NODE_ENV` | `production` |
| `DATABASE_URL` | Internal Database URL from step 1 |
| `JWT_SECRET` | long random string (`openssl rand -hex 32`) |
| `JWT_ACCESS_TTL` | `15m` |
| `REFRESH_TOKEN_TTL_DAYS` | `7` |
| `CORS_ORIGIN` | the client address from step 3, no trailing slash |

Database migrations are applied by the build command (`prisma migrate deploy`). The build log ends with "Your service is live".

### 2.1 Seeding the first administrator

Free Render services have no shell, so the seed runs from a Codespace against the External Database URL:

```bash
cd api
DATABASE_URL="<external url>?sslmode=require" \
SEED_ADMIN_EMAIL="<admin email>" \
SEED_ADMIN_PASSWORD="<strong password>" \
npm run prisma:seed
```

The deployed demo uses a throwaway administrator password, which is published in the README for reviewers. Change it before any real use.

## 3. Client (`client/`)

**New**, **Static Site**, connect the repository, then:

| Setting | Value |
| --- | --- |
| Name | `ujima-bahari-app` |
| Root Directory | `client` |
| Build Command | `npm ci && npm run build` |
| Publish Directory | `dist` |
| `VITE_API_URL` | `https://ujima-bahari.onrender.com/api/v1` |

After the first deploy, open the site, then **Redirects/Rewrites**, and add a rule: source `/*`, destination `/index.html`, action **Rewrite**. This makes direct links and page refreshes work in the single-page app. The form for creating the site does not offer this option, so it is added afterwards.

## 4. Connecting the two

Set the API's `CORS_ORIGIN` to the client address and save. The API redeploys. Until this is done the client loads but cannot sign in, because the browser blocks the cross-origin requests.

## 5. Verification

1. `GET https://ujima-bahari.onrender.com/api/v1/health` returns `{"status":"ok"}`.
2. The client loads and lists BMUs on the registration page, which proves the API, database and CORS are connected.
3. Register a fisher and submit an application.
4. Sign in as the administrator, verify the guarantor and approve.
5. The fisher sees the approved status and a notification.

## Issues encountered and how they were resolved

| Area | Problem | Resolution |
| --- | --- | --- |
| API tests | The end-to-end suite failed to compile: a namespace-style `import * as request from 'supertest'` cannot be called. | Switched to the default import `import request from 'supertest'`. |
| API tests | The end-to-end suite left test fishers and applications in the database, which then showed up in the admin screens. | Added cleanup in `afterAll` that deletes the suite's applications and users. |
| CI | The client check failed because `client/package-lock.json` had never been committed, so `npm ci` could not run. | Ran `npm install`, then committed the lockfile. |
| API build on Render | `npm ci` skips dev dependencies in production, but the NestJS CLI and TypeScript are needed to build. | Build command uses `npm ci --include=dev`. |
| API on Render | The free plan has no shell, so the admin account could not be created from the service. | Seeded from a Codespace using the database's External Database URL. |
| Client on Render | Refreshing or opening a deep link such as `/admin/bmus` returned "Not Found". | Added a rewrite from `/*` to `/index.html`. |
| Client and API | The deployed client loaded but sign-in failed. | Set `CORS_ORIGIN` on the API to the exact client address. |
| Development in Codespaces | The forwarded ports were private, so the browser received 401 and 502 responses. | Set ports 3000 and 5173 to public. |
| Development in Codespaces | Vite refused requests from the Codespaces address. | Set `server.host` and `server.allowedHosts` in `vite.config.ts` for development. |
| Free hosting | The API sleeps when idle, so the first request can take around a minute. | Documented in the README. Health check path keeps the platform's checks cheap. Open the health URL before a demonstration. |

## Operating notes

- **Migrations:** create them locally with `npx prisma migrate dev --name <change>`, commit the generated folder, and the build applies them. Never run `migrate dev` against production.
- **Secrets:** only in Render environment variables. `.env` files are ignored by Git.
- **Redeploys:** every push to `main` rebuilds the API and the client.
- - **Free database:** Render free databases expire after a limited period. Export the data or upgrade the plan before relying on it long term.
