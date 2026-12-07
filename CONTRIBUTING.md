# Contributing to Workbase

Thanks for helping improve Workbase. Keep changes focused and explain user-visible behavior in the pull request.

## Development setup

1. Install Node.js 20.9+, npm, and Docker Desktop.
2. Copy `.env.example` to `.env` and set a private `BETTER_AUTH_SECRET`.
3. Run `docker compose up --build`.
4. Make changes on a feature branch and keep tenant checks server-side for every protected resource operation.

## Before opening a pull request

- Run `npm run lint` and `npm run build` for application changes.
- Keep schema changes in Prisma migrations and update SQL bootstrap files when needed.
- Never commit `.env`, passwords, tokens, or real user data.
- Describe the change, how it was checked, and any migration or deployment impact.

## Code conventions

- Use TypeScript for application code and Romanian diacritics in Romanian UI copy.
- Keep the product name written as **Workbase** in user-facing text.
- Keep frontend, server, and tenant authorization boundaries explicit.
- Respect the existing responsive layouts and light/dark themes.
