# Escape from Tarkov — Quest, Story & Unlock Tracker

A fast, responsive web companion for Escape from Tarkov built with **React 19 + TypeScript + Vite**, designed for desktop (second monitor) and mobile, hosted on Vercel.

**Live App:** https://tarkov-tracker-web.vercel.app/

## Features

- **Guided Progression Paths**
  - **Unlock Maps & Story (1.0):** Full *Tour* (14 stages), *Falling Skies* (12 stages), *The Ticket* (9 stages), and all 7 Side Story chapters.
  - **High-XP Rush:** Dynamically generates an ordered, prerequisite-respecting quest route maximizing XP near your current PMC level.
  - **Vendor & Case Unlocks:** Pin storage cases (Ammo Case, Weapon Case, THICC Cases, SICC Pouch, Injector Case, Kappa) or any of the 91 vendor gear/ammo unlocks to generate your exact numbered prerequisite quest chain.
  - **Kappa Path:** Topologically ordered Kappa quest roadmap with progress bar and `Ready Now` filter.
- **By Map (Raid Planner):** All 10 Tarkov maps + `Any Map / Stash` showing live `Ready` quest counts, ready XP totals, extracts, bosses, Wiki Map & Tarkov.dev Map links, and per-map quest checklists.
- **All Quests Explorer:** 258 verified quests with exact required PMC levels (`Lv.1–65`), XP rewards, vendor unlocks, impact counts (`+N downstream`), prerequisites, `Unlocks Next`, and 1-click **Jump Ahead (Complete Prereqs)**.
- **PvP / PvE & USEC / BEAR Toggles:** Filters opposite-faction exclusive tasks (*Our Own Land* vs *Counteraction*) and PvP-only Arena/Ref tasks.
- **FiR Items & Case Barters:** Track Found-in-Raid quest items and case barter materials with `-`/`+` counters.
- **Offline-First Persistence:** Auto-saves to `localStorage` with JSON **Export / Import** and **Reset Wipe** support.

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

- `src/App.tsx` — Main application shell, header toggles (`PMC Level`, `PvP/PvE`, `USEC/BEAR`), desktop sidebar, mobile bottom nav, All Quests & FiR Items views, and slide-up quest detail sheet.
- `src/components/GuidedPathsView.tsx` — 4 guided progression paths (Maps/Story, High-XP Rush, Vendor & Case Unlocks, Kappa).
- `src/components/ByMapView.tsx` — Map-first raid planner with per-map Ready/XP stats, extracts, bosses, and checklists.
- `src/components/QuestDetailSheet.tsx` — Reusable quest inspector (desktop right pane & mobile slide-up sheet).
- `src/data/questsVerified.json` — Verified 258-quest static dataset (levels, XP, prerequisites, maps, vendor unlocks, faction/mode tags).
- `src/data/wikiSeedData.ts` — Story chapters, case unlock definitions, FiR item checklist, and enriched quest loader.
- `src/data/mapSeedData.ts` — Metadata, extracts, bosses, markers, and map links for all 10 locations.
- `src/services/questGraph.ts` — Topological `chainDepth` ordering, recursive `impactCount`, `buildUnlockQuestChain`, and `buildHighXpPath`.
- `src/services/storageService.ts` — `localStorage` persistence (`tarkov_tracker_save_v2`) with legacy `v1` migration.
- `src/index.css` — Refined Tactical HUD dark theme and responsive desktop/mobile layout rules.
