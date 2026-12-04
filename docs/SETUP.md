# Local Setup Guide

## Clean-Clone Steps

1. Ensure **Node.js 20 LTS** (matching `.nvmrc`) and **Docker** are installed.
2. Enable Corepack so `pnpm` uses the pinned version (`pnpm@10.34.9`):
   ```bash
   corepack enable
   ```
3. Install dependencies:
   ```bash
   pnpm install --frozen-lockfile
   ```
4. Copy the example environment file:
   - macOS / Linux: `cp .env.example .env`
   - Windows PowerShell: `Copy-Item .env.example .env`
5. Start PostgreSQL 16 locally:
   ```bash
   docker compose up -d
   ```
6. Start all apps (`web`, `portal`, `api`) in development mode:
   ```bash
   pnpm dev
   ```
7. Verify the API health endpoint and web shell:
   - API health: `GET http://127.0.0.1:3001/api/v1/health` -> `{"status":"ok"}`
   - Web shell: `http://localhost:5173` (page title: `Calc Plus`)
   - Portal placeholder: `http://localhost:5174`

## Environment Variables

| Variable            | Default / Example                                                               | Required              | Description                                                                   |
| ------------------- | ------------------------------------------------------------------------------- | --------------------- | ----------------------------------------------------------------------------- |
| `PORT`              | `3001`                                                                          | Yes (default `3001`)  | Port the Fastify API listens on                                               |
| `LOG_LEVEL`         | `info`                                                                          | Yes (default `info`)  | Pino log level (`fatal`, `error`, `warn`, `info`, `debug`, `trace`, `silent`) |
| `CORS_ORIGINS`      | `http://localhost:5173,http://localhost:5174`                                   | Yes                   | Comma-separated allowlist of origins for CORS                                 |
| `POSTGRES_PORT`     | `5432`                                                                          | Local Docker          | Host port bound on `127.0.0.1` for local Docker PostgreSQL                    |
| `POSTGRES_USER`     | `safepath_dev`                                                                  | Local Docker          | PostgreSQL username for local `docker-compose.yml`                            |
| `POSTGRES_PASSWORD` | `safepath_dev_local_only`                                                       | Local Docker          | PostgreSQL password placeholder for local `docker-compose.yml`                |
| `POSTGRES_DB`       | `safepath_dev`                                                                  | Local Docker          | PostgreSQL database name for local `docker-compose.yml`                       |
| `DATABASE_URL`      | `postgresql://safepath_dev:safepath_dev_local_only@127.0.0.1:5432/safepath_dev` | Yes                   | PostgreSQL connection string used by API and `drizzle.config.ts`              |
| `AI_ENABLED`        | `false`                                                                         | Yes (default `false`) | Feature flag for optional LLM classification (`false` by default)             |
| `AI_MODEL`          | _(blank)_                                                                       | No                    | Model identifier when `AI_ENABLED=true`                                       |
| `ANTHROPIC_API_KEY` | _(blank)_                                                                       | No                    | API key for optional Anthropic gateway when `AI_ENABLED=true`                 |
