# AGENTS.md — Project Context & Handoff Guide

This file gives any AI agent or developer full context to continue working cleanly on **tarkov-tracker-web**.

## 1. Product Goals & User Preferences

- **User's core workflow:** Quickly decide *which quests to do first* to (1) unlock maps/story (*Tour* → *Falling Skies* → *The Ticket*), (2) unlock high-value vendor gear/ammo/cases (Ammo Case, Weapon Case, THICC Cases, SICC, Injector Case, meta ammo), (3) maximize XP gain for leveling, and (4) stack raids by map.
- **Toggles & Modes:** `PMC Level` (`1–79`), `PvP / PvE / Seasonal` (each mode has **independent** progression), and `USEC / BEAR`. **Reset Wipe** must let the user reset **one** specific mode without wiping the others.
- **UI Aesthetic:** **Refined Tactical HUD** — dark slate/obsidian (`#0b0d11` / `#12151c` / `#181c25`), crisp typography, Tarkov gold (`#d4b270`) accents, high-contrast dark dropdowns, responsive across desktop (left sidebar + split panes + `Escape`-dismissible centered modal) and mobile (`<= 960px` natural scroll flow, `minmax(0, 1fr)` anti-overflow grids, swipeable map strip, fixed 5-tab bottom nav, slide-up `QuestDetailSheet`).
- **FiR Items UX:** Default sort must be static (`Category`, `Name`, `Total Needed`, `FiR First`) so items never jump around while clicking `+`/`-`.
- **Hosting & Git:** Public GitHub repo `ElliotCLawrence/tarkov-tracker-web` (branch `main`), auto-deployed to Vercel (`https://tarkov-tracker-web.vercel.app/`). **Always ask the user before running `git push`** to avoid unnecessary Vercel Hobby deployments (100/day limit).

## 2. Tech Stack & Commands

- **Web Stack:** React 19, TypeScript 5.7 (strict mode, `noUnusedLocals`, `noUnusedParameters`), Vite 6, plain CSS (`src/index.css`).
- **Desktop Companion (`EftLogSync.exe`):** `.NET 10` WinForms (`net10.0-windows`, `UseWindowsForms=true`), published as a single-file self-contained `win-x64` `.exe` to GitHub Releases (`releases/latest`).
- **Build check:** `npm run build` runs `tsc -b && vite build`. Always ensure `0` TS errors before committing.
- **Windows note:** PowerShell script execution policy blocks `npm.ps1`; use `npm.cmd` (`npm.cmd run build`, `npm.cmd run dev`).

## 3. Data Architecture

- **Static JSON instead of live API:** `api.tarkov.dev/graphql` is frequently unavailable/Cloudflare-blocked, and Fandom Wiki's `api.php` blocks browser CORS. All quest data is **bundled statically** in `src/data/questsVerified.json`.
- **Data provenance of `src/data/questsVerified.json` (258 quests):**
  - Derived from `TarkovTracker/tarkovdata` (`quests.json`, `maps.json`, `traders.json`, `items.en.json`) with resolved `minLevel`, `experience` (XP), 24-char EFT `gameId` (`250 / 258` quests), `prerequisites`, `isKappaRequired`, and `vendorUnlocks`.
  - Augmented with Ground Zero starters (*First in Line*, *Shooting Cans*, *Burning Rubber*, *Saving the Mole*, *Luxurious Life*), faction exclusives (*Our Own Land* BEAR Lv.30, *Counteraction* USEC Lv.30), *The Higher They Fly* (Ref / PvP), *Key Component*, and *Network Provider - Part 1*.
- **Warning:** Do NOT replace `questsVerified.json` with a raw Wiki `Category:Quests` dump (it includes removed event quests with placeholder `Lv.1` / `Map: Any`).

## 4. Local EFT Log Sync (`eft-log-sync/EftLogSyncTray`)

- **Zero-CPU design:** Uses Windows `FileSystemWatcher` (kernel events, no polling loop) watching EFT's `Logs` folder (auto-detected across `%LocalAppData%`, `%LocalLow%`, and `C:`–`F:\Battlestate Games\...`, or configurable via tray menu -> **Set EFT Logs Folder...**).
- **Local HTTP endpoint:** Serves `http://127.0.0.1:41337/progress` with `Access-Control-Allow-Origin: *` and `Access-Control-Allow-Private-Network: true` so the HTTPS Vercel app can fetch directly from each user's own PC (`127.0.0.1` is isolated per visitor).
- **Web integration:** `Sync EFT` button + `Auto` 5s polling toggle in `src/App.tsx`, matching `completedGameIds` against `quest.gameId`.
- **Publishing standalone `.exe`:**
  ```powershell
  dotnet publish eft-log-sync/EftLogSyncTray/EftLogSyncTray.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true -o eft-log-sync/publish
  ```

## 5. Key Files & Persistence

- **Persistence (`src/services/storageService.ts`):** `localStorage` key `tarkov_tracker_save_v3` storing `{ activeMode, profiles: { pvp, pve, seasonal } }`, with automatic migration from `v2`/`v1`. Completed quests match by both `quest.id` and `quest.name`.
- **Views:** `GuidedPathsView.tsx` (3 paths), `ByMapView.tsx` (map-first raid planner + Lighthouse faction intel), `ByUnlockView.tsx` (dedicated Cases & Vendor unlocks tab with click-to-inspect + chain progress bar), `QuestDetailSheet.tsx` (reusable inspector).
