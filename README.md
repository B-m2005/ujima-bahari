# Ujima Bahari

Digital fisheries finance and management platform for small-scale fishers in Kenya. Fishers apply for financing for legal fishing equipment, name a Beach Management Unit (BMU) guarantor in place of traditional collateral, and track the decision. Administrators verify guarantors and approve or reject applications.

Supports UN SDG 1 (No Poverty), SDG 8 (Decent Work and Economic Growth) and SDG 14 (Life Below Water).

> Any real lending, credit decision or money movement requires institutional partnership, authorization and regulatory compliance. This software records and routes applications; it does not disburse funds.

## Stack

| Layer | Technology |
| --- | --- |
| Client | React 18, TypeScript, Vite, Tailwind CSS |
| API | NestJS 10, TypeScript, REST (`/api/v1`) |
| Data | PostgreSQL 16, Prisma ORM |
| Auth | JWT access tokens, rotating refresh tokens, bcrypt, role-based guards |
| Tests | Jest, Supertest |

## Repository layout

```
api/        NestJS API (auth, users, bmus, applications, admin, prisma)
client/     React single-page app
docs/       Architecture and design notes
.github/    CI workflow
```

## Run it locally

Requirements: Node 20+, Docker (or any PostgreSQL 14+).

```bash
docker compose up -d                      # PostgreSQL on :5432

cd api
cp .env.example .env                      # set JWT_SECRET and SEED_ADMIN_PASSWORD
npm install
npx prisma migrate dev --name init
npm run prisma:seed                       # creates the admin and demo BMUs
npm run start:dev                         # http://localhost:3000/api/v1/health

cd ../client
cp .env.example .env
npm install
npm run dev                               # http://localhost:5173
```

Sign in as the seeded admin with `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`. Register a fisher through the app.

## Tests

```bash
cd api
npm test            # unit tests: status transitions
npm run test:e2e    # full HTTP flows; needs a migrated, seeded database
```

The e2e suite covers registration and login, unknown-field rejection, role enforcement on admin routes, application submission, cross-user access returning 404, the verified-guarantor rule, and double-decision conflicts.

## API summary

Base URL `/api/v1`. Everything except `auth/*`, `bmus` and `health` requires `Authorization: Bearer <token>`.

| Method | Path | Role | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/register` | public | Create a fisher account |
| POST | `/auth/login` | public | Returns access and refresh tokens |
| POST | `/auth/refresh` | public | Rotate the refresh token |
| POST | `/auth/logout` | public | Revoke a refresh token |
| GET | `/auth/me`, `/users/me` | any | Current profile |
| PATCH | `/users/me` | any | Update name, phone, BMU |
| GET | `/bmus`, `/bmus/:id` | public | BMU directory |
| POST | `/applications` | fisher | Submit application with guarantor |
| GET | `/applications/my`, `/applications/my/summary` | fisher | History and dashboard counts |
| GET | `/applications/:id` | owner or admin | Details (404 for non-owners) |
| POST | `/applications/:id/withdraw` | fisher | Withdraw an open application |
| GET | `/applications/notifications/mine` | any | In-app notifications |
| GET | `/admin/dashboard` | admin | Summary statistics |
| GET | `/admin/applications`, `/admin/applications/:id` | admin | Review queue and details |
| PATCH | `/admin/applications/:id/review` | admin | Start review |
| PATCH | `/admin/applications/:id/decision` | admin | Approve or reject |
| PATCH | `/admin/guarantors/:id/verify` | admin | Verify or reject a guarantor |
| GET/PATCH | `/admin/users`, `/admin/users/:id/status` | admin | Fisher management |
| POST/PATCH | `/admin/bmus`, `/admin/bmus/:id` | admin | BMU management |

## Business rules enforced by the API

- A fisher can hold at most two open applications at a time.
- Approval requires a verified guarantor. Rejection requires written remarks.
- Lifecycle: `SUBMITTED` to `UNDER_REVIEW` to `APPROVED` or `REJECTED`; `WITHDRAWN` by the applicant while open. Final states cannot change.
- Decisions use a conditional update, so two administrators cannot both decide the same application.
- Every status change writes a history row, an audit log entry and a notification.
- Guarantors cannot be recorded without consent.

## Security notes

- Passwords hashed with bcrypt (cost 12). Hashes are never returned.
- Access tokens last 15 minutes; refresh tokens are stored hashed, rotate on use and are revoked on logout or suspension.
- `ValidationPipe` whitelists input and rejects unknown fields. Helmet, CORS allow-list and rate limiting on auth routes are enabled.
- The client keeps tokens in `localStorage`. This is acceptable for a demonstration environment; for production consider httpOnly cookies and a CSRF strategy.
- Data relating to guarantors is third-party personal data. Plan for the Kenya Data Protection Act: a lawful basis, retention limits and a data protection impact assessment.

## Documentation

- [DEPLOYMENT.md](DEPLOYMENT.md)
- [CONTRIBUTIONS.md](CONTRIBUTIONS.md)
