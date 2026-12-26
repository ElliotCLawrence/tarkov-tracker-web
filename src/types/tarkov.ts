export type GameMode = "pvp" | "pve" | "seasonal";
export type Faction = "USEC" | "BEAR";

export interface StoryStage {
  id: string;
  order: number;
  title: string;
  map: string;
  description: string;
}

export interface StoryChapter {
  id: string;
  order: number;
  title: string;
  isMainStory: boolean;
  triggerCondition: string;
  summary: string;
  keyDecisionNote?: string;
  requiredItems: string[];
  wikiUrl: string;
  stages: StoryStage[];
}

export interface VendorUnlock {
  itemName: string;
  shortName: string;
  trader: string;
}

export type QuestSection =
  | "Season 2 / 1.4.0"
  | "Early (Lv.1-14)"
  | "Kappa Path"
  | "Mid / Late (Lv.15+)"
  | "Ref / Arena"
  | "Lightkeeper & BTR";

export interface TraderQuest {
  id: string;
  gameId?: string;
  orderHint: number;
  chainDepth: number;
  section: QuestSection;
  name: string;
  trader: string;
  map: string;
  maps: string[];
  minLevel: number;
  experience: number;
  isKappaRequired: boolean;
  faction: "Any" | "BEAR" | "USEC";
  gameMode: "both" | "pvp" | "pve" | "seasonal";
  prerequisites: string[];
  prerequisiteNames: string;
  unlocksNextNames: string;
  impactCount: number;
  objectives: string[];
  rewards: string[];
  vendorUnlocks: VendorUnlock[];
  keyItems: string[];
  wikiUrl: string;
}

export interface UnlockItem {
  id: string;
  name: string;
  category: "Storage Cases" | "Secure & Key Cases";
  trader: string;
  loyaltyLevel: string;
  unlockType: string;
  requiredQuestId?: string;
  requiredQuestName?: string;
  barterOrCost: string;
  whyGood: string;
  wikiUrl: string;
}

export interface UnlockChainStep {
  stepNumber: number;
  quest: TraderQuest;
  forUnlocksText: string;
  isFinalTarget: boolean;
}

export interface QuestItemNeed {
  id: string;
  name: string;
  category: string;
  totalNeeded: number;
  mustBeFir: boolean;
  usedFor: string[];
  wikiUrl: string;
}

export interface MapMarker {
  title: string;
  details: string;
  kind: "Extract" | "Quest" | "Boss";
}

export interface TarkovMapInfo {
  id: string;
  shortCode: string;
  accentHex: string;
  name: string;
  players: string;
  duration: string;
  description: string;
  extractsSummary: string;
  bossSummary: string;
  wikiMapUrl: string;
  tarkovDevMapUrl: string;
  markers: MapMarker[];
}

export interface ModeProfile {
  playerLevel: number;
  faction: Faction;
  completedStoryStages: string[];
  completedQuests: string[];
  acquiredUnlocks: string[];
  pinnedUnlockGoals: string[];
  pinnedVendorQuestIds: string[];
  itemCounts: Record<string, number>;
}

export interface SaveState {
  activeMode: GameMode;
  profiles: Record<GameMode, ModeProfile>;
}
