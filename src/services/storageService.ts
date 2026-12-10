import { Faction, GameMode, ModeProfile, SaveState } from "../types/tarkov";

const SAVE_KEY = "tarkov_tracker_save_v3";
const LEGACY_KEYS = ["tarkov_tracker_save_v2", "tarkov_tracker_save_v1"];

export function createEmptyProfile(faction: Faction = "USEC"): ModeProfile {
  return {
    playerLevel: 1,
    faction,
    completedStoryStages: [],
    completedQuests: [],
    acquiredUnlocks: [],
    pinnedUnlockGoals: [],
    pinnedVendorQuestIds: [],
    itemCounts: {}
  };
}

export const DEFAULT_SAVE_STATE: SaveState = {
  activeMode: "pvp",
  profiles: {
    pvp: createEmptyProfile("USEC"),
    pve: createEmptyProfile("USEC"),
    seasonal: createEmptyProfile("USEC")
  }
};

export function sanitizeProfile(raw: Partial<ModeProfile> | undefined): ModeProfile {
  if (!raw) return createEmptyProfile();
  return {
    playerLevel: typeof raw.playerLevel === "number" ? Math.min(79, Math.max(1, raw.playerLevel)) : 1,
    faction: raw.faction === "BEAR" ? "BEAR" : "USEC",
    completedStoryStages: Array.isArray(raw.completedStoryStages) ? raw.completedStoryStages : [],
    completedQuests: Array.isArray(raw.completedQuests) ? raw.completedQuests : [],
    acquiredUnlocks: Array.isArray(raw.acquiredUnlocks) ? raw.acquiredUnlocks : [],
    pinnedUnlockGoals: Array.isArray(raw.pinnedUnlockGoals) ? raw.pinnedUnlockGoals : [],
    pinnedVendorQuestIds: Array.isArray(raw.pinnedVendorQuestIds) ? raw.pinnedVendorQuestIds : [],
    itemCounts: raw.itemCounts && typeof raw.itemCounts === "object" ? raw.itemCounts : {}
  };
}

export function normalizeGameMode(val: unknown): GameMode {
  if (val === "pve" || val === "seasonal") return val;
  return "pvp";
}

export function loadSaveState(): SaveState {
  try {
    const rawV3 = localStorage.getItem(SAVE_KEY);
    if (rawV3) {
      const parsed = JSON.parse(rawV3) as Partial<SaveState>;
      return {
        activeMode: normalizeGameMode(parsed.activeMode),
        profiles: {
          pvp: sanitizeProfile(parsed.profiles?.pvp),
          pve: sanitizeProfile(parsed.profiles?.pve),
          seasonal: sanitizeProfile(parsed.profiles?.seasonal)
        }
      };
    }

    // Migrate v2/v1 flat state into the corresponding mode profile
    for (const key of LEGACY_KEYS) {
      const legacyRaw = localStorage.getItem(key);
      if (!legacyRaw) continue;
      const parsed = JSON.parse(legacyRaw) as Partial<ModeProfile> & { gameMode?: unknown };
      const mode = normalizeGameMode(parsed.gameMode);
      const migrated = sanitizeProfile(parsed);
      return {
        activeMode: mode,
        profiles: {
          pvp: mode === "pvp" ? migrated : createEmptyProfile(),
          pve: mode === "pve" ? migrated : createEmptyProfile(),
          seasonal: mode === "seasonal" ? migrated : createEmptyProfile()
        }
      };
    }

    return DEFAULT_SAVE_STATE;
  } catch {
    return DEFAULT_SAVE_STATE;
  }
}

export function persistSaveState(state: SaveState): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}
