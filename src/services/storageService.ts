import { Faction, GameMode, SaveState } from "../types/tarkov";

const SAVE_KEY = "tarkov_tracker_save_v2";
const LEGACY_SAVE_KEY = "tarkov_tracker_save_v1";

export const DEFAULT_SAVE_STATE: SaveState = {
  playerLevel: 1,
  gameMode: "pvp",
  faction: "USEC",
  completedStoryStages: [],
  completedQuests: [],
  acquiredUnlocks: [],
  pinnedUnlockGoals: [],
  pinnedVendorQuestIds: [],
  itemCounts: {}
};

export function loadSaveState(): SaveState {
  try {
    const raw = localStorage.getItem(SAVE_KEY) ?? localStorage.getItem(LEGACY_SAVE_KEY);
    if (!raw) return DEFAULT_SAVE_STATE;
    const parsed = JSON.parse(raw) as Partial<SaveState>;
    const gameMode: GameMode = parsed.gameMode === "pve" ? "pve" : "pvp";
    const faction: Faction = parsed.faction === "BEAR" ? "BEAR" : "USEC";
    return {
      playerLevel: typeof parsed.playerLevel === "number" ? Math.min(79, Math.max(1, parsed.playerLevel)) : 1,
      gameMode,
      faction,
      completedStoryStages: Array.isArray(parsed.completedStoryStages) ? parsed.completedStoryStages : [],
      completedQuests: Array.isArray(parsed.completedQuests) ? parsed.completedQuests : [],
      acquiredUnlocks: Array.isArray(parsed.acquiredUnlocks) ? parsed.acquiredUnlocks : [],
      pinnedUnlockGoals: Array.isArray(parsed.pinnedUnlockGoals) ? parsed.pinnedUnlockGoals : [],
      pinnedVendorQuestIds: Array.isArray(parsed.pinnedVendorQuestIds) ? parsed.pinnedVendorQuestIds : [],
      itemCounts: parsed.itemCounts && typeof parsed.itemCounts === "object" ? parsed.itemCounts : {}
    };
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
