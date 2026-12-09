import { QuestSection, TraderQuest, UnlockChainStep, UnlockItem } from "../types/tarkov";

const TRADER_PRIORITY: Record<string, number> = {
  Therapist: 1,
  Prapor: 2,
  Skier: 3,
  Mechanic: 4,
  Jaeger: 5,
  Peacekeeper: 6,
  Ragman: 7,
  Ref: 8,
  Fence: 9,
  "BTR Driver": 10,
  Lightkeeper: 11
};

function classifySection(q: TraderQuest): QuestSection {
  if (q.trader.toLowerCase() === "ref") return "Ref / Arena";
  if (q.trader.toLowerCase() === "lightkeeper" || q.trader.toLowerCase() === "btr driver") {
    return "Lightkeeper & BTR";
  }
  if (q.isKappaRequired) return "Kappa Path";
  if (q.minLevel <= 14) return "Early (Lv.1-14)";
  return "Mid / Late (Lv.15+)";
}

export function enrichAndOrderQuests(rawQuests: TraderQuest[]): TraderQuest[] {
  const byId = new Map<string, TraderQuest>();
  for (const q of rawQuests) {
    byId.set(q.id.toLowerCase(), q);
  }

  const depthMemo = new Map<string, number>();
  const visiting = new Set<string>();

  const getDepth = (id: string): number => {
    const key = id.toLowerCase();
    if (depthMemo.has(key)) return depthMemo.get(key)!;
    const q = byId.get(key);
    if (!q || visiting.has(key)) return 0;

    visiting.add(key);
    let maxParent = 0;
    let hasParent = false;
    for (const p of q.prerequisites) {
      if (byId.has(p.toLowerCase())) {
        hasParent = true;
        maxParent = Math.max(maxParent, getDepth(p));
      }
    }
    visiting.delete(key);

    const d = hasParent ? maxParent + 1 : 0;
    depthMemo.set(key, d);
    return d;
  };

  const unlocksNameMap = new Map<string, Set<string>>();
  const unlocksIdMap = new Map<string, string[]>();

  for (const q of rawQuests) {
    for (const p of q.prerequisites) {
      const pk = p.toLowerCase();
      if (!unlocksNameMap.has(pk)) unlocksNameMap.set(pk, new Set());
      unlocksNameMap.get(pk)!.add(q.name);

      if (!unlocksIdMap.has(pk)) unlocksIdMap.set(pk, []);
      unlocksIdMap.get(pk)!.push(q.id);
    }
  }

  const getImpactCount = (startId: string): number => {
    const seen = new Set<string>([startId.toLowerCase()]);
    const queue: string[] = [startId.toLowerCase()];
    while (queue.length > 0) {
      const curr = queue.shift()!;
      const children = unlocksIdMap.get(curr) ?? [];
      for (const child of children) {
        const ck = child.toLowerCase();
        if (!seen.has(ck)) {
          seen.add(ck);
          queue.push(ck);
        }
      }
    }
    return seen.size - 1;
  };

  const enriched = rawQuests.map((q) => {
    const key = q.id.toLowerCase();
    const prereqNames = q.prerequisites
      .map((pid) => byId.get(pid.toLowerCase())?.name ?? pid)
      .join(", ");
    const unlocksNextNames = Array.from(unlocksNameMap.get(key) ?? []).join(", ");

    return {
      ...q,
      chainDepth: getDepth(q.id),
      section: classifySection(q),
      impactCount: getImpactCount(q.id),
      prerequisiteNames: prereqNames,
      unlocksNextNames
    };
  });

  enriched.sort((a, b) => {
    if (a.minLevel !== b.minLevel) return a.minLevel - b.minLevel;
    if (a.chainDepth !== b.chainDepth) return a.chainDepth - b.chainDepth;
    const pa = TRADER_PRIORITY[a.trader] ?? 12;
    const pb = TRADER_PRIORITY[b.trader] ?? 12;
    if (pa !== pb) return pa - pb;
    return a.name.localeCompare(b.name);
  });

  return enriched.map((q, idx) => ({ ...q, orderHint: idx + 1 }));
}

export function buildUnlockQuestChain(
  unlocks: UnlockItem[],
  pinnedIds: Set<string>,
  quests: TraderQuest[]
): UnlockChainStep[] {
  const byId = new Map<string, TraderQuest>();
  const byName = new Map<string, TraderQuest>();

  for (const q of quests) {
    byId.set(q.id.toLowerCase(), q);
    if (!byName.has(q.name.toLowerCase())) {
      byName.set(q.name.toLowerCase(), q);
    }
  }

  const resolveQuest = (u: UnlockItem): TraderQuest | undefined => {
    if (u.requiredQuestId && byId.has(u.requiredQuestId.toLowerCase())) {
      return byId.get(u.requiredQuestId.toLowerCase());
    }
    if (u.requiredQuestName) {
      const clean = u.requiredQuestName.split(" (")[0].trim().toLowerCase();
      return byName.get(clean);
    }
    return undefined;
  };

  const requiredReasons = new Map<string, Set<string>>();
  const finalTargets = new Set<string>();

  const collect = (questId: string, unlockName: string) => {
    const q = byId.get(questId.toLowerCase());
    if (!q) return;
    if (!requiredReasons.has(q.id)) requiredReasons.set(q.id, new Set());
    if (requiredReasons.get(q.id)!.has(unlockName)) return;
    requiredReasons.get(q.id)!.add(unlockName);
    for (const p of q.prerequisites) {
      collect(p, unlockName);
    }
  };

  for (const u of unlocks) {
    if (!pinnedIds.has(u.id)) continue;
    const target = resolveQuest(u);
    if (!target) continue;
    finalTargets.add(target.id);
    collect(target.id, u.name);
  }

  const ordered = Array.from(requiredReasons.keys())
    .map((id) => byId.get(id.toLowerCase())!)
    .sort((a, b) => a.orderHint - b.orderHint);

  return ordered.map((q, idx) => ({
    stepNumber: idx + 1,
    quest: q,
    forUnlocksText: Array.from(requiredReasons.get(q.id) ?? []).join(", "),
    isFinalTarget: finalTargets.has(q.id)
  }));
}
