# Workbase

**One workspace. Everything in sync.** Workbase is a multi-tenant productivity workspace for teams to organize projects, tasks, and collaboration. This repository contains the Next.js SaaS application, a MySQL-backed local setup, and a responsive Romanian/English microsite.

[![CI](https://github.com/stefanutm/workbase/actions/workflows/ci.yml/badge.svg)](https://github.com/stefanutm/workbase/actions/workflows/ci.yml)
[![Deploy static frontend](https://github.com/stefanutm/workbase/actions/workflows/pages.yml/badge.svg)](https://github.com/stefanutm/workbase/actions/workflows/pages.yml)

## Features

- Email/password authentication and user profiles with Better Auth.
- Multiple workspaces with roles and server-side tenant membership checks.
- Projects, tasks, priorities, assignments, and a Kanban workflow.
- Light and dark themes with Inter typography.
- Responsive HTML/CSS/JavaScript microsite with Romanian and English translations.
- A no-account interactive frontend demo at `website/demo.html`.
- A PHP contact form with server-side validation and MySQL persistence for local hosting.

## Tech stack

Next.js App Router, React, TypeScript, Tailwind CSS 4, Prisma, MySQL 8.4, Better Auth, PHP, and Docker Compose.

## Run locally

Requirements: Node.js 20.9+, npm, and Docker Desktop.

Copy the example environment file and set a private random secret of at least 32 characters for `BETTER_AUTH_SECRET`:

```bash
cp .env.example .env
```

Start the application, MySQL, and PHP microsite:

```bash
docker compose up --build
```

- SaaS application: <http://localhost:3000>
- HTML/PHP microsite: <http://localhost:8080>
- No-account interactive demo: <http://localhost:3000/demo>

To run Next.js without Docker, configure MySQL and the variables in `.env`, then run `npm install`, `npm run db:generate`, and `npm run dev`.

## Repository layout

```text
src/                  Next.js application and server code
prisma/               Prisma schema and versioned migrations
sql/database.sql      Complete MySQL bootstrap snapshot
website/              HTML/CSS/JavaScript microsite and PHP contact form
.github/workflows/    CI and static GitHub Pages deployment
docker-compose.yml    Local Next.js, MySQL, and PHP services
```

## GitHub Pages

The `pages.yml` workflow publishes the static frontend from `website/` on every push to `master`; it can also be started manually. GitHub Pages serves static files only, so the PHP/MySQL contact handler and server-side Next.js application are excluded. The static contact page uses browser validation and opens the visitor's email application. The hosted demo is a frontend-only prototype and stores its sample tasks in the visitor's browser.

The expected Pages URL is <https://stefanutm.github.io/workbase/>. The CI workflow runs ESLint and builds the Next.js application on pushes and pull requests to `master`.

## Database

`sql/database.sql` creates the `workbase` database and all tables, indexes, enums, foreign keys, and the microsite contact submissions table required by the current Prisma schema. It is intended for bootstrapping a new, empty MySQL 8.0+ database. Docker Compose mounts it into MySQL's initialization directory; MySQL runs those scripts only when its data directory is first initialized.

For application upgrades, use the versioned Prisma migrations in `prisma/migrations/`. `prisma/schema.prisma` is the source of truth for the application schema.

## Contributing and security

See [CONTRIBUTING.md](CONTRIBUTING.md) for development conventions and [SECURITY.md](SECURITY.md) for reporting vulnerabilities. Never commit `.env`, passwords, API keys, or real user data. Local environment files are ignored by Git; `.env.example` is safe to commit.

## License

Workbase is released under the MIT License. See [LICENSE](LICENSE).
