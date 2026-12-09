import { SaveState } from "../types/tarkov";

const SAVE_KEY = "tarkov_tracker_save_v1";

export const DEFAULT_SAVE_STATE: SaveState = {
  playerLevel: 1,
  completedStoryStages: [],
  completedQuests: [],
  acquiredUnlocks: [],
  pinnedUnlockGoals: [],
  itemCounts: {}
};

export function loadSaveState(): SaveState {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return DEFAULT_SAVE_STATE;
    const parsed = JSON.parse(raw) as Partial<SaveState>;
    return {
      playerLevel: typeof parsed.playerLevel === "number" ? Math.min(79, Math.max(1, parsed.playerLevel)) : 1,
      completedStoryStages: Array.isArray(parsed.completedStoryStages) ? parsed.completedStoryStages : [],
      completedQuests: Array.isArray(parsed.completedQuests) ? parsed.completedQuests : [],
      acquiredUnlocks: Array.isArray(parsed.acquiredUnlocks) ? parsed.acquiredUnlocks : [],
      pinnedUnlockGoals: Array.isArray(parsed.pinnedUnlockGoals) ? parsed.pinnedUnlockGoals : [],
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
