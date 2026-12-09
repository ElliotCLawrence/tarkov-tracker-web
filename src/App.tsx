import { ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import { MAP_SEED_DATA } from "./data/mapSeedData";
import { QUEST_ITEM_NEEDS, SEED_TRADER_QUESTS, STORY_CHAPTERS, UNLOCK_ITEMS } from "./data/wikiSeedData";
import { buildUnlockQuestChain } from "./services/questGraph";
import { DEFAULT_SAVE_STATE, loadSaveState, persistSaveState } from "./services/storageService";
import { loadCachedQuests, syncAllQuestsFromTarkovDev } from "./services/syncService";
import { SaveState, TraderQuest } from "./types/tarkov";

type TabId = "story" | "quests" | "unlocks" | "items" | "maps";

const QUEST_SECTIONS = [
  "All",
  "Early (Lv.1-14)",
  "Kappa Path",
  "Mid / Late (Lv.15+)",
  "Ref / Arena",
  "Lightkeeper & BTR"
];

const QUEST_SORTS = [
  "Ready First",
  "Impact (Most Unlocks)",
  "Recommended Order",
  "Chain Depth",
  "Level (Low → High)",
  "Trader",
  "Map"
];

const MAP_FILTER_OPTIONS = [
  "All",
  "Ground Zero",
  "Customs",
  "Woods",
  "Factory",
  "Interchange",
  "Shoreline",
  "Lighthouse",
  "Reserve",
  "Streets",
  "Labs",
  "Any"
];

export default function App() {
  const [save, setSave] = useState<SaveState>(() => loadSaveState());
  const [quests, setQuests] = useState<TraderQuest[]>(() => loadCachedQuests() ?? SEED_TRADER_QUESTS);
  const [activeTab, setActiveTab] = useState<TabId>("story");
  const [syncing, setSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string>(() => {
    const cached = loadCachedQuests();
    return cached ? `Loaded ${cached.length} cached quests` : "";
  });

  // Tab 1: Story
  const [storyFilter, setStoryFilter] = useState<"All" | "Main Story Only" | "Side Story Only">("All");
  const [selectedChapterId, setSelectedChapterId] = useState<string>(STORY_CHAPTERS[0].id);

  // Tab 2: Quests
  const [questSection, setQuestSection] = useState("All");
  const [questSort, setQuestSort] = useState("Ready First");
  const [questTrader, setQuestTrader] = useState("All");
  const [questMap, setQuestMap] = useState("All");
  const [questStatus, setQuestStatus] = useState("All");
  const [kappaOnly, setKappaOnly] = useState(false);
  const [questSearch, setQuestSearch] = useState("");
  const [selectedQuestId, setSelectedQuestId] = useState<string>(quests[0]?.id ?? "");

  // Tab 3: Unlocks
  const [unlockSort, setUnlockSort] = useState("Recommended");
  const [unlockCategory, setUnlockCategory] = useState("All");
  const [hideAcquiredUnlocks, setHideAcquiredUnlocks] = useState(false);

  // Tab 4: Items
  const [itemSort, setItemSort] = useState("Most Remaining");
  const [itemCategory, setItemCategory] = useState("All");
  const [hideCompletedItems, setHideCompletedItems] = useState(false);
  const [itemSearch, setItemSearch] = useState("");

  // Tab 5: Maps
  const [selectedMapId, setSelectedMapId] = useState<string>(MAP_SEED_DATA[0].id);

  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    persistSaveState(save);
  }, [save]);

  const completedStageSet = useMemo(() => new Set(save.completedStoryStages), [save.completedStoryStages]);
  const completedQuestSet = useMemo(() => new Set(save.completedQuests), [save.completedQuests]);
  const acquiredUnlockSet = useMemo(() => new Set(save.acquiredUnlocks), [save.acquiredUnlocks]);
  const pinnedUnlockSet = useMemo(() => new Set(save.pinnedUnlockGoals), [save.pinnedUnlockGoals]);

  const completedQuestNameSet = useMemo(() => {
    const names = new Set<string>();
    for (const q of quests) {
      if (completedQuestSet.has(q.id) || completedQuestSet.has(q.name)) {
        names.add(q.name.toLowerCase());
      }
    }
    return names;
  }, [quests, completedQuestSet]);

  const isQuestCompleted = (q: TraderQuest) =>
    completedQuestSet.has(q.id) || completedQuestSet.has(q.name);

  const isQuestAvailable = (q: TraderQuest) => {
    if (isQuestCompleted(q)) return false;
    if (save.playerLevel < q.minLevel) return false;
    return q.prerequisites.every((pid) => completedQuestSet.has(pid));
  };

  const questStatusLabel = (q: TraderQuest) =>
    isQuestCompleted(q) ? "COMPLETED" : isQuestAvailable(q) ? "READY NOW" : "LOCKED";

  // Header summaries
  const totalStoryStages = STORY_CHAPTERS.reduce((acc, c) => acc + c.stages.length, 0);
  const doneStoryStages = STORY_CHAPTERS.reduce(
    (acc, c) => acc + c.stages.filter((s) => completedStageSet.has(s.id)).length,
    0
  );
  const doneQuestsCount = quests.filter(isQuestCompleted).length;
  const readyQuestsCount = quests.filter(isQuestAvailable).length;
  const doneUnlocksCount = UNLOCK_ITEMS.filter((u) => acquiredUnlockSet.has(u.id)).length;
  const doneItemsCount = QUEST_ITEM_NEEDS.filter((i) => (save.itemCounts[i.id] ?? 0) >= i.totalNeeded).length;

  // Toggle helpers
  const toggleStage = (stageId: string) => {
    setSave((prev) => {
      const next = new Set(prev.completedStoryStages);
      if (next.has(stageId)) next.delete(stageId);
      else next.add(stageId);
      return { ...prev, completedStoryStages: Array.from(next) };
    });
  };

  const toggleQuest = (q: TraderQuest) => {
    setSave((prev) => {
      const next = new Set(prev.completedQuests);
      if (next.has(q.id) || next.has(q.name)) {
        next.delete(q.id);
        next.delete(q.name);
      } else {
        next.add(q.id);
      }
      return { ...prev, completedQuests: Array.from(next) };
    });
  };

  const completeAllPrereqs = (target: TraderQuest) => {
    const byId = new Map(quests.map((q) => [q.id.toLowerCase(), q]));
    const toMark = new Set<string>();
    const visit = (id: string) => {
      const q = byId.get(id.toLowerCase());
      if (!q) return;
      for (const pid of q.prerequisites) {
        const pq = byId.get(pid.toLowerCase());
        if (pq && !toMark.has(pq.id)) {
          toMark.add(pq.id);
          visit(pq.id);
        }
      }
    };
    visit(target.id);
    setSave((prev) => ({
      ...prev,
      playerLevel: Math.max(prev.playerLevel, target.minLevel),
      completedQuests: Array.from(new Set([...prev.completedQuests, ...toMark]))
    }));
  };

  const toggleUnlockOwned = (id: string) => {
    setSave((prev) => {
      const next = new Set(prev.acquiredUnlocks);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return { ...prev, acquiredUnlocks: Array.from(next) };
    });
  };

  const toggleUnlockPinned = (id: string) => {
    setSave((prev) => {
      const next = new Set(prev.pinnedUnlockGoals);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return { ...prev, pinnedUnlockGoals: Array.from(next) };
    });
  };

  const adjustItemCount = (id: string, delta: number) => {
    setSave((prev) => {
      const curr = prev.itemCounts[id] ?? 0;
      const nextVal = Math.max(0, curr + delta);
      return { ...prev, itemCounts: { ...prev.itemCounts, [id]: nextVal } };
    });
  };

  const handleSyncQuests = async () => {
    if (syncing) return;
    setSyncing(true);
    setSyncStatus("Syncing 900+ quests...");
    try {
      const prevDoneNames = new Set(
        quests.filter(isQuestCompleted).map((q) => q.name.toLowerCase())
      );
      const synced = await syncAllQuestsFromTarkovDev();
      setQuests(synced);
      setSave((prev) => {
        const merged = new Set(prev.completedQuests);
        for (const q of synced) {
          if (prevDoneNames.has(q.name.toLowerCase())) {
            merged.add(q.id);
          }
        }
        return { ...prev, completedQuests: Array.from(merged) };
      });
      setSyncStatus(`Synced ${synced.length} quests (tarkov.dev)`);
    } catch (err) {
      setSyncStatus(`Sync failed: ${err instanceof Error ? err.message : "Network error"}`);
    } finally {
      setSyncing(false);
    }
  };

  const handleResetWipe = () => {
    if (window.confirm("Reset all story stages, quests, case unlocks, and item counts for a New Wipe?")) {
      setSave(DEFAULT_SAVE_STATE);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(save, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tarkov-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<SaveState>;
        setSave({
          playerLevel: typeof parsed.playerLevel === "number" ? Math.min(79, Math.max(1, parsed.playerLevel)) : 1,
          completedStoryStages: Array.isArray(parsed.completedStoryStages) ? parsed.completedStoryStages : [],
          completedQuests: Array.isArray(parsed.completedQuests) ? parsed.completedQuests : [],
          acquiredUnlocks: Array.isArray(parsed.acquiredUnlocks) ? parsed.acquiredUnlocks : [],
          pinnedUnlockGoals: Array.isArray(parsed.pinnedUnlockGoals) ? parsed.pinnedUnlockGoals : [],
          itemCounts: parsed.itemCounts && typeof parsed.itemCounts === "object" ? parsed.itemCounts : {}
        });
      } catch {
        window.alert("Invalid JSON progress file.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  // Filtered collections
  const filteredChapters = useMemo(
    () =>
      STORY_CHAPTERS.filter((c) => {
        if (storyFilter === "Main Story Only") return c.isMainStory;
        if (storyFilter === "Side Story Only") return !c.isMainStory;
        return true;
      }),
    [storyFilter]
  );

  const selectedChapter =
    filteredChapters.find((c) => c.id === selectedChapterId) ?? filteredChapters[0];

  const traderOptions = useMemo(() => {
    const unique = Array.from(new Set(quests.map((q) => q.trader))).sort();
    return ["All", ...unique];
  }, [quests]);

  const filteredQuests = useMemo(() => {
    const search = questSearch.trim().toLowerCase();
    const list = quests.filter((q) => {
      if (questSection !== "All" && q.section !== questSection) return false;
      if (questTrader !== "All" && q.trader !== questTrader) return false;
      if (questMap !== "All" && !q.map.toLowerCase().includes(questMap.toLowerCase())) return false;
      if (kappaOnly && !q.isKappaRequired) return false;
      const done = isQuestCompleted(q);
      const ready = isQuestAvailable(q);
      if (questStatus === "Ready Now" && !ready) return false;
      if (questStatus === "Completed" && !done) return false;
      if (questStatus === "Locked" && (done || ready)) return false;
      if (search) {
        const hit =
          q.name.toLowerCase().includes(search) ||
          q.trader.toLowerCase().includes(search) ||
          q.map.toLowerCase().includes(search) ||
          q.keyItems.some((k) => k.toLowerCase().includes(search)) ||
          q.rewards.some((r) => r.toLowerCase().includes(search));
        if (!hit) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (questSort === "Ready First") {
        const ra = isQuestCompleted(a) ? 2 : isQuestAvailable(a) ? 0 : 1;
        const rb = isQuestCompleted(b) ? 2 : isQuestAvailable(b) ? 0 : 1;
        if (ra !== rb) return ra - rb;
        return a.orderHint - b.orderHint;
      }
      if (questSort === "Impact (Most Unlocks)") {
        const da = isQuestCompleted(a) ? 1 : 0;
        const db = isQuestCompleted(b) ? 1 : 0;
        if (da !== db) return da - db;
        if (b.impactCount !== a.impactCount) return b.impactCount - a.impactCount;
        return a.minLevel - b.minLevel;
      }
      if (questSort === "Chain Depth") {
        if (a.chainDepth !== b.chainDepth) return a.chainDepth - b.chainDepth;
        return a.minLevel - b.minLevel;
      }
      if (questSort === "Level (Low → High)") {
        if (a.minLevel !== b.minLevel) return a.minLevel - b.minLevel;
        return a.orderHint - b.orderHint;
      }
      if (questSort === "Trader") {
        const cmp = a.trader.localeCompare(b.trader);
        return cmp !== 0 ? cmp : a.orderHint - b.orderHint;
      }
      if (questSort === "Map") {
        const cmp = a.map.localeCompare(b.map);
        return cmp !== 0 ? cmp : a.orderHint - b.orderHint;
      }
      return a.orderHint - b.orderHint;
    });

    return list;
  }, [quests, questSection, questTrader, questMap, kappaOnly, questStatus, questSearch, questSort, save]);

  const selectedQuest =
    filteredQuests.find((q) => q.id === selectedQuestId) ?? filteredQuests[0];

  const isUnlockPrereqMet = (u: (typeof UNLOCK_ITEMS)[number]) => {
    if (!u.requiredQuestId && !u.requiredQuestName) return true;
    if (u.requiredQuestId && completedQuestSet.has(u.requiredQuestId)) return true;
    if (u.requiredQuestName) {
      const clean = u.requiredQuestName.split(" (")[0].trim().toLowerCase();
      return completedQuestNameSet.has(clean);
    }
    return false;
  };

  const filteredUnlocks = useMemo(() => {
    const list = UNLOCK_ITEMS.filter((u) => {
      if (unlockCategory !== "All" && u.category !== unlockCategory) return false;
      if (hideAcquiredUnlocks && acquiredUnlockSet.has(u.id)) return false;
      return true;
    });
    if (unlockSort === "Ready to Unlock") {
      list.sort((a, b) => {
        const ra = acquiredUnlockSet.has(a.id) ? 2 : isUnlockPrereqMet(a) ? 0 : 1;
        const rb = acquiredUnlockSet.has(b.id) ? 2 : isUnlockPrereqMet(b) ? 0 : 1;
        return ra !== rb ? ra - rb : a.name.localeCompare(b.name);
      });
    } else if (unlockSort === "Name") {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else if (unlockSort === "Trader") {
      list.sort((a, b) => a.trader.localeCompare(b.trader) || a.name.localeCompare(b.name));
    }
    return list;
  }, [unlockCategory, hideAcquiredUnlocks, unlockSort, acquiredUnlockSet, completedQuestSet, completedQuestNameSet]);

  const targetUnlockChain = useMemo(
    () => buildUnlockQuestChain(UNLOCK_ITEMS, pinnedUnlockSet, quests),
    [pinnedUnlockSet, quests]
  );

  const itemCategories = useMemo(
    () => ["All", ...Array.from(new Set(QUEST_ITEM_NEEDS.map((i) => i.category)))],
    []
  );

  const filteredItems = useMemo(() => {
    const search = itemSearch.trim().toLowerCase();
    const list = QUEST_ITEM_NEEDS.filter((i) => {
      if (itemCategory !== "All" && i.category !== itemCategory) return false;
      const owned = save.itemCounts[i.id] ?? 0;
      if (hideCompletedItems && owned >= i.totalNeeded) return false;
      if (search) {
        const hit =
          i.name.toLowerCase().includes(search) ||
          i.usedFor.some((u) => u.toLowerCase().includes(search));
        if (!hit) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (itemSort === "Most Remaining") {
        const ra = Math.max(0, a.totalNeeded - (save.itemCounts[a.id] ?? 0));
        const rb = Math.max(0, b.totalNeeded - (save.itemCounts[b.id] ?? 0));
        return rb !== ra ? rb - ra : a.name.localeCompare(b.name);
      }
      if (itemSort === "Name") return a.name.localeCompare(b.name);
      if (itemSort === "Category") return a.category.localeCompare(b.category) || a.name.localeCompare(b.name);
      if (itemSort === "FiR First") return Number(b.mustBeFir) - Number(a.mustBeFir) || a.name.localeCompare(b.name);
      return 0;
    });

    return list;
  }, [itemCategory, hideCompletedItems, itemSearch, itemSort, save.itemCounts]);

  const selectedMap = MAP_SEED_DATA.find((m) => m.id === selectedMapId) ?? MAP_SEED_DATA[0];
  const selectedMapQuests = useMemo(() => {
    const key = selectedMap.name === "Streets of Tarkov" ? "streets" : selectedMap.name.toLowerCase();
    return quests.filter(
      (q) =>
        q.map.toLowerCase().includes(key) ||
        (selectedMap.name === "The Lab" && q.map.toLowerCase().includes("labs"))
    );
  }, [quests, selectedMap]);

  return (
    <div className="app-shell">
      {/* HEADER */}
      <header className="top-bar">
        <div className="brand-group">
          <span className="brand-title">ESCAPE FROM TARKOV</span>
          <span className="brand-sub">// TRACKER</span>
          <span className="pill" style={{ color: "var(--gold)" }}>
            {doneStoryStages} / {totalStoryStages} Story
          </span>
          <span className="pill" style={{ color: "var(--green)" }}>
            {doneQuestsCount} / {quests.length} Quests ({readyQuestsCount} Ready)
          </span>
          <span className="pill" style={{ color: "var(--blue)" }}>
            {doneUnlocksCount} / {UNLOCK_ITEMS.length} Unlocks
          </span>
          <span className="pill">
            {doneItemsCount} / {QUEST_ITEM_NEEDS.length} Items
          </span>
        </div>

        <div className="controls-group">
          <span style={{ color: "var(--muted)", fontWeight: 600, fontSize: 12 }}>PMC Lv.</span>
          <button
            className="btn btn-sm"
            onClick={() => setSave((p) => ({ ...p, playerLevel: Math.max(1, p.playerLevel - 1) }))}
          >
            -
          </button>
          <span className="level-box">{save.playerLevel}</span>
          <button
            className="btn btn-sm"
            onClick={() => setSave((p) => ({ ...p, playerLevel: Math.min(79, p.playerLevel + 1) }))}
          >
            +
          </button>

          <button className="btn btn-gold" onClick={handleSyncQuests} disabled={syncing}>
            {syncing ? "Syncing..." : "Sync 900+ Quests"}
          </button>
          <button className="btn" onClick={handleExportJson} title="Export progress JSON">
            Export
          </button>
          <button className="btn" onClick={() => importInputRef.current?.click()} title="Import progress JSON">
            Import
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept="application/json"
            style={{ display: "none" }}
            onChange={handleImportJson}
          />
          <a
            className="btn"
            href="https://escapefromtarkov.fandom.com/wiki/Escape_from_Tarkov_Wiki"
            target="_blank"
            rel="noreferrer"
          >
            Wiki
          </a>
          <button className="btn" onClick={handleResetWipe}>
            Reset
          </button>
        </div>
      </header>

      {/* TABS */}
      <nav className="tab-strip">
        <button className={`tab-btn ${activeTab === "story" ? "active" : ""}`} onClick={() => setActiveTab("story")}>
          1. Story Order
        </button>
        <button className={`tab-btn ${activeTab === "quests" ? "active" : ""}`} onClick={() => setActiveTab("quests")}>
          2. Trader Quests & Kappa
        </button>
        <button className={`tab-btn ${activeTab === "unlocks" ? "active" : ""}`} onClick={() => setActiveTab("unlocks")}>
          3. Case & Gear Unlocks
        </button>
        <button className={`tab-btn ${activeTab === "items" ? "active" : ""}`} onClick={() => setActiveTab("items")}>
          4. Quest & Barter Items
        </button>
        <button className={`tab-btn ${activeTab === "maps" ? "active" : ""}`} onClick={() => setActiveTab("maps")}>
          5. Tarkov Maps
        </button>
      </nav>

      {/* TAB 1: STORY ORDER */}
      {activeTab === "story" && (
        <main className="tab-content">
          <div className="split-pane split-story">
            <section className="panel">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span className="section-heading" style={{ color: "var(--gold)", marginBottom: 0 }}>
                  CHAPTERS
                </span>
                <select
                  value={storyFilter}
                  onChange={(e) => setStoryFilter(e.target.value as typeof storyFilter)}
                >
                  <option value="All">All</option>
                  <option value="Main Story Only">Main Story Only</option>
                  <option value="Side Story Only">Side Story Only</option>
                </select>
              </div>
              <div className="scroll-list">
                {filteredChapters.map((c) => {
                  const done = c.stages.filter((s) => completedStageSet.has(s.id)).length;
                  const selected = selectedChapter?.id === c.id;
                  return (
                    <div
                      key={c.id}
                      className={`card card-clickable ${selected ? "card-selected" : ""}`}
                      onClick={() => setSelectedChapterId(c.id)}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 10, fontWeight: 700, color: "var(--gold)" }}>
                            {c.isMainStory ? "MAIN STORY" : "SIDE STORY"}
                          </div>
                          <div style={{ fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {c.title}
                          </div>
                        </div>
                        <span className="pill" style={{ color: "var(--green)", flexShrink: 0 }}>
                          {done} / {c.stages.length}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="panel">
              {selectedChapter && (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span className="badge badge-gold">
                        {selectedChapter.isMainStory ? "MAIN STORY" : "SIDE STORY"}
                      </span>
                      <strong style={{ fontSize: 16 }}>{selectedChapter.title}</strong>
                    </div>
                    <a className="btn btn-gold btn-sm" href={selectedChapter.wikiUrl} target="_blank" rel="noreferrer">
                      Open Wiki
                    </a>
                  </div>

                  <p style={{ margin: "0 0 4px", fontSize: 12.5 }}>{selectedChapter.summary}</p>
                  <div style={{ color: "var(--muted)", fontSize: 11.5, marginBottom: 8 }}>
                    Trigger: {selectedChapter.triggerCondition}
                  </div>

                  {selectedChapter.keyDecisionNote && (
                    <div className="alert-danger" style={{ marginBottom: 6 }}>
                      {selectedChapter.keyDecisionNote}
                    </div>
                  )}

                  {selectedChapter.requiredItems.length > 0 && (
                    <div className="alert-info" style={{ marginBottom: 8 }}>
                      Key Items / Hideout: {selectedChapter.requiredItems.join("  •  ")}
                    </div>
                  )}

                  <div className="scroll-list">
                    {selectedChapter.stages.map((s) => (
                      <label
                        key={s.id}
                        className="card"
                        style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10, cursor: "pointer" }}
                      >
                        <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                          <input
                            type="checkbox"
                            checked={completedStageSet.has(s.id)}
                            onChange={() => toggleStage(s.id)}
                            style={{ marginTop: 2 }}
                          />
                          <div>
                            <div style={{ fontWeight: 600 }}>{s.title}</div>
                            <div style={{ color: "var(--muted)", fontSize: 11.5 }}>{s.description}</div>
                          </div>
                        </div>
                        <span className="badge badge-gold" style={{ flexShrink: 0 }}>
                          {s.map}
                        </span>
                      </label>
                    ))}
                  </div>
                </>
              )}
            </section>
          </div>
        </main>
      )}

      {/* TAB 2: TRADER QUESTS & KAPPA */}
      {activeTab === "quests" && (
        <main className="tab-content">
          <div className="toolbar">
            <label className="field-label">
              <strong style={{ color: "var(--gold)" }}>Section:</strong>
              <select value={questSection} onChange={(e) => setQuestSection(e.target.value)}>
                {QUEST_SECTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>

            <label className="field-label">
              <strong style={{ color: "var(--gold)" }}>Sort:</strong>
              <select value={questSort} onChange={(e) => setQuestSort(e.target.value)}>
                {QUEST_SORTS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>

            <label className="field-label">
              Trader:
              <select value={questTrader} onChange={(e) => setQuestTrader(e.target.value)}>
                {traderOptions.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </label>

            <label className="field-label">
              Map:
              <select value={questMap} onChange={(e) => setQuestMap(e.target.value)}>
                {MAP_FILTER_OPTIONS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </label>

            <label className="field-label">
              Status:
              <select value={questStatus} onChange={(e) => setQuestStatus(e.target.value)}>
                <option value="All">All</option>
                <option value="Ready Now">Ready Now</option>
                <option value="Locked">Locked</option>
                <option value="Completed">Completed</option>
              </select>
            </label>

            <label className="field-label" style={{ cursor: "pointer", color: "var(--text)", fontWeight: 600 }}>
              <input type="checkbox" checked={kappaOnly} onChange={(e) => setKappaOnly(e.target.checked)} />
              Kappa
            </label>

            <input
              type="text"
              placeholder="Search quest, item, reward..."
              value={questSearch}
              onChange={(e) => setQuestSearch(e.target.value)}
              style={{ width: 170 }}
            />

            <button className="btn btn-gold btn-sm" onClick={handleSyncQuests} disabled={syncing}>
              {syncing ? "Syncing..." : "Sync 900+ Quests"}
            </button>

            {syncStatus && <span style={{ color: "var(--green)", fontSize: 11 }}>{syncStatus}</span>}
          </div>

          <div className="split-pane split-quests">
            <section className="panel">
              <div className="scroll-list">
                {filteredQuests.map((q) => {
                  const done = isQuestCompleted(q);
                  const ready = isQuestAvailable(q);
                  const selected = selectedQuest?.id === q.id;
                  return (
                    <div
                      key={q.id}
                      className={`card card-clickable ${selected ? "card-selected" : ""}`}
                      onClick={() => setSelectedQuestId(q.id)}
                      style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                        <input
                          type="checkbox"
                          checked={done}
                          onChange={(e) => {
                            e.stopPropagation();
                            toggleQuest(q);
                          }}
                          onClick={(e) => e.stopPropagation()}
                        />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                            <strong style={{ fontSize: 13 }}>{q.name}</strong>
                            {q.isKappaRequired && <span className="badge badge-kappa">KAPPA</span>}
                            {q.impactCount > 0 && (
                              <span className="badge badge-green">+{q.impactCount} unlocks</span>
                            )}
                          </div>
                          <div style={{ color: "var(--muted)", fontSize: 11 }}>
                            <span style={{ color: "var(--blue)" }}>{q.section}</span> • {q.trader} • {q.map} • Lv.{q.minLevel}
                          </div>
                        </div>
                      </div>

                      <span
                        className="pill"
                        style={{
                          flexShrink: 0,
                          color: done ? "var(--green)" : ready ? "var(--gold)" : "var(--muted)"
                        }}
                      >
                        {questStatusLabel(q)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="panel panel-gold">
              {selectedQuest ? (
                <div className="scroll-list" style={{ gap: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                    <div>
                      <div style={{ fontSize: 17, fontWeight: 700, color: "var(--gold)" }}>{selectedQuest.name}</div>
                      <div style={{ color: "var(--muted)", fontSize: 12 }}>
                        <span style={{ color: "var(--blue)" }}>{selectedQuest.section}</span> • {selectedQuest.trader} •{" "}
                        {selectedQuest.map} • Min Lv.{selectedQuest.minLevel}
                      </div>
                    </div>
                    <a className="btn btn-gold btn-sm" href={selectedQuest.wikiUrl} target="_blank" rel="noreferrer">
                      Open Wiki
                    </a>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 600, cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={isQuestCompleted(selectedQuest)}
                        onChange={() => toggleQuest(selectedQuest)}
                      />
                      Mark Quest Completed
                    </label>
                    {!isQuestCompleted(selectedQuest) && !isQuestAvailable(selectedQuest) && (
                      <button className="btn btn-sm" onClick={() => completeAllPrereqs(selectedQuest)}>
                        Jump Ahead (Complete Prereqs)
                      </button>
                    )}
                  </div>

                  <div>
                    <div className="section-heading" style={{ color: "var(--gold)" }}>OBJECTIVES</div>
                    <div className="card">
                      {selectedQuest.objectives.map((o, idx) => (
                        <div key={idx} style={{ marginBottom: 3 }}>• {o}</div>
                      ))}
                    </div>
                  </div>

                  {selectedQuest.prerequisiteNames && (
                    <div>
                      <div className="section-heading" style={{ color: "var(--muted)" }}>PREREQUISITE QUESTS</div>
                      <div className="card">{selectedQuest.prerequisiteNames}</div>
                    </div>
                  )}

                  {selectedQuest.unlocksNextNames && (
                    <div>
                      <div className="section-heading" style={{ color: "var(--blue)" }}>UNLOCKS NEXT</div>
                      <div className="card" style={{ color: "var(--blue)" }}>{selectedQuest.unlocksNextNames}</div>
                    </div>
                  )}

                  {selectedQuest.keyItems.length > 0 && (
                    <div>
                      <div className="section-heading" style={{ color: "#e5c07b" }}>ITEMS NEEDED</div>
                      <div className="card" style={{ color: "#e5c07b" }}>{selectedQuest.keyItems.join(", ")}</div>
                    </div>
                  )}

                  <div>
                    <div className="section-heading" style={{ color: "var(--green)" }}>REWARDS</div>
                    <div className="card" style={{ color: "var(--green)" }}>{selectedQuest.rewards.join("  |  ")}</div>
                  </div>
                </div>
              ) : (
                <div style={{ color: "var(--muted)" }}>No quests match your current filters.</div>
              )}
            </section>
          </div>
        </main>
      )}

      {/* TAB 3: CASE & GEAR UNLOCKS */}
      {activeTab === "unlocks" && (
        <main className="tab-content">
          <div className="toolbar">
            <label className="field-label">
              <strong style={{ color: "var(--gold)" }}>Sort:</strong>
              <select value={unlockSort} onChange={(e) => setUnlockSort(e.target.value)}>
                <option value="Recommended">Recommended</option>
                <option value="Ready to Unlock">Ready to Unlock</option>
                <option value="Name">Name</option>
                <option value="Trader">Trader</option>
              </select>
            </label>
            <label className="field-label">
              Category:
              <select value={unlockCategory} onChange={(e) => setUnlockCategory(e.target.value)}>
                <option value="All">All</option>
                <option value="Storage Cases">Storage Cases</option>
                <option value="Secure & Key Cases">Secure & Key Cases</option>
              </select>
            </label>
            <label className="field-label" style={{ cursor: "pointer", color: "var(--text)" }}>
              <input
                type="checkbox"
                checked={hideAcquiredUnlocks}
                onChange={(e) => setHideAcquiredUnlocks(e.target.checked)}
              />
              Hide Acquired
            </label>
          </div>

          <div className="split-pane split-unlocks">
            <section className="panel">
              <div className="scroll-list">
                {filteredUnlocks.map((u) => {
                  const prereqMet = isUnlockPrereqMet(u);
                  return (
                    <div
                      key={u.id}
                      className="card"
                      style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}
                    >
                      <div style={{ display: "flex", flexDirection: "column", gap: 4, flexShrink: 0 }}>
                        <label style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, cursor: "pointer" }}>
                          <input
                            type="checkbox"
                            checked={acquiredUnlockSet.has(u.id)}
                            onChange={() => toggleUnlockOwned(u.id)}
                          />
                          Owned
                        </label>
                        {u.requiredQuestName && (
                          <label
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 5,
                              fontSize: 11,
                              color: "var(--gold)",
                              cursor: "pointer"
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={pinnedUnlockSet.has(u.id)}
                              onChange={() => toggleUnlockPinned(u.id)}
                            />
                            Track Chain
                          </label>
                        )}
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 2 }}>
                          <strong style={{ fontSize: 13.5 }}>{u.name}</strong>
                          <span className="badge badge-gold">{u.trader}</span>
                          <span className="badge badge-blue">{u.loyaltyLevel}</span>
                        </div>
                        <div style={{ color: "#e5c07b", fontSize: 11.5, marginBottom: 2 }}>{u.barterOrCost}</div>
                        <div style={{ fontSize: 11, fontWeight: 600, color: prereqMet ? "var(--green)" : "var(--muted)" }}>
                          {!u.requiredQuestName
                            ? "No quest prereq (Trader LL / Craft)"
                            : prereqMet
                              ? `Quest Ready: ${u.requiredQuestName} ✓`
                              : `Needs Quest: ${u.requiredQuestName}`}
                        </div>
                      </div>

                      <a className="btn btn-sm" href={u.wikiUrl} target="_blank" rel="noreferrer">
                        Wiki
                      </a>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="panel panel-gold">
              <div className="section-heading" style={{ color: "var(--gold)", fontSize: 13 }}>
                TARGET UNLOCK QUEST CHAIN
              </div>
              <div style={{ color: "var(--muted)", fontSize: 11.5, marginBottom: 10 }}>
                {pinnedUnlockSet.size === 0
                  ? "Check 'Track Chain' on any Case or Unlock on the left to build its required quest order."
                  : `Tracking ${pinnedUnlockSet.size} goal(s) — ${targetUnlockChain.length} quest(s) in chain`}
              </div>
              <div className="scroll-list">
                {targetUnlockChain.map((step) => {
                  const done = isQuestCompleted(step.quest);
                  const ready = isQuestAvailable(step.quest);
                  return (
                    <div
                      key={step.quest.id}
                      className="card"
                      style={{ display: "flex", alignItems: "center", gap: 8 }}
                    >
                      <span
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: 11,
                          background: "#2a2419",
                          border: "1px solid var(--gold)",
                          color: "var(--gold)",
                          fontWeight: 700,
                          fontSize: 11,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0
                        }}
                      >
                        {step.stepNumber}
                      </span>
                      <input
                        type="checkbox"
                        checked={done}
                        onChange={() => toggleQuest(step.quest)}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                          <strong style={{ fontSize: 12.5 }}>{step.quest.name}</strong>
                          <span
                            className="badge"
                            style={{
                              background: "#1b232e",
                              color: done ? "var(--green)" : ready ? "var(--gold)" : "var(--muted)"
                            }}
                          >
                            {questStatusLabel(step.quest)}
                          </span>
                        </div>
                        <div style={{ color: "var(--muted)", fontSize: 11 }}>
                          {step.quest.trader} • {step.quest.map} • Lv.{step.quest.minLevel}
                        </div>
                        <div style={{ color: "var(--blue)", fontSize: 10.5 }}>
                          Unlocks: {step.forUnlocksText}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </main>
      )}

      {/* TAB 4: GOOD QUEST & BARTER ITEMS */}
      {activeTab === "items" && (
        <main className="tab-content">
          <div className="toolbar">
            <label className="field-label">
              <strong style={{ color: "var(--gold)" }}>Sort:</strong>
              <select value={itemSort} onChange={(e) => setItemSort(e.target.value)}>
                <option value="Most Remaining">Most Remaining</option>
                <option value="Name">Name</option>
                <option value="Category">Category</option>
                <option value="FiR First">FiR First</option>
              </select>
            </label>
            <label className="field-label">
              Category:
              <select value={itemCategory} onChange={(e) => setItemCategory(e.target.value)}>
                {itemCategories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="field-label" style={{ cursor: "pointer", color: "var(--text)" }}>
              <input
                type="checkbox"
                checked={hideCompletedItems}
                onChange={(e) => setHideCompletedItems(e.target.checked)}
              />
              Hide Completed
            </label>
            <input
              type="text"
              placeholder="Search item or quest..."
              value={itemSearch}
              onChange={(e) => setItemSearch(e.target.value)}
              style={{ width: 200 }}
            />
          </div>

          <div className="grid-2col">
            {filteredItems.map((item) => {
              const owned = save.itemCounts[item.id] ?? 0;
              const complete = owned >= item.totalNeeded;
              return (
                <div
                  key={item.id}
                  className="card"
                  style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
                      <strong style={{ fontSize: 13 }}>{item.name}</strong>
                      <span className={`badge ${item.mustBeFir ? "badge-red" : "badge-blue"}`}>
                        {item.mustBeFir ? "FiR Required" : "Non-FiR OK"}
                      </span>
                    </div>
                    <div style={{ color: "var(--gold)", fontSize: 11, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {item.usedFor.join("  •  ")}
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                    <button className="btn btn-sm" onClick={() => adjustItemCount(item.id, -1)}>
                      -
                    </button>
                    <span
                      style={{
                        background: "#111317",
                        border: "1px solid var(--border-dark)",
                        borderRadius: 4,
                        padding: "3px 8px",
                        minWidth: 54,
                        textAlign: "center",
                        fontWeight: 700,
                        color: complete ? "var(--green)" : "var(--text)"
                      }}
                    >
                      {owned} / {item.totalNeeded}
                    </span>
                    <button className="btn btn-sm" onClick={() => adjustItemCount(item.id, 1)}>
                      +
                    </button>
                    <a className="btn btn-sm" href={item.wikiUrl} target="_blank" rel="noreferrer">
                      Wiki
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      )}

      {/* TAB 5: TARKOV MAPS */}
      {activeTab === "maps" && (
        <main className="tab-content">
          <div className="split-pane split-maps">
            <div className="grid-2col">
              {MAP_SEED_DATA.map((m) => (
                <div
                  key={m.id}
                  className={`card ${selectedMap.id === m.id ? "card-selected" : ""}`}
                  style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 8 }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                      <span
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: 6,
                          background: "#12151a",
                          border: `2px solid ${m.accentHex}`,
                          color: m.accentHex,
                          fontWeight: 700,
                          fontSize: 14,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center"
                        }}
                      >
                        {m.shortCode}
                      </span>
                      <div>
                        <div style={{ fontSize: 15, fontWeight: 700 }}>{m.name}</div>
                        <div style={{ color: "var(--muted)", fontSize: 11 }}>
                          {m.players} • {m.duration}
                        </div>
                      </div>
                    </div>
                    <div style={{ fontSize: 11.5, marginBottom: 6 }}>{m.description}</div>
                    <div style={{ fontSize: 11, color: "var(--green)", marginBottom: 2 }}>
                      Extracts: {m.extractsSummary}
                    </div>
                    <div style={{ fontSize: 11, color: "#e06c75" }}>Bosses: {m.bossSummary}</div>
                  </div>

                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <a className="btn btn-gold btn-sm" href={m.wikiMapUrl} target="_blank" rel="noreferrer">
                      Wiki Map
                    </a>
                    <a className="btn btn-sm" href={m.tarkovDevMapUrl} target="_blank" rel="noreferrer">
                      Tarkov.dev
                    </a>
                    <button className="btn btn-sm" onClick={() => setSelectedMapId(m.id)}>
                      Inspect Quests →
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <section className="panel panel-gold">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <strong style={{ fontSize: 16, color: "var(--gold)" }}>{selectedMap.name}</strong>
                <a className="btn btn-gold btn-sm" href={selectedMap.wikiMapUrl} target="_blank" rel="noreferrer">
                  Wiki Map
                </a>
              </div>

              <div className="section-heading" style={{ color: "var(--gold)" }}>KEY EXTRACTS, BOSSES & QUEST SPOTS</div>
              <div className="scroll-list" style={{ marginBottom: 10 }}>
                {selectedMap.markers.map((mk, idx) => (
                  <div key={idx} className="card">
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span
                        className="badge"
                        style={{
                          background:
                            mk.kind === "Extract" ? "var(--green)" : mk.kind === "Quest" ? "var(--gold)" : "var(--red)",
                          color: "#0e1013"
                        }}
                      >
                        {mk.kind}
                      </span>
                      <strong style={{ fontSize: 12 }}>{mk.title}</strong>
                    </div>
                    <div style={{ color: "var(--muted)", fontSize: 11, marginTop: 2 }}>{mk.details}</div>
                  </div>
                ))}
              </div>

              <div className="section-heading" style={{ color: "var(--green)" }}>TRACKED QUESTS ON THIS MAP</div>
              <div className="scroll-list">
                {selectedMapQuests.map((q) => (
                  <label
                    key={q.id}
                    className="card"
                    style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}
                  >
                    <input
                      type="checkbox"
                      checked={isQuestCompleted(q)}
                      onChange={() => toggleQuest(q)}
                    />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 12 }}>{q.name}</div>
                      <div style={{ color: "var(--muted)", fontSize: 11 }}>
                        {q.trader} • {questStatusLabel(q)}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </section>
          </div>
        </main>
      )}
    </div>
  );
}
