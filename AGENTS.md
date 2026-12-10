# AGENTS.md — Project Context & Handoff Guide

This file gives any AI agent or developer full context to continue working cleanly on **tarkov-tracker-web**.

## 1. Product Goals & User Preferences

- **User's core workflow:** Quickly decide *which quests to do first* to (1) unlock maps/story (*Tour* → *Falling Skies* → *The Ticket*), (2) unlock high-value vendor gear/ammo/cases (Ammo Case, Weapon Case, THICC Cases, SICC, Injector Case, meta ammo), (3) maximize XP gain for leveling, and (4) stack raids by map.
- **Toggles required:** `PMC Level` (`1–79`), `PvP / PvE`, and `USEC / BEAR`.
- **UI Aesthetic:** **Refined Tactical HUD** — dark slate/obsidian (`#0b0d11` / `#12151c` / `#181c25`), crisp typography, Tarkov gold (`#d4b270`) accents, high-contrast dark dropdowns, responsive across desktop (left sidebar + split panes) and mobile (`<= 960px` fixed bottom nav + slide-up `QuestDetailSheet`).
- **Hosting:** Static Vite SPA hosted on Vercel via GitHub auto-deploy (`ElliotCLawrence/tarkov-tracker-web`, branch `main`). Live URL: `https://tarkov-tracker-web.vercel.app/`.

## 2. Tech Stack & Commands

- **Stack:** React 19, TypeScript 5.7 (strict mode, `noUnusedLocals`, `noUnusedParameters`), Vite 6, plain CSS (`src/index.css`, zero CSS framework dependencies).
- **Build check:** `npm run build` runs `tsc -b && vite build`. Always ensure `0` TS errors before pushing.
- **Windows note:** On the owner's Windows machine, PowerShell script execution policy blocks `npm.ps1`; use `npm.cmd` in Windows PowerShell (`npm.cmd run build`, `npm.cmd run dev`).

## 3. Data Architecture (Important!)

- **Why static JSON instead of live browser sync:**
  - `api.tarkov.dev/graphql` is frequently blocked by Cloudflare / returns 422 from scripts/browsers, and Fandom Wiki's `api.php` blocks browser CORS.
  - Therefore, all quest data is **bundled statically** in `src/data/questsVerified.json` so the Vercel site loads instantaneously with zero external API failures.
- **Data provenance of `src/data/questsVerified.json` (258 quests):**
  - Base dataset generated from `https://raw.githubusercontent.com/TarkovTracker/tarkovdata/master/` (`quests.json`, `maps.json`, `traders.json`, `items.en.json`), resolving numeric trader IDs, map location IDs, item IDs, exact `minLevel`, exact `experience` (XP), `prerequisites`, `isKappaRequired`, and `vendorUnlocks`.
  - Augmented with modern 1.0 quests: Ground Zero starters (*First in Line*, *Shooting Cans*, *Burning Rubber*, *Saving the Mole*, *Luxurious Life*) wired into early prerequisites, faction exclusives (*Our Own Land* for BEAR, *Counteraction* for USEC), *The Higher They Fly* (Ref / PvP Ammo Case), *Key Component* (Therapist Injector Case), and *Network Provider - Part 1* (Lightkeeper chain).
- **Important warning:** Do NOT replace `questsVerified.json` with a raw Wiki `Category:Quests` dump — that category contains ~937 pages including removed event quests with placeholder `Lv.1` and `Map: Any`.
- **Story chapters (`src/data/wikiSeedData.ts`):** Manually curated from Escape from Tarkov 1.0 Wiki (`Story_chapters`, `Tour`, `Falling_Skies`, `The_Ticket`, plus the 7 Side Story chapters).

## 4. Key Files & Responsibilities

| File | Responsibility |
| --- | --- |
| `src/types/tarkov.ts` | All domain types (`TraderQuest`, `StoryChapter`, `UnlockItem`, `SaveState`, `GameMode`, `Faction`). |
| `src/services/questGraph.ts` | Cycle-safe topological `chainDepth`, recursive `impactCount` (`+N downstream`), `unlocksNextNames`, `buildUnlockQuestChain()`, and `buildHighXpPath()`. |
| `src/services/storageService.ts` | `localStorage` persistence under `tarkov_tracker_save_v2` (with automatic migration from `tarkov_tracker_save_v1`). |
| `src/data/questsVerified.json` | 258 verified quests with levels, XP, maps, prerequisites, vendor unlocks, faction/mode tags. |
| `src/data/wikiSeedData.ts` | Exports `STORY_CHAPTERS`, enriched `SEED_TRADER_QUESTS`, `UNLOCK_ITEMS`, and `QUEST_ITEM_NEEDS`. |
| `src/data/mapSeedData.ts` | Exports `MAP_SEED_DATA` (10 Tarkov maps with extracts, bosses, markers, Wiki & Tarkov.dev URLs). |
| `src/components/GuidedPathsView.tsx` | 4 core guided paths (Unlock Maps & Story, High-XP Rush, Vendor & Case Unlocks, Kappa Path). |
| `src/components/ByMapView.tsx` | Map-first raid planner with per-map `Ready` counts, ready XP totals, and map reference info. |
| `src/components/QuestDetailSheet.tsx` | Reusable quest detail inspector with `Jump Ahead (Complete Prereqs)` and Wiki link. |
| `src/App.tsx` | Top bar, sidebar/mobile bottom nav, state management, `All Quests`, `FiR Items`, JSON export/import. |

## 5. Persistence & Schema Compatibility

- Saved state key: `tarkov_tracker_save_v2`.
- Completed quests are matched by both `quest.id` and `quest.name` so future quest ID updates do not wipe user progress.
- If adding new fields to `SaveState`, always default them safely in `loadSaveState()` and `handleImportJson()`.

## 6. Deployment Workflow

1. Edit files in `C:\Users\ellio\git\tarkov-tracker-web`.
2. Run `npm.cmd run build` and verify `tsc -b && vite build` succeeds cleanly.
3. Commit and push to `origin main` — Vercel automatically builds and publishes to `https://tarkov-tracker-web.vercel.app/`.
