# Contributing

## Branching

- `main`: always deployable. Protected; merge by pull request only.
- `develop`: integration branch.
- Feature branches from `develop`: `feat/<short-name>`, `fix/<short-name>`, `docs/<short-name>`.

## Commits

Conventional style: `feat(applications): require verified guarantor before approval`. Types: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`.

## Pull requests

- Keep them small and focused on one change.
- CI must pass: API build, unit tests, e2e tests, client build.
- Describe what changed and how you tested it. Add screenshots for UI changes.
- Schema changes include the Prisma migration.

## Standards

- Validate every input with a DTO. Never trust the client.
- Authorization is enforced in the API. Hiding a button is not security.
- Never commit secrets. Use `.env` locally and platform variables in production.
- Add a test for each business rule you introduce.
- Write plain, specific user-facing text. Errors say what went wrong and what to do.

## Decisions

Record significant engineering decisions in `docs/decisions.md` with context, the decision and its consequences.
