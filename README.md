# Safe Path

Safe Path is a discreet, mobile-first web prototype for the BRUH-Enat Women's Tech Innovation Hackathon 2026 (Track 1: Reporting GBV & Accessing Support), disguised publicly as a neutral calculator app called **Calc Plus**. **Disclaimer:** This is an early hackathon prototype that uses synthetic data only; it is not monitored, cannot dispatch emergency or institutional help, and does not provide legal or clinical advice.

## Prerequisites

- **Node.js 20 LTS** (see `.nvmrc`)
- **Corepack / pnpm** (`pnpm@10.34.9`, pinned in `package.json`)
- **Docker** (for local PostgreSQL 16 via `docker-compose.yml`)

## Quick Start

```bash
corepack enable
pnpm install
cp .env.example .env
docker compose up -d
pnpm dev
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

## Repository Map

| Path               | Purpose                                                                       |
| ------------------ | ----------------------------------------------------------------------------- |
| `frontend/web`     | Disguised survivor-facing PWA (`Calc Plus` shell + lazy protected app chunk)  |
| `frontend/portal`  | Institution portal (`SYNTHETIC DEMO` placeholder)                             |
| `backend`          | Fastify API server (`/api/v1`), plugins, Drizzle config, modules              |
| `packages/shared`  | Shared Zod schemas, enums, and constants                                      |
| `packages/nlp`     | On-device and server-side text normalization, classification, and redaction   |
| `packages/content` | Curated support content JSONs and locale files (`en`, `am`, `om`, `ti`)       |
| `packages/ui`      | Design tokens, Tailwind preset, theme provider, shared UI components          |
| `scripts/`         | Build guards (`check-palette`, `check-disguise-bundle`) and synthetic seeders |
| `e2e/`             | Playwright end-to-end tests (`golden-path`, `safety`, `a11y`, smoke test)     |
| `docs/`            | Architecture, threat model, responsible AI, setup, and limitations docs       |

## Ownership

| Team Member | Area                                                                                                      | Reviewer | Backup |
| ----------- | --------------------------------------------------------------------------------------------------------- | -------- | ------ |
| Jemmy       | Platform & Backend (`backend`, `packages/shared`, root config, CI, `frontend/portal` with Sosi)           | Elsa     | Sosena |
| Elsa        | Security & Client Core (`frontend/web/src/disguise` with Sosi, `crypto`, `quickExit`, `e2e`, safety docs) | Jemmy    | Jemmy  |
| Sosena      | AI, Language & Content (`packages/content`, `packages/nlp`, `backend` AI/LLM, AI/language docs)           | Sosi     | Jemmy  |
| Sosi        | Experience & Design (`packages/ui`, `frontend/web/src/app` with Elsa, `frontend/portal` with Jemmy)       | Sosena   | Sosena |

## Scripts

| Script                | Description                                                       |
| --------------------- | ----------------------------------------------------------------- |
| `pnpm dev`            | Run `web`, `portal`, and `api` concurrently in dev mode           |
| `pnpm dev:web`        | Run only `frontend/web`                                           |
| `pnpm dev:portal`     | Run only `frontend/portal`                                        |
| `pnpm dev:api`        | Run only `backend`                                                |
| `pnpm build`          | Build all workspace packages and apps                             |
| `pnpm lint`           | Run ESLint across the repository                                  |
| `pnpm format`         | Format files with Prettier                                        |
| `pnpm typecheck`      | Run TypeScript strict type checking across workspaces and scripts |
| `pnpm test`           | Run Vitest unit tests across all packages and apps                |
| `pnpm e2e`            | Run Playwright end-to-end tests                                   |
| `pnpm check:palette`  | Run palette guard check (stub)                                    |
| `pnpm check:disguise` | Run disguise entry-bundle guard check (stub)                      |
| `pnpm seed`           | Run synthetic seed script (stub)                                  |
| `pnpm eval`           | Run NLP evaluation harness (stub)                                 |
| `pnpm audit`          | Run `pnpm audit --audit-level high`                               |
| `pnpm gitleaks`       | Run `gitleaks` secret scan locally                                |
