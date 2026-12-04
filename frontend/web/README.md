# Cycle Care / Safe Path Web Client (`@safe-path/web`)

## Overview

- **Disguise Entry:** Opens as **Cycle Care**, a Gregorian & 13-month Ethiopian period and cycle tracker.
- **Dual-PIN Access (`src/lib/pinCrypto.ts`):**
  - First-run setup requires selecting a language and setting two distinct 4–6 digit passcodes (rejecting repeated digits like `1111` or sequences like `1234`):
    1. **Protected Passcode (Safe PIN):** Opens the private **Safe Path** support area (`Help Chat`, `Care (72h)`, `Support`, `More`).
    2. **Diary Passcode (Face / Duress PIN):** Opens a harmless **My Diary** writing page (`src/disguise/DiaryDecoy.tsx`).
  - Both PINs are hashed in the browser with Web Crypto **PBKDF2-SHA256** (150,000 iterations, random 16-byte salt per PIN). Plain PINs are never stored in `localStorage`.
  - Every unlock attempt evaluates both hashes in parallel using a constant-time byte comparison (`constantTimeEqual`) and normalized delay.
- **No Automatic Alerts:** The app never sends alerts, calls, or background reports automatically.

## Known Limits

- **Physical observation & shared knowledge:** Does not help if an abuser knows how the app works or watches her type or tap her passcode.
- **Device & browser traces:** Quick exit or opening the diary decoy returns/switches the view, **but does not erase phone/browser history, OS records, or keyboard caches**.

## 60-Second Demo Script

1. Open the app (`pnpm dev` → `http://localhost:5173`). On first run, choose a language, enter a **Protected Passcode** (e.g. `2580`, confirmed), and a **Diary Passcode** (e.g. `7391`, confirmed).
2. On the **Cycle Care** calendar, tap days `2`, `5`, `8`, `10` (day 10 = `0`) or type `2580` on your keyboard → opens the **Safe Path** protected area (starts with the 72h timing check and **Help Chat**).
3. Click **Exit** (or press `Esc`) to return immediately to the calendar.
4. On the calendar, tap days `7`, `3`, `9`, `1` (or type `7391`) → opens the harmless **My Diary** decoy page where notes can be written and saved locally.
5. Re-enter with the Protected Passcode and open **More → Reset PINs and settings** to clear both PIN hashes and re-run setup.
