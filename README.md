# Escape from Tarkov — Quest, Story & Unlock Tracker

A fast, responsive web companion for Escape from Tarkov built with **React 19 + TypeScript + Vite**, designed for desktop (second monitor) and mobile, hosted on Vercel.

**Live App:** https://tarkov-tracker-web.vercel.app/  
**Local EFT Log Sync (.exe):** https://github.com/ElliotCLawrence/tarkov-tracker-web/releases/latest

## Features

- **Guided Progression Paths**
  - **Unlock Maps & Story (1.0):** Full *Tour* (14 stages), *Falling Skies* (12 stages), *The Ticket* (9 stages), and all 7 Side Story chapters.
  - **High-XP Rush:** Dynamically generates an ordered, prerequisite-respecting quest route maximizing XP near your current PMC level.
  - **Kappa Path:** Topologically ordered Kappa quest roadmap with progress bar and `Ready Now` filter.
- **By Map (Raid Planner):** All 10 Tarkov maps + `Any Map / Stash` showing live `Ready` quest counts, ready XP totals, extracts, bosses, Wiki Map & Tarkov.dev Map links, and per-map quest checklists.
- **By Unlock:** Dedicated tab for Cases & Containers (Ammo Case, Weapon Case, THICC Cases, SICC Pouch, Injector Case, Kappa) and 91 Vendor Gear/Ammo unlocks. Click any item to immediately inspect its full prerequisite quest chain and completion progress bar, or **Pin** multiple targets to combine chains.
- **All Quests Explorer:** 258 verified quests with exact required PMC levels (`Lv.1–65`), XP rewards, vendor unlocks, impact counts (`+N downstream`), prerequisites, `Unlocks Next`, `USEC/BEAR Only` filter, and 1-click **Jump Ahead (Complete Prereqs)**.
- **Separate PvP / PvE / Seasonal Profiles + USEC / BEAR:** Each mode stores completely independent level, faction, story, quest, unlock, and FiR item progression, with a per-mode **Reset Wipe** dialog.
- **FiR Items & Case Barters:** Track Found-in-Raid quest items and case barter materials with stable sorting (`Category`, `Name`, `Total Needed`, `FiR First`) and `-`/`+` counters, plus quick links to **Flea Market (`tarkov-market.com`)**.
- **Silent EFT Log Sync (`EftLogSync.exe`):** Optional standalone Windows system-tray app using OS `FileSystemWatcher` events (0% idle CPU) to detect completed quests & active raid map from your EFT `Logs` folder and sync to the web app via **Sync EFT** or **Auto** mode (`http://127.0.0.1:41337/progress`).

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

TypeScript (`tsc -b`) and Vite bundle into `dist/`. Pushing to `main` automatically triggers a Vercel production deployment.

## Project Structure

- `src/App.tsx` — App shell, header controls (`PMC Level`, `PvP/PvE/Seasonal`, `USEC/BEAR`, `Sync EFT` + `Auto`, `Reset Wipe` modal, JSON Export/Import), desktop sidebar, mobile bottom nav, `Escape`-dismissible quest modal.
- `src/components/GuidedPathsView.tsx` — 3 core guided paths (Maps/Story, High-XP Rush, Kappa).
- `src/components/ByMapView.tsx` — Map-first raid planner with per-map Ready/XP stats, extracts, bosses, faction-aware Lighthouse Rogue intel, and checklists.
- `src/components/ByUnlockView.tsx` — Dedicated Cases & Vendor Gear/Ammo unlock tab with click-to-inspect quest chains and chain progress bar.
- `src/components/QuestDetailSheet.tsx` — Reusable quest inspector (desktop right pane / centered modal / mobile slide-up sheet).
- `src/data/questsVerified.json` — Verified 258-quest static dataset (levels, XP, 24-char EFT `gameId`s, prerequisites, maps, vendor unlocks, faction/mode tags).
- `src/data/wikiSeedData.ts` — Story chapters, case unlock definitions, FiR item checklist, and enriched quest loader.
- `src/data/mapSeedData.ts` — Metadata, extracts, bosses, markers, and map links for all 10 locations.
- `src/services/questGraph.ts` — Topological `chainDepth` ordering, recursive `impactCount`, `buildUnlockQuestChain`, and `buildHighXpPath`.
- `src/services/storageService.ts` — `localStorage` persistence (`tarkov_tracker_save_v3` with per-mode `profiles`, plus `v2`/`v1` migration).
- `src/index.css` — Refined Tactical HUD dark theme and responsive desktop/mobile layout rules.
- `eft-log-sync/EftLogSyncTray/` — `.NET 10` WinForms silent system-tray watcher (`EftLogSync.exe` published to GitHub Releases).
