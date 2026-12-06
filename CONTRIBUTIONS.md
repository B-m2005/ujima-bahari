# Contributions

Ujima Bahari was built solo by BRIAN NYAKUNDI. This file records what I built and how I worked.

## BRIAN NYAKUNDI (GitHub: [B-m2005](https://github.com/B-m2005))

**Role:** Solo developer: project lead, backend, frontend, QA and deployment

**Problem and product**
- Identified the problem: small-scale fishers in Mombasa and elsewhere in Kenya cannot finance legal equipment because they lack collateral and have seasonal income.
- Defined the solution: financing applications backed by a Beach Management Unit guarantor, reviewed and decided by an administrator.
- Wrote the project blueprint and the system architecture and design document.

**Backend (`api/`)**
- Authentication with 15-minute access tokens and rotating, hashed refresh tokens
- Application lifecycle, guarantor consent and verification, and approve/reject rules
- BMU and fisher management, notifications and audit log
- Prisma schema and migrations

**Frontend (`client/`)**
- Fisher dashboard, application form and progress tracker
- Administrator overview, review and management screens

**Testing**
- Unit tests for status transitions; end-to-end tests for auth, role enforcement, the guarantor rule, single approval and rejection reasons


**Deployment and documentation**
- Deployed the database, API and client on Render and resolved the issues recorded in `DEPLOYMENT.md`.
- Wrote `README.md`, `DEPLOYMENT.md` and this file.

**Tools and assistance**
- Built with NestJS, Prisma, React, Tailwind, GitHub Actions and Render.
- Used Claude as an AI assistant for planning, debugging and writing documentation. I reviewed, tested and can explain the code I submitted.


**Where to see this work:**... https://github.com/B-m2005/ujima-bahari/commits/main
---

## Working agreements

### Branching
- `main` is always deployable.
- Worked solo with small, focused commits to `main`.


### Commits
Conventional style, for example `feat(applications): require verified guarantor before approval`. Types: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`.

### Pull requests
- Small and focused. CI must pass: API build, unit tests, end-to-end tests and client build.
- Schema changes include the Prisma migration.

### Standards
- Validate every input with a DTO. Enforce authorization on the server.
- Never commit secrets.
- Add a test for each business rule.
- Write plain, specific user-facing text. Errors say what went wrong and what to do.

### Not buit yet
**Not built yet:** M-PESA disbursement, SMS/USSD access and a Swahili interface. 