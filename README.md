# Ujima Bahari

![CI](https://github.com/B-m2005/ujima-bahari/actions/workflows/ci.yml/badge.svg)

**A digital fisheries finance platform that lets small-scale fishers in Kenya apply for legal fishing equipment, backed by their Beach Management Unit instead of collateral.**

*Ujima* is Swahili for community and togetherness. *Bahari* is the sea. The idea is simple: a fisher's strongest asset is the people who vouch for them.

> **Solo capstone.** Designed, built, tested and deployed by one developer: backend, frontend, QA and deployment.

Built as a PLP Software Engineering capstone. Supports UN SDG 1 (No Poverty), SDG 8 (Decent Work and Economic Growth) and SDG 14 (Life Below Water).

## Live Demo

| Part | Link |
| --- | --- |
| Web app | https://ujima-bahari-app.onrender.com |
| API health check | https://ujima-bahari.onrender.com/api/v1/health |
| Source code | https://github.com/B-m2005/ujima-bahari |

**Demo admin login (for reviewers):** `admin@ujimabahari.co.ke` / `brian107280`
 Fishers can register themselves in the app. The app runs on free hosting, so the first load can take up to a minute.

---

## The problem

Along the Kenyan coast, including Mombasa, and on the lakes, thousands of families depend on small-scale fishing. Their boats, engines and nets are the business. When that equipment is damaged, outdated or illegal, income stops, and replacing it is hard because:

- **No collateral.** Banks and lenders ask for land titles, payslips or assets that most fishers do not have.
- **Seasonal, unpredictable income.** Catches change with weather and season, which does not fit the fixed monthly repayments of ordinary loans.
- **Illegal and unsafe gear.** Fishers who cannot afford compliant nets and safety equipment keep using what they have, which harms fish stocks and puts crews at risk.
- **No clear process.** Applications are often paper-based or informal, so fishers do not know where their request stands or why it was refused.
- **Little access to digital financial tools.** Records, applications and decisions are not kept in one place that fishers can see.

The result is a cycle: no money for legal gear, so no stable income, so no way to qualify for money.

## The idea

Fishers already belong to **Beach Management Units (BMUs)**, community groups that know who fishes, where and for how long. That local knowledge is a form of trust that banks cannot see.

Ujima Bahari turns it into something a financing process can use:

> A fisher applies for equipment. A trusted member of their BMU is named as guarantor. An administrator verifies that guarantor and decides. The fisher watches every step.

It does not lend money. It makes the **application, verification and decision** process fair, transparent and recorded, so that a lending partner can act on reliable information.

## How it works

```mermaid
flowchart LR
    A[Fisher registers<br/>and picks BMU] --> B[Submits equipment<br/>request and guarantor]
    B --> C[Admin reviews<br/>application]
    C --> D[Admin calls and<br/>verifies guarantor]
    D --> E{Decision}
    E -->|Approved| F[Fisher notified]
    E -->|Rejected with reason| F
```

1. **Register.** A fisher creates an account with a Kenyan phone number and chooses their BMU.
2. **Apply.** They describe the equipment, the amount (KES 1,000 to 5,000,000) and how it will help their fishing.
3. **Name a guarantor.** A BMU member agrees to be named. Their consent is recorded with a timestamp.
4. **Review.** An administrator opens the application and starts a review.
5. **Verify.** The administrator contacts the guarantor and marks them verified or not verified, with a note.
6. **Decide.** Approval requires a verified guarantor. Rejection requires a written reason.
7. **Track.** The fisher sees a live progress tracker, a notification, and the full history.

### Application lifecycle

```mermaid
stateDiagram-v2
    [*] --> SUBMITTED
    SUBMITTED --> UNDER_REVIEW
    SUBMITTED --> APPROVED
    SUBMITTED --> REJECTED
    SUBMITTED --> WITHDRAWN
    UNDER_REVIEW --> APPROVED
    UNDER_REVIEW --> REJECTED
    UNDER_REVIEW --> WITHDRAWN
    APPROVED --> [*]
    REJECTED --> [*]
    WITHDRAWN --> [*]
```

Approved, rejected and withdrawn are final. Nothing moves backwards.

## Features

**For fishers**
- Registration, sign in, sign out, profile
- Equipment financing application with BMU guarantor
- Dashboard with counts and recent activity
- Application history with search and status filters
- Progress tracker, decision reasons and in-app notifications
- Withdraw an application while it is still open

**For administrators**
- Overview of fishers, applications and pending guarantor checks
- Application queue with search and filters
- Guarantor verification, review and approve or reject
- Fisher management, including suspend and reactivate
- BMU management: add BMUs and mark them verified

## Screenshots

| Screen | Preview |
| --- | --- |
| Landing page | ![Landing page](docs/screenshots/landing.png) |
| Fisher dashboard | ![Fisher dashboard](docs/screenshots/fisher-dashboard.png) |
| New financing application | ![New application](docs/screenshots/new-application.png) |
| Application progress tracker | ![Application tracker](docs/screenshots/application-tracker.png) |
| Admin overview | ![Admin overview](docs/screenshots/admin-overview.png) |
| Admin review and guarantor verification | ![Admin review](docs/screenshots/admin-review.png) |
| BMU management | ![BMU management](docs/screenshots/admin-bmus.png) |

## Design choices that protect fishers

| Choice | Why |
| --- | --- |
| Guarantor consent is mandatory | A guarantor is a third party. Their name and phone number are personal data. |
| Approval needs a verified guarantor | The guarantee replaces collateral, so it must be checked. |
| Rejection needs a written reason | Fishers deserve to know why. |
| Two administrators cannot decide the same application | The status change is a single conditional database update. |
| Other people's applications return "not found" | IDs cannot be guessed or confirmed. |
| Every change is recorded | Status history, audit log and notifications are written in the same transaction. |
| Money is stored as exact decimals | No rounding errors in amounts. |
| Limit of two open applications per fisher | Prevents spam and keeps review queues manageable. |

## Architecture

```mermaid
flowchart TB
    U[Fisher or Admin<br/>in a browser] --> F[React + TypeScript + Tailwind<br/>Render Static Site]
    F -- HTTPS REST --> B[NestJS API<br/>Render Web Service]
    B --> P[Prisma ORM]
    P --> D[(PostgreSQL<br/>Render)]
```

The backend is a **modular monolith**: one NestJS application with separate modules for auth, users, BMUs, applications and admin. Microservices would add cost and complexity the project does not need yet.

```
api/        NestJS API, Prisma schema, migrations, seed, tests
client/     React single-page app
docs/       Engineering decisions
.github/    CI workflow (build and tests on every push)
```

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Backend | NestJS 10, TypeScript, REST |
| Database | PostgreSQL, Prisma ORM |
| Authentication | JWT access tokens, rotating refresh tokens, bcrypt |
| Testing | Jest, Supertest |
| Hosting | Render (web service, static site, PostgreSQL) |
| Tooling | Git, GitHub Actions, Docker Compose for local database |

## Security

- Passwords hashed with bcrypt (cost 12) and never returned in any response.
- Access tokens expire after 15 minutes. Refresh tokens are stored hashed, rotate on every use, and are revoked on sign out or suspension.
- Role-based access control is enforced on the server. Hiding a button in the interface is never relied on for security.
- Input is validated with DTOs. Unknown fields are rejected.
- Rate limiting on sign in and registration, Helmet security headers, and a CORS allow-list.
- Secrets live in environment variables and are never committed.

## Testing

| Suite | Count | What it proves |
| --- | --- | --- |
| Unit tests | 5 | Status transitions: legal moves, terminal states, no moving backwards |
| End-to-end tests | 8 | Registration and sign in, hidden password hash, rejection of unknown fields, role enforcement, application submission, 404 for other fishers' applications, verified-guarantor rule with single approval, reason required to reject |

```bash
cd api
npm test            # unit tests
npm run test:e2e    # needs a migrated and seeded database
```

GitHub Actions runs the build and both suites on every push.

## Run it locally

Requirements: Node 20 or newer and Docker.

```bash
docker compose up -d                  # PostgreSQL

cd api
cp .env.example .env                  # set JWT_SECRET and SEED_ADMIN_PASSWORD
npm install
npx prisma migrate dev --name init
npm run prisma:seed                   # creates the admin and demo BMUs
npm run start:dev                     # http://localhost:3000/api/v1/health

cd ../client
cp .env.example .env
npm install
npm run dev                           # http://localhost:5173
```

Sign in as the seeded admin with the email and password you set in `api/.env`. Register a fisher through the app. See [DEPLOYMENT.md](DEPLOYMENT.md) for hosting.

### Try it in three minutes

1. Register as a fisher and submit an application with a guarantor.
2. In a private window, sign in as admin using the demo login above. Open the application, start the review, and mark the guarantor verified.
3. Approve it. Go back to the fisher window and reload: the tracker is complete and a notification is waiting.

## API summary

Base URL `/api/v1`. Everything except `auth/*`, `bmus` and `health` needs `Authorization: Bearer <token>`.

| Method | Path | Role | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/register`, `/auth/login` | public | Create account, sign in |
| POST | `/auth/refresh`, `/auth/logout` | public | Rotate or revoke tokens |
| GET | `/auth/me`, `/users/me` | any | Current profile |
| PATCH | `/users/me` | any | Update profile |
| GET | `/bmus` | public | BMU directory |
| POST | `/applications` | fisher | Submit application with guarantor |
| GET | `/applications/my`, `/applications/my/summary` | fisher | History and dashboard counts |
| GET | `/applications/:id` | owner or admin | Details |
| POST | `/applications/:id/withdraw` | fisher | Withdraw an open application |
| GET | `/admin/dashboard` | admin | Summary statistics |
| GET | `/admin/applications` | admin | Review queue |
| PATCH | `/admin/applications/:id/review` | admin | Start review |
| PATCH | `/admin/applications/:id/decision` | admin | Approve or reject |
| PATCH | `/admin/guarantors/:id/verify` | admin | Verify a guarantor |
| GET, PATCH | `/admin/users`, `/admin/users/:id/status` | admin | Fisher management |
| POST, PATCH | `/admin/bmus`, `/admin/bmus/:id` | admin | BMU management |

## Limitations

Being honest about what this is today:

- It records, routes and decides applications. **It does not lend or move money.** Real lending needs an institutional partner, authorization and regulatory compliance.
- Guarantor verification is a manual phone check by an administrator.
- The seeded BMUs are demo records. A real launch needs verified BMU registration data.
- Sign in tokens are kept in browser storage, which suits a demonstration. A production release should move to httpOnly cookies.
- Handling guarantor data properly under the Kenya Data Protection Act needs a data protection impact assessment, retention rules and a named data controller.
- Free hosting sleeps when idle.

## Roadmap

Ideas for taking this from a working foundation to something fishers can rely on every day:

1. **M-PESA integration** through the Safaricom Daraja API for disbursement and repayments.
2. **Seasonal repayment plans** that follow the fishing calendar, with lighter payments in lean months.
3. **SMS and USSD access**, so a fisher with a basic phone can apply and check status without data or a smartphone.
4. **Swahili interface**, and voice-friendly screens for fishers with low literacy.
5. **BMU self-service verification**, where BMU officials confirm their own members and guarantors in the app.
6. **Mobile-first, offline-friendly** forms that save on the beach and sync when there is signal.
7. **Repayment history as a trust record** that helps good borrowers qualify for larger amounts over time.
8. **Equipment catalogue with approved suppliers**, so financing goes to legal, compliant gear.
9. **Fisheries advisory with safety controls** for weather and responsible fishing.

## Impact

| Goal | How Ujima Bahari contributes |
| --- | --- |
| SDG 1: No Poverty | Opens a route to financing for people without collateral |
| SDG 8: Decent Work and Economic Growth | Helps fishers keep their equipment working and their income stable |
| SDG 14: Life Below Water | Directs financing toward legal, responsible fishing gear |


## How I built it (solo workflow)

- **Planning:** Split the work into milestones: database and auth, applications and guarantor rules, admin review flow, frontend screens, tests and CI, deployment.
- **Branching:** Feature branches merged into `main` through pull requests.
- **Quality gates:** GitHub Actions runs the build, unit tests and e2e tests on every push.
- **Review:** With no teammates, I reviewed each diff myself before merging.

### Challenges and lessons learned

- Free hosting sleeps when idle, so I documented the cold start instead of hiding it.
- Deploying to Render meant configuring environment variables, CORS and database migrations separately for the API and the static site.
- I would add M-PESA and USSD first, because that is where fishers would actually use it.


## Documentation

- [DEPLOYMENT.md](DEPLOYMENT.md): how the app is hosted
- [CONTRIBUTIONS.md](CONTRIBUTIONS.md): branching, commits and standards
- [docs/decisions.md](docs/decisions.md): engineering decisions and the reasons for them


## Author

**BRIAN NYAKUNDI** ([B-m2005](https://github.com/B-m2005)), PLP Software Engineering, [cohort].
Contact: [email or LinkedIn].

Built solo as a capstone to show how software can address a real financial barrier facing small-scale fishing communities in Kenya.
