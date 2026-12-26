export interface SeasonModifier {
  name: string;
  effect: string;
  tone: "gold" | "red" | "green" | "blue";
}

export interface BattlePassDocSource {
  docName: string;
  maps: string;
}

export const SEASON_2_INFO = {
  title: "Season 2: UNTAR Control",
  patch: "1.4.0.0.49581",
  dates: "Dec 26, 2026 – Jun 30, 2027",
  radioRule:
    "Obtain the UNTAR Radio early in Peacekeeper's UNTAR Control task line. Without it equipped, ANY kill makes you an enemy of UNTAR. With it equipped, UNTAR investigates each kill and clears you if the target was a Scav or fired first.",
  enemyRule:
    "Entering sealed UNTAR areas, opening UNTAR supply caches, hitting an UNTAR soldier, or ignoring warnings makes you hostile to UNTAR for the rest of the raid.",
  peacekeeperRule:
    "Peacekeeper now trades in EUR across ALL game modes (PvP, PvE, Seasonal). Vehicle extracts in Seasonal cost EUR and no longer grant Fence rep.",
  dailyLimits: "Daily Battle Pass doc limits (shared across modes): 40 Seasonal • 25 PvP • 15 PvE (501 docs total for 11 pages).",
  highlights: [
    "New map: End of the Line (4–8 PMCs, 40 min) + Boss Povodyr",
    "New weapons: FAMAS G2, HK G3 SEF, HK 417A2",
    "GPS navigator (from Ragman) marks extracts, BTR stops & quest points",
    "Streamer Item Case buffed from 8×11 → 8×16 (fits all Collector items)",
    "Max group size reduced to 4 players",
    "Wedge figurine now accepted for New Beginning (Prestige 1–4)"
  ]
};

export const SEASON_2_GLOBAL_MODIFIERS: SeasonModifier[] = [
  {
    name: "UNTAR Control",
    effect: "UN troops patrol locations (neutral to compliant PMCs, hostile to Scavs/Cultists). Sealed areas & supply caches trigger hostility.",
    tone: "blue"
  },
  {
    name: "Tough Times",
    effect: "Restricted extracts (early-raid lockouts, UNTAR-gated, solo-only, or skill/gear checks). Longer Player Scav cooldown.",
    tone: "red"
  },
  {
    name: "Supply Shortage",
    effect: "Meds, provisions, large backpacks & explosives removed from most traders; limited stock via Peacekeeper.",
    tone: "red"
  },
  {
    name: "Peace Market",
    effect: "Flea Market starts locked until the community completes Peacekeeper's fuel task. Trades exclusively in EUR with fewer restrictions.",
    tone: "gold"
  },
  {
    name: "No Insurance",
    effect: "Standard trader insurance is disabled in Seasonal mode (only available via Peacekeeper's Insurance personal modifier).",
    tone: "red"
  },
  {
    name: "Smart PMCs",
    effect: "Skill XP progression is increased by +25% natively (stacks with personal modifiers).",
    tone: "green"
  }
];

export const BATTLE_PASS_DOCS: BattlePassDocSource[] = [
  { docName: "Blueprints & technical docs", maps: "Factory, Interchange, The Labyrinth" },
  { docName: "Financial documents", maps: "Customs, Interchange, Streets of Tarkov" },
  { docName: "Medical documents", maps: "Ground Zero, Icebreaker, The Lab, The Labyrinth" },
  { docName: "PMC personnel files", maps: "Icebreaker, Lighthouse, Reserve" },
  { docName: "Project documentation", maps: "Customs, Factory, Reserve" },
  { docName: "Technical documentation", maps: "Lighthouse, Shoreline, Woods" },
  { docName: "Test documentation", maps: "Icebreaker, Shoreline, Woods" },
  { docName: "User documentation", maps: "Ground Zero, Streets of Tarkov, The Lab" }
];
