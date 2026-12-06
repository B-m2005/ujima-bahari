# Contributions

One entry per team member, describing what they personally built. Replace the bracketed text with your own words, and keep it accurate: reviewers compare it with the commit history.

## [Your full name] (GitHub: [B-m2005](https://github.com/B-m2005))

**Role:** [for example, project lead and full-stack developer]

**Problem and product**
- Identified the problem: small-scale fishers in Mombasa and elsewhere in Kenya cannot finance legal equipment because they lack collateral and have seasonal income.
- Defined the solution: financing applications backed by a Beach Management Unit guarantor, reviewed and decided by an administrator.
- Wrote the project blueprint and the system architecture and design document.

**Backend (`api/`)**
- [Authentication with access and rotating refresh tokens]
- [Application lifecycle, guarantor verification and decision rules]
- [BMU and fisher management, notifications, audit log]
- [Prisma schema and migrations]

**Frontend (`client/`)**
- [Fisher dashboard, application form and progress tracker]
- [Administrator overview, review and management screens]

**Testing**
- [Unit tests for status transitions and approval rules; end-to-end tests for the main flows]

**Deployment and documentation**
- Deployed the database, API and client on Render and resolved the issues recorded in `DEPLOYMENT.md`.
- Wrote `README.md`, `DEPLOYMENT.md` and this file.

**Tools and assistance**
- [State the tools you used, including any AI assistant such as Claude, and how. Follow your course's rules on disclosing AI assistance.]

**Where to see this work:** [link to your commits, for example https://github.com/B-m2005/ujima-bahari/commits/main]

---

## Working agreements

### Branching
- `main` is always deployable.
- Feature branches: `feat/<name>`, `fix/<name>`, `docs/<name>`. Merge by pull request.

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
