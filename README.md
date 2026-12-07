# Workbase

**One workspace. Everything in sync.** Workbase este un produs SaaS pentru organizarea proiectelor, taskurilor și echipelor. Proiectul include aplicația Next.js, o bază MySQL pentru dezvoltare locală și un microsite responsiv, disponibil în română și engleză.

[![CI](https://github.com/stefanutm/workbase/actions/workflows/ci.yml/badge.svg)](https://github.com/stefanutm/workbase/actions/workflows/ci.yml)
[![Deploy static frontend](https://github.com/stefanutm/workbase/actions/workflows/pages.yml/badge.svg)](https://github.com/stefanutm/workbase/actions/workflows/pages.yml)

## Funcționalități

- Autentificare și profil de utilizator prin Better Auth.
- Mai multe workspace-uri, roluri și verificări server-side pentru separarea tenant-urilor.
- Proiecte, taskuri, priorități, asignări și workflow Kanban.
- Interfață cu temă light/dark și fontul Inter.
- Microsite HTML/CSS/JavaScript responsiv, cu pagini Acasă, Funcționalități, Despre și Contact.
- Formularul PHP de contact validează datele pe server și salvează în MySQL.

## Tehnologii

Next.js App Router, React, TypeScript, Tailwind CSS 4, Prisma, MySQL 8.4, Better Auth, PHP și Docker Compose.

## Pornire locală

Ai nevoie de Node.js 20.9+, npm și Docker Desktop.

```bash
cp .env.example .env
```

În `.env`, înlocuiește `BETTER_AUTH_SECRET` cu un secret aleator de cel puțin 32 de caractere, apoi pornește aplicațiile:

```bash
docker compose up --build
```

- SaaS Next.js: <http://localhost:3000>
- Microsite HTML/PHP: <http://localhost:8080>

Pentru pornirea doar a aplicației Next.js, configurează MySQL și variabilele din `.env`, apoi rulează `npm install`, `npm run db:generate` și `npm run dev`.

## Structură

```text
src/                 Aplicația Next.js și codul server-side
prisma/              Schema Prisma și migrările aplicației
sql/                 Scripturi SQL pentru MySQL
website/             Microsite-ul HTML/CSS/JavaScript și formularul PHP
.github/workflows/   CI și publicarea frontend-ului static
docker-compose.yml   Mediu local cu Next.js, MySQL și PHP
```

## GitHub Pages

Workflow-ul `pages.yml` publică automat microsite-ul static din `website/` la fiecare push pe `master` și poate fi pornit manual. GitHub Pages găzduiește doar frontend-ul static: formularul PHP/MySQL și aplicația Next.js server-side nu sunt incluse în Pages și rulează local prin Docker Compose. CI verifică lint-ul și compilarea aplicației Next.js la push și pull request.

După primul deploy, activează **Settings → Pages → Build and deployment → GitHub Actions**. URL-ul Pages va fi `https://stefanutm.github.io/workbase/`.

## Baza de date

Schema aplicației este în `prisma/schema.prisma`, iar migrările Prisma în `prisma/migrations/`. Tabelul formularului microsite-ului este definit în `sql/contact_submissions.sql` și montat automat de Docker Compose la inițializarea MySQL.

## Contribuții și securitate

Vezi [CONTRIBUTING.md](CONTRIBUTING.md) pentru convenții și [SECURITY.md](SECURITY.md) pentru raportarea vulnerabilităților. Nu comite niciodată `.env`, parole sau chei API; `.env*` este ignorat de Git.

## Licență

Workbase este distribuit sub licența MIT. Vezi [LICENSE](LICENSE).

