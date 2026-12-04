# Architecture

## Monorepo Layers

1. **Client Disguise & Protected App (`frontend/web`)**: Opens as a neutral calculator entry shell (`Calc Plus`). The protected app lives under `src/app` and will be lazy-loaded into a separate chunk with an in-memory router (`MemoryRouter`) after unlock.
2. **Institution Portal (`frontend/portal`)**: Desktop-first React application for synthetic institutional workflows.
3. **API (`backend`)**: Fastify v5 server under `/api/v1` with Zod validation, Helmet CSP, CORS allowlist, rate limiting, central safe error handling, and Pino log redaction.
4. **Shared Contracts (`packages/shared`)**: Zod schemas, enums, and constants shared across `web`, `portal`, and `api`.
5. **Domain Packages (`packages/nlp`, `packages/content`, `packages/ui`)**: Language processing, curated content/locales, and design tokens/UI primitives.

## Component Status

| Capability                                       | Status   | Notes                                                          |
| ------------------------------------------------ | -------- | -------------------------------------------------------------- |
| `GET /api/v1/health`                             | **Real** | Validates and returns `{"status":"ok"}`                        |
| Calc Plus disguise & unlock                      | Planned  | Stubbed in `frontend/web/src/disguise`                         |
| Quick exit, auto-lock, lockout, wipe             | Planned  | Stubbed in `frontend/web/src/lib`                              |
| Client-side encrypted vault (WebCrypto)          | Planned  | Stubbed in `frontend/web/src/lib/crypto`                       |
| Curated support content & locales                | Planned  | Empty JSON placeholders in `packages/content`                  |
| On-device NLP pipeline                           | Planned  | Stubbed in `packages/nlp`                                      |
| Optional LLM classification (`AI_ENABLED=false`) | Planned  | Stubbed in `backend/src/modules/ai` and `lib/llm`              |
| PostgreSQL persistence & Drizzle schema          | Planned  | `drizzle.config.ts` wired; `db/schema.ts` is TODO              |
| Synthetic directory (`services`)                 | Planned  | Stubbed in `backend/src/modules/services`                      |
| Passports, referrals, capacity, gaps, audit      | Planned  | Stubbed in `backend/src/modules`                               |
| Staff auth & portal workflows                    | Planned  | Stubbed in `backend/src/modules/staffAuth` & `frontend/portal` |
| USSD / SMS / alerts / receipts                   | Planned  | Stubbed in `backend/src/modules`                               |
