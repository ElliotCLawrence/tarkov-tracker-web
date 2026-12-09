import { TraderQuest } from "../types/tarkov";
import { enrichAndOrderQuests } from "./questGraph";

const CACHE_KEY = "tarkov_tracker_quests_cache_v1";

const GRAPHQL_QUERY = `
{
  tasks(lang: en) {
    id
    name
    minPlayerLevel
    kappaRequired
    wikiLink
    trader { name }
    map { name }
    taskRequirements {
      task { id name }
    }
    objectives {
      description
      maps { name }
      ... on TaskObjectiveItem {
        count
        foundInRaid
        item { name }
      }
    }
    finishRewards {
      traderStanding {
        trader { name }
        standing
      }
      offerUnlock {
        trader { name }
        level
        item { name }
      }
    }
  }
}
`;

export function loadCachedQuests(): TraderQuest[] | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as TraderQuest[];
    if (!Array.isArray(parsed) || parsed.length === 0) return null;
    return enrichAndOrderQuests(parsed);
  } catch {
    return null;
  }
}

export async function syncAllQuestsFromTarkovDev(): Promise<TraderQuest[]> {
  const res = await fetch("https://api.tarkov.dev/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query: GRAPHQL_QUERY })
  });

  if (!res.ok) {
    throw new Error(`api.tarkov.dev returned HTTP ${res.status}`);
  }

  const json = await res.json();
  if (json.errors || !json.data?.tasks) {
    throw new Error("Tarkov.dev GraphQL returned errors.");
  }

  const rawTasks = json.data.tasks as Array<{
    id: string;
    name: string;
    minPlayerLevel?: number | null;
    kappaRequired?: boolean;
    wikiLink?: string | null;
    trader?: { name?: string };
    map?: { name?: string } | null;
    taskRequirements?: Array<{ task?: { id?: string } }>;
    objectives?: Array<{
      description?: string;
      maps?: Array<{ name?: string }>;
      count?: number;
      foundInRaid?: boolean;
      item?: { name?: string };
    }>;
    finishRewards?: {
      traderStanding?: Array<{ trader?: { name?: string }; standing?: number }>;
      offerUnlock?: Array<{ trader?: { name?: string }; level?: number; item?: { name?: string } }>;
    };
  }>;

  const quests: TraderQuest[] = rawTasks.map((t, idx) => {
    const maps = new Set<string>();
    if (t.map?.name) maps.add(t.map.name);

    const objectives: string[] = [];
    const keyItems = new Set<string>();

    for (const o of t.objectives ?? []) {
      if (o.description) objectives.push(o.description);
      for (const m of o.maps ?? []) {
        if (m?.name) maps.add(m.name);
      }
      if (o.item?.name) {
        const cnt = o.count && o.count > 1 ? `${o.count}x ` : "";
        const fir = o.foundInRaid ? " (FiR)" : "";
        keyItems.add(`${cnt}${o.item.name}${fir}`);
      }
    }

    const rewards: string[] = [];
    for (const off of t.finishRewards?.offerUnlock ?? []) {
      if (off.item?.name) {
        rewards.push(`Unlocks ${off.item.name} (${off.trader?.name ?? "Trader"} LL${off.level ?? 1})`);
      }
    }
    for (const rep of t.finishRewards?.traderStanding ?? []) {
      if (rep.trader?.name && typeof rep.standing === "number") {
        rewards.push(`${rep.trader.name} ${rep.standing >= 0 ? "+" : ""}${rep.standing}`);
      }
    }

    return {
      id: t.id,
      orderHint: idx + 1,
      chainDepth: 0,
      section: "Early (Lv.1-14)",
      name: t.name,
      trader: t.trader?.name ?? "Trader",
      map: maps.size > 0 ? Array.from(maps).join(" / ") : "Any",
      minLevel: Math.max(1, t.minPlayerLevel ?? 1),
      isKappaRequired: Boolean(t.kappaRequired),
      prerequisites: (t.taskRequirements ?? [])
        .map((r) => r.task?.id)
        .filter((id): id is string => Boolean(id)),
      prerequisiteNames: "",
      unlocksNextNames: "",
      impactCount: 0,
      objectives: objectives.length > 0 ? objectives : [`Complete ${t.name}`],
      rewards: rewards.length > 0 ? rewards : ["EXP, Trader Rep"],
      keyItems: Array.from(keyItems),
      wikiUrl:
        t.wikiLink ||
        `https://escapefromtarkov.fandom.com/wiki/${encodeURIComponent(t.name.replace(/ /g, "_"))}`
    };
  });

  const enriched = enrichAndOrderQuests(quests);
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(enriched));
  } catch {
    // Ignore storage quota errors
  }
  return enriched;
}
