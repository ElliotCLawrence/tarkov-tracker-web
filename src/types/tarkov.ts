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

export interface TraderQuest {
  id: string;
  orderHint: number;
  chainDepth: number;
  section: QuestSection;
  name: string;
  trader: string;
  map: string;
  minLevel: number;
  isKappaRequired: boolean;
  prerequisites: string[];
  prerequisiteNames: string;
  unlocksNextNames: string;
  impactCount: number;
  objectives: string[];
  rewards: string[];
  keyItems: string[];
  wikiUrl: string;
}

export type QuestSection =
  | "Early (Lv.1-14)"
  | "Kappa Path"
  | "Mid / Late (Lv.15+)"
  | "Ref / Arena"
  | "Lightkeeper & BTR";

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

export interface SaveState {
  playerLevel: number;
  completedStoryStages: string[];
  completedQuests: string[];
  acquiredUnlocks: string[];
  pinnedUnlockGoals: string[];
  itemCounts: Record<string, number>;
}
