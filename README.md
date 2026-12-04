# Safe Path — Privacy-First GBV Support & Referral Platform (Ethiopia)

**Safe Path** is a survivor-centered, privacy-first support, triage, and institutional referral web platform built for the **BRUH-Enat Women's Tech Innovation Hackathon 2026 (Ethiopia)**. Publicly disguised as a dual Gregorian + 13-month Ethiopian period/cycle calendar (**Cycle Care**), the protected workspace opens only when the user enters her private passcode, while a separate duress passcode opens a harmless personal diary (**My Diary**).

> **Important Prototype Disclaimer:** Safe Path uses synthetic institutional fixtures alongside curated Ethiopian public support directories (`7711`, EWLA `+251 11 550 8394`, Police `991`). It never sends automatic alerts, notifications, or GPS telemetry without explicit user action, and it is not a replacement for emergency dispatch, medical care, or legal counsel.

---

## Table of Contents

1. [Every Feature in Detail](#every-feature-in-detail)
2. [Repository & Architecture Map](#repository--architecture-map)
3. [Quick Start (Local Development)](#quick-start-local-development)
4. [Environment Variables Reference](#environment-variables-reference)
5. [Multilingual Translation & Voice Prompt Pipeline](#multilingual-translation--voice-prompt-pipeline)
6. [Security, Privacy & Known Limitations](#security-privacy--known-limitations)
7. [Scripts & Verification Commands](#scripts--verification-commands)

---

## Every Feature in Detail

### 1. Disguised Entry — Cycle Care Calendar & Dual-PIN Unlock (`frontend/web/src/disguise`)

- **Neutral Cycle Care Shell (`EthCalendar/CycleApp.tsx`):**
  - Displays a live **Gregorian + 13-month Ethiopian Calendar** (`Ethiopic.ts` conversion), predicted fertile/period windows, and a daily mood/symptom tracker panel.
  - Designed to raise zero suspicion: neutral sage/cream or synced Night theme (`cycle_theme`), no exposed language toggle on the top bar, and a discreet top-left **"I am an organization entity"** switch for partner staff.
- **First-Run Setup (`src/main.tsx`):**
  - Asks for preferred language (`en`, `am`, `om`, `ti`), a **Protected Passcode** (4–6 digits, confirmed twice), and a distinct **Diary (Duress) Passcode** (4–6 digits, confirmed twice).
  - Rejects weak sequences (`1234`, `4321`) and repeated digits (`1111`).
- **Dual Keypad & Keyboard Entry (`src/lib/pinCrypto.ts`):**
  - Calendar day buttons `1–9` (`day 10 = 0`) OR direct keyboard number entry (`0–9`, `Backspace`, `Enter`) act as the stealth PIN pad.
  - Both passcodes are hashed locally using Web Crypto **PBKDF2-SHA256** (150,000 iterations, random 16-byte salt per PIN). Plaintext PINs are never saved in `localStorage`.
  - Every unlock check runs **both comparisons** with constant-time byte comparison (`constantTimeEqual`) and matched timing so timing cannot distinguish Safe vs. Diary entry.
- **Harmless Decoy Diary (`src/disguise/DiaryDecoy.tsx`):**
  - Entering the Diary passcode opens a calm **My Diary** journal page synced with Light/Night theme where personal notes can be written and stored locally, giving plausible deniability under coercion.

### 2. AI Help Chat, Silent Location & Ethiopian Nearest Center (`frontend/web/src/app/helper/HelperPage.tsx`)

- **Immediate 72-Hour Timing Gate:** Upon unlocking the protected space, an optional timing modal checks whether an incident occurred within 72 hours (`No — within 72 hours`, `Yes — more than 72 hours`, or `Skip for now`) to prioritize emergency PEP & medical guidance without blocking access.
- **Ethiopia-Contextual Conversational AI (`@safe-path/nlp`):**
  - Understands both English and Amharic (`Ge'ez` script) locally on-device with natural, calm, non-judgmental responses and quick starter chips.
  - Recognizes urgent safety risks, 72-hour medical needs, and digital stalking/account compromise.
- **Silent Approximate Location & Nearest Center Detection (`data/ethiopiaSupport.ts`):**
  - Silently reads browser geolocation (when permitted, falling back silently to `Africa/Addis_Ababa` timezone detection without nagging or prompting in chat).
  - Dynamically identifies the user's **nearest Ethiopian One-Stop Center and callable helpline** (e.g., _Hawassa University Hospital One-Stop Center_, _Adama Hospital Medical College One-Stop Center_, _Felege Hiwot & Tibebe Ghion_, _Gandhi Memorial Hospital One-Stop Center_, _KMG Ethiopia_) and highlights it as **"Nearest to you"** right in the sidebar (`~X km`), AI responses, and structured report.
- **Confidential Report Preparation & One-Click Passport Handoff:**
  - After talking, the assistant offers to prepare a structured confidential summary (`date`, `timing`, `detected location`, `needs`, `nearest Ethiopian contacts`) that the user can **Copy**, **Download (.txt)**, or route into an encrypted **Tell-Once Passport**.

### 3. Guided Care (72-Hour Emergency Guide) (`frontend/web/src/app/care/CarePage.tsx`)

- **Action-First 72h Layout:** Presents calm, scannable checklists prioritized by medical urgency:
  1. **Before you wash** (evidence & comfort guidance without pressure)
  2. **Within 72 hours** (HIV PEP window & emergency medical prophylaxis)
  3. **Within 120 hours** (emergency contraception & STI prevention)
  4. **At the One-Stop Center** (what to expect, free confidential exam without police-first mandate)
- **Interactive Local Checklist & Private Reminders:** Progress checkboxes and optional reminder cards remain strictly local (`cycle_care_reminders_v1`).

### 4. Ethiopia Support & One-Stop Centers Directory (`frontend/web/src/app/directory/DirectoryPage.tsx`)

- Lists verified national helplines (`7711` EWLA National Toll-Free Helpline, Ministry of Women & Social Affairs `+251 11 552 8394`, Police `991`), hospital One-Stop Centers across Ethiopia (_Gandhi Memorial_, _Menelik II_, _Tirunesh Beijing_, _Adama_, _Hawassa_, _Bahir Dar_), and women/girls support organizations (_AWSAD_, _OPRIFS_, _FGAE_, _KMG Ethiopia_, _EWLA Legal Aid_, _Setaweet_).
- Automatically sorts the **nearest One-Stop Center** to the top with a **`Nearest to <City>`** badge.
- Supports category pills (`All in Ethiopia`, `One-Stop Centers`, `Girls & Women Support`, `Toll-Free & Helplines`), regional filter dropdown, live API capacity sync badges (`LIVE CAPACITY SYNCED` / `OFFLINE FALLBACK`), direct `tel:` links, Amharic details expanders, and **`Send encrypted report →`** passport handoff.

### 5. Picture-Only Low-Literacy Mode & Multilingual Voice Prompts (`frontend/web/src/app/picture`, `AudioPlayer.tsx`)

- **Picture-Only Toggle & In-Memory Language Selector:**
  - Toggled from the protected header eye button (**Picture mode**). Language selection (`am` Amharic, `om` Afaan Oromoo, `ti` Tigrinya, `en` English) lives strictly in React memory (`useState`), never written to cookies or `localStorage`.
  - Shows 6 high-contrast visual icon choices (`I'm in danger now`, `I need a doctor`, `I need legal help`, `I need a safe place`, `I need money or transport`, `I want to talk to someone`).
- **Safety-First Voice Prompt Player (`src/app/components/AudioPlayer.tsx`):**
  - **Zero autoplay** (`preload="none"`); audio loads and plays only on explicit button press.
  - Displays a quiet-volume reminder (_"Keep volume low: Sound may be heard by others nearby."_).
  - Supports **Play / Pause / Replay**, **`0.75x` / `1x` speed**, per-segment playback + **Play all** sequence mode, collapsible transcript, **`draft voice` / `draft recording`** and footer **`Draft translation: not yet reviewed by a native speaker.`** notices on unreviewed items, automatic pause on tab switch (`visibilitychange`), immediate playback stop on Quick Exit / unmount, and automatic readable transcript fallback when offline or audio is missing.

### 6. Tell-Once Encrypted Passport, Private Vault & Security Tools (`frontend/web/src/app`)

- **Tell-Once Passport (`passport/PassportPage.tsx` & `lib/crypto/passportCrypto.ts`):**
  - Encrypts a survivor's report client-side with Web Crypto AES-256-GCM before upload (`POST /api/v1/passports`); the decryption key stays strictly inside the URL fragment (`#k=...`) or 6-char `CODE#KEY` handoff string—never sent to the backend.
  - Supports real-time encrypted two-way messaging between survivor and receiving organization using the same out-of-band key.
- **Private Encrypted Record Vault (`vault/VaultPage.tsx`):** Stores personal incident notes encrypted locally in IndexedDB/storage (`lib/crypto/vault.ts`).
- **Rights & Digital Safety (`rights/RightsPage.tsx`) & Privacy Wipe (`trust/PrivacyNotice.tsx`):** Practical phone privacy checklists and full client data wipe (`wipeLocalData`).
- **More Tools Settings (`app/index.tsx`):** Unified Settings panel for switching protected UI language, updating the protected calendar passcode, toggling Light/Night theme (`cycle_theme`), opening full-text Voice & Support Cards, or performing a confirmed **Reset PINs and settings**.
- **Quick Exit (`lib/quickExit.ts`, `autoLock.ts`):** Persistent top-corner `Exit` button (plus `Esc` shortcut, coarse-pointer shake-to-exit, and 5-minute idle auto-lock) returns immediately to Cycle Care. Includes clear honest notice: Quick Exit does not erase browser history or OS logs.

### 7. Offline PWA & Zero-Backend Mock Mode (`public/sw.js`, `lib/pictureApi.ts`)

- **Service Worker (`frontend/web/public/sw.js`):** Caches the app shell and static Picture Mode JSON API responses (`/api/v1/picture-options`, `/api/v1/cards`, `/api/v1/audio/manifest`), and caches audio MP3s lazily only after the user presses Play.
- **Mock Mode (`VITE_MOCK_MODE=true`):** Serves all picture cards, options, and audio manifests directly from `@safe-path/content` in the browser with no API server needed.

### 8. Organization Entity Portal (`frontend/portal` & embedded `frontend/web/src/org/mountOrg.tsx`)

- Accessible either standalone (`pnpm dev:portal` on port `5174`) or directly from Cycle Care's discreet **"I am an organization entity"** button.
- **Clean Auth & Registration (`auth/Login.tsx`):** Sign in with email/password + 6-digit TOTP MFA verification, or self-register a new Ethiopian One-Stop Centre, shelter, legal clinic, or psychosocial service (starting as pending admin verification).
- **Role-Tailored Workspaces (`roleConfig.ts`):** Dedicated views and protocols for Clinical Triage Nurse, Safe House Coordinator, Legal Aid Officer, Psychosocial Counsellor, Responder, and Admin:
  - **Intake Desk (`intake/Intake.tsx`):** Redeem 6-char passport codes or `CODE#KEY` handoff strings, decrypt structured reports in-browser, exchange encrypted two-way messages with quick replies, and track active/priority queues.
  - **Warm Referrals (`referrals/Referrals.tsx`):** Refer active passports to partner organizations (prioritized by role needs) and track accept/decline/completed states.
  - **Live Capacity (`capacity/Capacity.tsx`):** Publish real-time desk availability (`available`, `limited`, `full`, `paused`) visible in the survivor directory.
  - **Responder Alerts & k-Anonymized Gaps (`alerts/Alerts.tsx`, `gaps/Gaps.tsx`):** View coarse-region alerts (zero GPS/PII) and demand gap aggregates suppressed below `kMin`.
  - **Admin Desk & Audit Log (`admin/AdminDesk.tsx`, `audit/Audit.tsx`):** Provision staff accounts & rotate TOTP secrets, verify newly registered partner organizations, and audit privacy-preserving event metadata (auto-purged after 7 days).

### 9. Backend APIs (`backend/` + `referral_backend/`)

- **Fastify API Server (`backend/src`, `/api/v1`):**
  - Type-safe Fastify + Zod + Drizzle ORM + PostgreSQL 16 (`SilentRequestLogController` disables request body and IP logging).
  - Modules for `health`, `services`, `passports` (encrypted payloads & two-way messages), `referrals`, `intake`, `alerts`, `gaps`, `receipts` (Ed25519 signed), `staffAuth` (argon2/scrypt + TOTP + RBAC), `admin`, `audit`, `ai`, `ussd`/`sms`, and `pictureAudio` (`GET /picture-options`, `/cards`, `/cards/:id`, `/audio/manifest`, streaming `/audio/:lang/:file` with 7-day `Cache-Control`).
- **Django / DRF Anonymous Referral Tracker Demo (`referral_backend/`):**
  - Standalone Python/DRF prototype for anonymous 24h expiring referral codes (`secrets`-generated 8-char unambiguous alphabet, whitelisted `consented_fields`, forward-only status transitions `PENDING -> RECEIVED -> ACCEPTED -> APPOINTMENT_SET`, indistinguishable 404s, throttling, IP/body zero-logging, OpenAPI `schema.yaml`).

---

## Repository & Architecture Map

| Path               | Purpose                                                                                                                               |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| `frontend/web`     | Disguised `Cycle Care` PWA + lazy-loaded protected support app + embedded org portal launcher                                         |
| `frontend/portal`  | Institutional Organization Portal (can run standalone or embedded inside `frontend/web`)                                              |
| `backend`          | Fastify TypeScript API server (`/api/v1`), PostgreSQL/Drizzle schema, static MP3 streaming                                            |
| `packages/shared`  | Shared Zod schemas (`PictureCardSchema`, `PassportSchema`, `StaffSchema`, etc.), enums, constants                                     |
| `packages/nlp`     | On-device & server English/Amharic classification, crisis detection, and PII redaction                                                |
| `packages/content` | Curated JSON content (`picture-cards.json`, `picture-options.json`, `audio-manifest.json`, `pronunciation.json`)                      |
| `packages/ui`      | Design tokens (`tokens.css`), Tailwind preset, accessible UI primitives                                                               |
| `scripts/`         | Audio generator (`generate-audio.ts`), validator (`audio:check`), disguise/palette build guards                                       |
| `referral_backend` | Standalone Django REST Framework anonymous referral-outcome tracker demo                                                              |
| `docs/`            | `DEMO_SCRIPT.md`, `TRANSLATION_AND_AUDIO.md`, `translation-review-sheet.csv`, `audio-script-sheet.csv`, `SETUP.md`, `THREAT_MODEL.md` |

---

## Quick Start (Local Development)

### Prerequisites

- **Node.js 20+ LTS** (`.nvmrc`)
- **pnpm 10** (`corepack enable`)
- **Docker** (optional — only needed for PostgreSQL when running full `backend` persistence; `frontend/web` works standalone in offline/mock mode)

### 1. Fast Mock-Mode Web Preview (Zero Backend Required)

```bash
corepack enable
pnpm install
pnpm audio:placeholders   # or TTS_PROVIDER=mock npx tsx scripts/generate-audio.ts
pnpm -r build
VITE_MOCK_MODE=true pnpm dev
```

Open `http://localhost:5173`. First-run setup creates your **Protected Passcode** and **Diary Passcode**.

### 2. Full Stack (Web + Organization Portal + Fastify API + Postgres)

```bash
cp .env.example .env      # PowerShell: Copy-Item .env.example .env
docker compose up -d postgres
pnpm seed
pnpm dev:all
```

- Disguised Survivor App & Embedded Org Portal: `http://localhost:5173`
- Standalone Organization Portal: `http://localhost:5174`
- Fastify API Health Check: `http://127.0.0.1:3001/api/v1/health`

---

## Environment Variables Reference

See [.env.example](file:///C:/Users/Windows%2010%20x64/Desktop/cal/calc/.env.example) for placeholders (never commit `.env` or real API keys):

| Variable                | Default / Purpose                                                                           |
| ----------------------- | ------------------------------------------------------------------------------------------- |
| `VITE_MOCK_MODE`        | `true` loads all Picture Mode cards, options & manifests offline with zero backend calls    |
| `PORT` / `CORS_ORIGINS` | Fastify API port (`3001`) and allowed frontend origins                                      |
| `DATABASE_URL`          | PostgreSQL connection string for Drizzle ORM                                                |
| `APP_ENCRYPTION_KEY`    | 32-byte base64 AES key for TOTP secrets at rest                                             |
| `RECEIPT_PRIVATE_KEY`   | Optional Ed25519 key for signed receipts                                                    |
| `AI_ENABLED`            | Optional server classification toggle (`false` by default)                                  |
| `TTS_PROVIDER`          | Voice generator adapter: `mock` (beep MP3s), `manual` (script CSV/MD), or external HTTP TTS |
| `TTS_API_KEY`           | Secret API key read from env for live TTS generation (optional)                             |
| `TTS_BASE_URL`          | Custom TTS HTTP endpoint read from env (no endpoints hardcoded in repo)                     |

---

## Multilingual Translation & Voice Prompt Pipeline

See [docs/TRANSLATION_AND_AUDIO.md](file:///C:/Users/Windows%2010%20x64/Desktop/cal/calc/docs/TRANSLATION_AND_AUDIO.md) for full details:

- Every card segment (`title`, `summary`, `step-*`, `closing`) is tracked in `docs/translation-review-sheet.csv`.
- Priority safety cards (`card-danger-now`, `card-need-doctor`, `card-legal-help`, `card-safe-place`, `card-hotlines`) preserve exact numbers: **7711**, **EWLA +251 11 550 8394**, **Police 991**.
- Phone numbers are expanded digit-by-digit before TTS using [packages/content/pronunciation.json](file:///C:/Users/Windows%2010%20x64/Desktop/cal/calc/packages/content/pronunciation.json).
- Machine translations and TTS clips always remain marked `"draft"` until a native speaker signs off in `docs/translation-review-sheet.csv` and updates `reviewStatus` to `"reviewed"`.

---

## Security, Privacy & Known Limitations

- **Threat Model Constraints:** Disguised passcodes and Quick Exit do not protect against shoulder-surfing, forced unlock when an abuser already knows the mechanism, or OS/browser history logs.
- **Zero-Body / Zero-IP API Logging:** `SilentRequestLogController` omits request bodies and client IPs from logs across Fastify endpoints.
- **Disguise Bundle Isolation:** `pnpm check:disguise` enforces that the neutral initial JS bundle contains zero GBV terminology; protected support UI loads lazily only after Safe PIN verification.
- **No Unreviewed Clinical/Legal AI Fabrication:** Emergency phone numbers (`7711`, `+251 11 550 8394`, `991`), 72h medical steps, and Picture Mode cards come strictly from static JSON files.

---

## Scripts & Verification Commands

| Command                           | Action                                                                        |
| --------------------------------- | ----------------------------------------------------------------------------- |
| `pnpm dev` / `pnpm dev:all`       | Start web app, or web + portal + API together                                 |
| `pnpm build`                      | Build all workspace packages and frontend/backend bundles                     |
| `pnpm typecheck`                  | Strict TypeScript check across all workspaces and scripts                     |
| `pnpm test`                       | Run Vitest suites (`web`, `portal`, `backend`, `nlp`, `shared`)               |
| `pnpm lint` / `pnpm format:check` | ESLint security & style checks + Prettier check                               |
| `pnpm check:palette`              | Guard against off-palette/prohibited colors                                   |
| `pnpm check:disguise`             | Guard that disguised entry bundle exposes zero protected terms                |
| `pnpm audio:generate`             | Generate segment MP3s + `docs/audio-script-sheet.*` + `audio-manifest.json`   |
| `npm run audio:check`             | Audit all expected audio files for missing, empty, silent, or oversized clips |
| `pnpm smoke:picture`              | Smoke-check picture options -> doctor card -> audio/transcript fallback       |
