import { ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import { ByMapView } from "./components/ByMapView";
import { ByUnlockView } from "./components/ByUnlockView";
import { ChangelogView } from "./components/ChangelogView";
import { GuidedPathsView } from "./components/GuidedPathsView";
import { QuestDetailSheet } from "./components/QuestDetailSheet";
import { QUEST_ITEM_NEEDS, SEED_TRADER_QUESTS, STORY_CHAPTERS, UNLOCK_ITEMS } from "./data/wikiSeedData";
import { createEmptyProfile, loadSaveState, normalizeGameMode, persistSaveState, sanitizeProfile } from "./services/storageService";
import { GameMode, ModeProfile, SaveState, TraderQuest } from "./types/tarkov";

type NavId = "paths" | "maps" | "unlocks" | "quests" | "items" | "changelog";

const QUEST_SORTS = [
  "Ready First",
  "Highest XP",
  "Impact (Most Unlocks)",
  "Level (Low → High)",
  "Chain Depth",
  "Trader"
];

const MAP_OPTIONS = [
  "All",
  "Ground Zero",
  "Customs",
  "Woods",
  "Factory",
  "Interchange",
  "Shoreline",
  "Lighthouse",
  "Reserve",
  "Streets of Tarkov",
  "The Lab",
  "End of the Line",
  "Icebreaker",
  "The Labyrinth",
  "Any"
];

export default function App() {
  const [save, setSave] = useState<SaveState>(() => loadSaveState());
  const [activeNav, setActiveNav] = useState<NavId>("paths");

  // All Quests view filters
  const [questSort, setQuestSort] = useState("Ready First");
  const [questTrader, setQuestTrader] = useState("All");
  const [questMap, setQuestMap] = useState("All");
  const [questStatus, setQuestStatus] = useState<"All" | "Ready Now" | "Locked" | "Completed">("All");
  const [vendorUnlocksOnly, setVendorUnlocksOnly] = useState(false);
  const [kappaOnly, setKappaOnly] = useState(false);
  const [factionExclusiveOnly, setFactionExclusiveOnly] = useState(false);
  const [questSearch, setQuestSearch] = useState("");

  // Quest inspector selection (works across all tabs; on mobile opens slide-up sheet)
  const [selectedQuestId, setSelectedQuestId] = useState<string>("");
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [eftSyncMessage, setEftSyncMessage] = useState<string>("");
  const [autoEftSync, setAutoEftSync] = useState(false);

  // Items view filters
  const [itemSort, setItemSort] = useState("Category");
  const [itemCategory, setItemCategory] = useState("All");
  const [hideCompletedItems, setHideCompletedItems] = useState(false);
  const [itemSearch, setItemSearch] = useState("");

  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    persistSaveState(save);
  }, [save]);

  useEffect(() => {
    if (!mobileDetailOpen && !resetModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileDetailOpen(false);
        setResetModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileDetailOpen, resetModalOpen]);

  const activeMode = save.activeMode;
  const profile = save.profiles[activeMode];

  const updateProfile = (updater: (p: ModeProfile) => ModeProfile) => {
    setSave((prev) => ({
      ...prev,
      profiles: {
        ...prev.profiles,
        [prev.activeMode]: updater(prev.profiles[prev.activeMode])
      }
    }));
  };

  // Filter full verified database by PvP/PvE/Seasonal and USEC/BEAR toggles
  const activeQuests = useMemo(
    () =>
      SEED_TRADER_QUESTS.filter((q) => {
        if (q.gameMode === "seasonal") return activeMode === "seasonal";
        const effectiveMode = activeMode === "seasonal" ? "pvp" : activeMode;
        if (q.gameMode !== "both" && q.gameMode !== effectiveMode) return false;
        if (q.faction !== "Any" && q.faction !== profile.faction) return false;
        return true;
      }),
    [activeMode, profile.faction]
  );

  const completedStageSet = useMemo(() => new Set(profile.completedStoryStages), [profile.completedStoryStages]);
  const completedQuestSet = useMemo(() => new Set(profile.completedQuests), [profile.completedQuests]);
  const acquiredUnlockSet = useMemo(() => new Set(profile.acquiredUnlocks), [profile.acquiredUnlocks]);
  const pinnedUnlockSet = useMemo(() => new Set(profile.pinnedUnlockGoals), [profile.pinnedUnlockGoals]);
  const pinnedVendorQuestSet = useMemo(() => new Set(profile.pinnedVendorQuestIds), [profile.pinnedVendorQuestIds]);

  const completedQuestNameSet = useMemo(() => {
    const names = new Set<string>();
    for (const q of activeQuests) {
      if (completedQuestSet.has(q.id) || completedQuestSet.has(q.name)) {
        names.add(q.name.toLowerCase());
      }
    }
    return names;
  }, [activeQuests, completedQuestSet]);

  const isQuestCompleted = (q: TraderQuest) =>
    completedQuestSet.has(q.id) || completedQuestSet.has(q.name);

  const isQuestAvailable = (q: TraderQuest) => {
    if (isQuestCompleted(q)) return false;
    if (profile.playerLevel < q.minLevel) return false;
    return q.prerequisites.every((pid) => completedQuestSet.has(pid));
  };

  // Actions
  const toggleStage = (stageId: string) => {
    updateProfile((prev) => {
      const next = new Set(prev.completedStoryStages);
      if (next.has(stageId)) next.delete(stageId);
      else next.add(stageId);
      return { ...prev, completedStoryStages: Array.from(next) };
    });
  };

  const toggleQuest = (q: TraderQuest) => {
    updateProfile((prev) => {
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
    const byId = new Map(activeQuests.map((q) => [q.id.toLowerCase(), q]));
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
    updateProfile((prev) => ({
      ...prev,
      playerLevel: Math.max(prev.playerLevel, target.minLevel),
      completedQuests: Array.from(new Set([...prev.completedQuests, ...toMark]))
    }));
  };

  const toggleUnlockOwned = (id: string) => {
    updateProfile((prev) => {
      const next = new Set(prev.acquiredUnlocks);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return { ...prev, acquiredUnlocks: Array.from(next) };
    });
  };

  const toggleUnlockPinned = (id: string) => {
    updateProfile((prev) => {
      const next = new Set(prev.pinnedUnlockGoals);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return { ...prev, pinnedUnlockGoals: Array.from(next) };
    });
  };

  const toggleVendorQuestPinned = (questId: string) => {
    updateProfile((prev) => {
      const next = new Set(prev.pinnedVendorQuestIds);
      if (next.has(questId)) next.delete(questId);
      else next.add(questId);
      return { ...prev, pinnedVendorQuestIds: Array.from(next) };
    });
  };

  const adjustItemCount = (id: string, delta: number) => {
    updateProfile((prev) => {
      const curr = prev.itemCounts[id] ?? 0;
      return { ...prev, itemCounts: { ...prev.itemCounts, [id]: Math.max(0, curr + delta) } };
    });
  };

  const handleSelectQuest = (q: TraderQuest) => {
    setSelectedQuestId(q.id);
    setMobileDetailOpen(true);
  };

  const handleResetMode = (modeToReset: GameMode) => {
    setSave((prev) => ({
      ...prev,
      profiles: {
        ...prev.profiles,
        [modeToReset]: createEmptyProfile(prev.profiles[modeToReset].faction)
      }
    }));
    setResetModalOpen(false);
  };

  const applyEftLogPayload = (payload: {
    completedGameIds?: string[];
    detectedMap?: string | null;
    detectedLevel?: number | null;
    logsDirFound?: boolean;
  }) => {
    const completedIds = new Set((payload.completedGameIds ?? []).map((x) => x.toLowerCase()));
    const matchedIds: string[] = [];
    for (const q of activeQuests) {
      if (q.gameId && completedIds.has(q.gameId.toLowerCase())) {
        matchedIds.push(q.id);
      }
    }
    const detectedLevel =
      typeof payload.detectedLevel === "number" && payload.detectedLevel >= 1 && payload.detectedLevel <= 99
        ? payload.detectedLevel
        : null;
    const bumpedLevel = detectedLevel !== null && detectedLevel > profile.playerLevel;

    if (matchedIds.length > 0 || bumpedLevel) {
      updateProfile((prev) => ({
        ...prev,
        playerLevel: detectedLevel !== null ? Math.max(prev.playerLevel, detectedLevel) : prev.playerLevel,
        completedQuests:
          matchedIds.length > 0
            ? Array.from(new Set([...prev.completedQuests, ...matchedIds]))
            : prev.completedQuests
      }));
    }
    const levelNote = detectedLevel !== null ? ` • Lv.${detectedLevel}` : "";
    const mapNote = payload.detectedMap ? ` • Map: ${payload.detectedMap}` : "";
    const dirNote = payload.logsDirFound === false ? " (EFT Logs folder not found—set logsDir in eft-log-sync/config.json)" : "";
    setEftSyncMessage(`Synced ${matchedIds.length} completed quests from EFT logs${levelNote}${mapNote}${dirNote}`);
  };

  const handleSyncFromEftLogs = async (silent = false) => {
    if (!silent) setEftSyncMessage("Connecting to local EFT Log Sync (localhost:41337)...");
    try {
      const res = await fetch("http://127.0.0.1:41337/progress");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const payload = (await res.json()) as {
        completedGameIds?: string[];
        detectedMap?: string | null;
        detectedLevel?: number | null;
        logsDirFound?: boolean;
      };
      const hasNewLevel =
        typeof payload.detectedLevel === "number" && payload.detectedLevel > profile.playerLevel;
      if (!silent || (payload.completedGameIds?.length ?? 0) > 0 || hasNewLevel) {
        applyEftLogPayload(payload);
      }
    } catch {
      if (!silent) {
        setEftSyncMessage(
          "Local watcher not running. Download & run EftLogSync.exe (no install needed), then click Sync EFT again."
        );
      } else {
        setAutoEftSync(false);
      }
    }
  };

  useEffect(() => {
    if (!autoEftSync) return;
    handleSyncFromEftLogs(true);
    const id = window.setInterval(() => handleSyncFromEftLogs(true), 5000);
    return () => window.clearInterval(id);
  }, [autoEftSync]);

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(save, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tarkov-progress-all-modes-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<SaveState> &
          Partial<ModeProfile> & { gameMode?: unknown; completedGameIds?: string[]; detectedMap?: string | null };
        if (Array.isArray(parsed.completedGameIds)) {
          applyEftLogPayload(parsed);
        } else if (parsed.profiles) {
          setSave({
            activeMode: normalizeGameMode(parsed.activeMode),
            profiles: {
              pvp: sanitizeProfile(parsed.profiles.pvp),
              pve: sanitizeProfile(parsed.profiles.pve),
              seasonal: sanitizeProfile(parsed.profiles.seasonal)
            }
          });
        } else {
          // Support importing legacy v1/v2 single-profile JSON into active mode
          const mode = parsed.gameMode ? normalizeGameMode(parsed.gameMode) : activeMode;
          const importedProfile = sanitizeProfile(parsed);
          setSave((prev) => ({
            ...prev,
            activeMode: mode,
            profiles: { ...prev.profiles, [mode]: importedProfile }
          }));
        }
      } catch {
        window.alert("Invalid JSON progress file.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  // Summary counts for sidebar/nav
  const totalStoryStages = STORY_CHAPTERS.reduce((a, c) => a + c.stages.length, 0);
  const doneStoryStages = STORY_CHAPTERS.reduce(
    (a, c) => a + c.stages.filter((s) => completedStageSet.has(s.id)).length,
    0
  );
  const doneQuestsCount = activeQuests.filter(isQuestCompleted).length;
  const readyQuestsCount = activeQuests.filter(isQuestAvailable).length;
  const doneUnlocksCount = UNLOCK_ITEMS.filter((u) => acquiredUnlockSet.has(u.id)).length;
  const doneItemsCount = QUEST_ITEM_NEEDS.filter((i) => (profile.itemCounts[i.id] ?? 0) >= i.totalNeeded).length;

  // All Quests filtered list
  const traderOptions = useMemo(
    () => ["All", ...Array.from(new Set(activeQuests.map((q) => q.trader))).sort()],
    [activeQuests]
  );

  const filteredQuests = useMemo(() => {
    const s = questSearch.trim().toLowerCase();
    const list = activeQuests.filter((q) => {
      if (questTrader !== "All" && q.trader !== questTrader) return false;
      if (questMap !== "All" && !q.maps.some((m) => m.toLowerCase() === questMap.toLowerCase())) return false;
      if (vendorUnlocksOnly && q.vendorUnlocks.length === 0) return false;
      if (kappaOnly && !q.isKappaRequired) return false;
      if (factionExclusiveOnly && q.faction !== profile.faction) return false;
      const done = isQuestCompleted(q);
      const ready = isQuestAvailable(q);
      if (questStatus === "Ready Now" && !ready) return false;
      if (questStatus === "Completed" && !done) return false;
      if (questStatus === "Locked" && (done || ready)) return false;
      if (s) {
        const hit =
          q.name.toLowerCase().includes(s) ||
          q.trader.toLowerCase().includes(s) ||
          q.map.toLowerCase().includes(s) ||
          q.vendorUnlocks.some((v) => v.itemName.toLowerCase().includes(s)) ||
          q.keyItems.some((k) => k.toLowerCase().includes(s));
        if (!hit) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (questSort === "Ready First") {
        const ra = isQuestCompleted(a) ? 2 : isQuestAvailable(a) ? 0 : 1;
        const rb = isQuestCompleted(b) ? 2 : isQuestAvailable(b) ? 0 : 1;
        if (ra !== rb) return ra - rb;
        return a.minLevel - b.minLevel || a.orderHint - b.orderHint;
      }
      if (questSort === "Highest XP") {
        const da = isQuestCompleted(a) ? 1 : 0;
        const db = isQuestCompleted(b) ? 1 : 0;
        if (da !== db) return da - db;
        return b.experience - a.experience || a.minLevel - b.minLevel;
      }
      if (questSort === "Impact (Most Unlocks)") {
        const da = isQuestCompleted(a) ? 1 : 0;
        const db = isQuestCompleted(b) ? 1 : 0;
        if (da !== db) return da - db;
        return b.impactCount - a.impactCount || a.minLevel - b.minLevel;
      }
      if (questSort === "Level (Low → High)") {
        return a.minLevel - b.minLevel || a.orderHint - b.orderHint;
      }
      if (questSort === "Chain Depth") {
        return a.chainDepth - b.chainDepth || a.minLevel - b.minLevel;
      }
      if (questSort === "Trader") {
        return a.trader.localeCompare(b.trader) || a.minLevel - b.minLevel;
      }
      return a.orderHint - b.orderHint;
    });

    return list;
  }, [activeQuests, questTrader, questMap, vendorUnlocksOnly, kappaOnly, factionExclusiveOnly, questStatus, questSearch, questSort, save]);

  const selectedQuest =
    activeQuests.find((q) => q.id === selectedQuestId) ?? filteredQuests[0] ?? activeQuests[0] ?? null;

  // Items filtered
  const itemCategories = useMemo(
    () => ["All", ...Array.from(new Set(QUEST_ITEM_NEEDS.map((i) => i.category)))],
    []
  );

  const filteredItems = useMemo(() => {
    const s = itemSearch.trim().toLowerCase();
    const list = QUEST_ITEM_NEEDS.filter((i) => {
      if (itemCategory !== "All" && i.category !== itemCategory) return false;
      const owned = profile.itemCounts[i.id] ?? 0;
      if (hideCompletedItems && owned >= i.totalNeeded) return false;
      if (s && !i.name.toLowerCase().includes(s) && !i.usedFor.some((u) => u.toLowerCase().includes(s))) {
        return false;
      }
      return true;
    });
    list.sort((a, b) => {
      if (itemSort === "Total Needed") {
        return b.totalNeeded - a.totalNeeded || a.name.localeCompare(b.name);
      }
      if (itemSort === "Name") return a.name.localeCompare(b.name);
      if (itemSort === "Category") return a.category.localeCompare(b.category) || a.name.localeCompare(b.name);
      if (itemSort === "FiR First") return Number(b.mustBeFir) - Number(a.mustBeFir) || a.name.localeCompare(b.name);
      return 0;
    });
    return list;
  }, [itemCategory, hideCompletedItems, itemSearch, itemSort, profile.itemCounts]);

  return (
    <div className="app-layout">
      {/* TOP BAR */}
      <header className="topbar">
        <div className="brand">
          <img className="brand-mark" src="/favicon.svg" alt="" />
          <div className="brand-title">
            TARKOV <span>TRACKER</span>
          </div>
        </div>

        <div className="topbar-controls">
          {/* PMC Level */}
          <div className="level-stepper" title="Your current PMC Level">
            <span className="level-stepper-label">LV</span>
            <button
              className="icon-btn"
              onClick={() => updateProfile((p) => ({ ...p, playerLevel: Math.max(1, p.playerLevel - 1) }))}
            >
              -
            </button>
            <span className="level-stepper-val">{profile.playerLevel}</span>
            <button
              className="icon-btn"
              onClick={() => updateProfile((p) => ({ ...p, playerLevel: Math.min(79, p.playerLevel + 1) }))}
            >
              +
            </button>
          </div>

          {/* PvP / PvE / Seasonal Toggle (separate progression per mode) */}
          <div className="segmented" title="Each mode stores separate progression">
            <button
              className={`seg-btn ${activeMode === "pvp" ? "active" : ""}`}
              onClick={() => setSave((p) => ({ ...p, activeMode: "pvp" }))}
            >
              PvP
            </button>
            <button
              className={`seg-btn ${activeMode === "pve" ? "active" : ""}`}
              onClick={() => setSave((p) => ({ ...p, activeMode: "pve" }))}
            >
              PvE
            </button>
            <button
              className={`seg-btn ${activeMode === "seasonal" ? "active" : ""}`}
              onClick={() => setSave((p) => ({ ...p, activeMode: "seasonal" }))}
            >
              Seasonal
            </button>
          </div>

          {/* USEC / BEAR Toggle */}
          <div className="segmented" title="Toggle USEC vs BEAR faction-specific quests">
            <button
              className={`seg-btn ${profile.faction === "USEC" ? "active-blue" : ""}`}
              onClick={() => updateProfile((p) => ({ ...p, faction: "USEC" }))}
            >
              USEC
            </button>
            <button
              className={`seg-btn ${profile.faction === "BEAR" ? "active-red" : ""}`}
              onClick={() => updateProfile((p) => ({ ...p, faction: "BEAR" }))}
            >
              BEAR
            </button>
          </div>

          <button className="btn btn-gold btn-sm desktop-only" onClick={() => handleSyncFromEftLogs(false)} title="Pull quest completions from local EftLogSync.exe (localhost:41337)">
            Sync EFT
          </button>
          <label
            className="desktop-only"
            style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, color: autoEftSync ? "var(--green)" : "var(--text-dim)", cursor: "pointer" }}
            title="Auto-sync from EftLogSync.exe every 5s"
          >
            <input type="checkbox" checked={autoEftSync} onChange={(e) => setAutoEftSync(e.target.checked)} />
            Auto
          </label>
          <button className="btn btn-sm desktop-only" onClick={handleExportJson}>
            Export
          </button>
          <button className="btn btn-sm desktop-only" onClick={() => importInputRef.current?.click()}>
            Import
          </button>
          <button className="btn btn-sm" onClick={() => setResetModalOpen(true)}>
            Reset Wipe
          </button>
          <button
            className={`btn btn-sm ${activeNav === "changelog" ? "btn-gold" : ""}`}
            onClick={() => setActiveNav("changelog")}
            title="View Changelog & Release Notes"
          >
            v1.1.0
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept="application/json"
            style={{ display: "none" }}
            onChange={handleImportJson}
          />
        </div>
      </header>

      {/* BODY: DESKTOP SIDEBAR + WORKSPACE */}
      <div className="body-shell">
        <aside className="sidebar">
          <button className={`nav-item ${activeNav === "paths" ? "active" : ""}`} onClick={() => setActiveNav("paths")}>
            <div className="nav-item-top">
              <span>Guided Paths</span>
              <span className="badge badge-gold">
                {doneStoryStages}/{totalStoryStages}
              </span>
            </div>
            <div className="nav-item-sub">Maps, High-XP, Unlocks, Kappa</div>
          </button>

          <button className={`nav-item ${activeNav === "maps" ? "active" : ""}`} onClick={() => setActiveNav("maps")}>
            <div className="nav-item-top">
              <span>By Map</span>
              <span className="badge badge-green">{readyQuestsCount} Ready</span>
            </div>
            <div className="nav-item-sub">Stack raids per location</div>
          </button>

          <button className={`nav-item ${activeNav === "unlocks" ? "active" : ""}`} onClick={() => setActiveNav("unlocks")}>
            <div className="nav-item-top">
              <span>By Unlock</span>
              <span className="badge badge-gold">
                {doneUnlocksCount}/{UNLOCK_ITEMS.length}
              </span>
            </div>
            <div className="nav-item-sub">Cases, ammo & vendor gear</div>
          </button>

          <button className={`nav-item ${activeNav === "quests" ? "active" : ""}`} onClick={() => setActiveNav("quests")}>
            <div className="nav-item-top">
              <span>All Quests</span>
              <span className="badge badge-blue">
                {doneQuestsCount}/{activeQuests.length}
              </span>
            </div>
            <div className="nav-item-sub">Levels, XP & vendor unlocks</div>
          </button>

          <button className={`nav-item ${activeNav === "items" ? "active" : ""}`} onClick={() => setActiveNav("items")}>
            <div className="nav-item-top">
              <span>FiR Items</span>
              <span className="badge badge-muted">
                {doneItemsCount}/{QUEST_ITEM_NEEDS.length}
              </span>
            </div>
            <div className="nav-item-sub">Quest & case barter stash</div>
          </button>

          <button className={`nav-item ${activeNav === "changelog" ? "active" : ""}`} onClick={() => setActiveNav("changelog")}>
            <div className="nav-item-top">
              <span>Changelog</span>
              <span className="badge badge-muted">v1.1.0</span>
            </div>
            <div className="nav-item-sub">Release notes & updates</div>
          </button>

          <div className="sidebar-footer">
            <div className="row-card" style={{ padding: "8px 10px", fontSize: 11 }}>
              <div style={{ color: "var(--text-muted)" }}>
                Mode: <strong style={{ color: "var(--gold)" }}>{activeMode === "seasonal" ? "SEASONAL" : activeMode.toUpperCase()}</strong> •{" "}
                <strong style={{ color: profile.faction === "BEAR" ? "var(--red)" : "var(--blue)" }}>
                  {profile.faction}
                </strong>
              </div>
              <div style={{ color: "var(--text-dim)", marginTop: 3 }}>
                Exclusive:{" "}
                <strong style={{ color: "var(--gold)" }}>
                  {profile.faction === "BEAR" ? "Our Own Land (Lv.30)" : "Counteraction (Lv.30)"}
                </strong>
              </div>
            </div>
            <a
              className="btn btn-sm"
              href="https://github.com/ElliotCLawrence/tarkov-tracker-web/releases/latest"
              target="_blank"
              rel="noreferrer"
            >
              Get EFT Log Sync (.exe) ↗
            </a>
            <a
              className="btn btn-gold btn-sm"
              href="https://tarkov-market.com/"
              target="_blank"
              rel="noreferrer"
            >
              Flea Market (Tarkov-Market) ↗
            </a>
            <a
              className="btn btn-sm"
              href="https://escapefromtarkov.fandom.com/wiki/Escape_from_Tarkov_Wiki"
              target="_blank"
              rel="noreferrer"
            >
              EFT Wiki Home ↗
            </a>
          </div>
        </aside>

        <main className="main-workspace">
          {eftSyncMessage && (
            <div
              className="callout callout-gold"
              style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}
            >
              <span>{eftSyncMessage}</span>
              <div style={{ display: "flex", gap: 6 }}>
                <a
                  className="btn btn-gold btn-sm"
                  href="https://github.com/ElliotCLawrence/tarkov-tracker-web/releases/latest"
                  target="_blank"
                  rel="noreferrer"
                >
                  Download EftLogSync.exe ↗
                </a>
                <button className="btn btn-sm" onClick={() => setEftSyncMessage("")}>
                  Dismiss
                </button>
              </div>
            </div>
          )}
          {activeNav === "paths" && (
            <GuidedPathsView
              activeMode={activeMode}
              quests={activeQuests}
              playerLevel={profile.playerLevel}
              completedStageSet={completedStageSet}
              completedQuestSet={completedQuestSet}
              isQuestCompleted={isQuestCompleted}
              isQuestAvailable={isQuestAvailable}
              onToggleStage={toggleStage}
              onToggleQuest={toggleQuest}
              onSelectQuest={handleSelectQuest}
            />
          )}

          {activeNav === "unlocks" && (
            <ByUnlockView
              quests={activeQuests}
              playerLevel={profile.playerLevel}
              completedQuestSet={completedQuestSet}
              completedQuestNameSet={completedQuestNameSet}
              acquiredUnlockSet={acquiredUnlockSet}
              pinnedUnlockSet={pinnedUnlockSet}
              pinnedVendorQuestSet={pinnedVendorQuestSet}
              isQuestCompleted={isQuestCompleted}
              isQuestAvailable={isQuestAvailable}
              onToggleQuest={toggleQuest}
              onToggleUnlockOwned={toggleUnlockOwned}
              onToggleUnlockPinned={toggleUnlockPinned}
              onToggleVendorQuestPinned={toggleVendorQuestPinned}
              onSelectQuest={handleSelectQuest}
            />
          )}

          {activeNav === "maps" && (
            <ByMapView
              quests={activeQuests}
              playerLevel={profile.playerLevel}
              faction={profile.faction}
              isQuestCompleted={isQuestCompleted}
              isQuestAvailable={isQuestAvailable}
              onToggleQuest={toggleQuest}
              onSelectQuest={handleSelectQuest}
              selectedQuestId={selectedQuest?.id ?? ""}
            />
          )}

          {activeNav === "quests" && (
            <>
              <div className="toolbar">
                <div className="segmented">
                  {(["All", "Ready Now", "Locked", "Completed"] as const).map((st) => (
                    <button
                      key={st}
                      className={`seg-btn ${questStatus === st ? "active" : ""}`}
                      onClick={() => setQuestStatus(st)}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <select value={questSort} onChange={(e) => setQuestSort(e.target.value)} aria-label="Sort quests">
                  {QUEST_SORTS.map((s) => (
                    <option key={s} value={s}>Sort: {s}</option>
                  ))}
                </select>

                <select value={questTrader} onChange={(e) => setQuestTrader(e.target.value)} aria-label="Trader">
                  {traderOptions.map((t) => (
                    <option key={t} value={t}>Trader: {t}</option>
                  ))}
                </select>

                <select value={questMap} onChange={(e) => setQuestMap(e.target.value)} aria-label="Map">
                  {MAP_OPTIONS.map((m) => (
                    <option key={m} value={m}>Map: {m}</option>
                  ))}
                </select>

                <label style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={vendorUnlocksOnly}
                    onChange={(e) => setVendorUnlocksOnly(e.target.checked)}
                  />
                  Vendor Unlocks
                </label>

                <label style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, cursor: "pointer" }}>
                  <input type="checkbox" checked={kappaOnly} onChange={(e) => setKappaOnly(e.target.checked)} />
                  Kappa
                </label>

                <label style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, cursor: "pointer", color: profile.faction === "BEAR" ? "var(--red)" : "var(--blue)" }}>
                  <input
                    type="checkbox"
                    checked={factionExclusiveOnly}
                    onChange={(e) => setFactionExclusiveOnly(e.target.checked)}
                  />
                  {profile.faction} Only
                </label>

                <input
                  className="input-field"
                  type="text"
                  placeholder="Search quest, unlock, item..."
                  value={questSearch}
                  onChange={(e) => setQuestSearch(e.target.value)}
                  style={{ flex: "1 1 170px", minWidth: 150 }}
                />
              </div>

              <div className="split-view split-balanced">
                <section className="panel">
                  <div className="panel-header">
                    <span className="panel-title">Tasks ({filteredQuests.length})</span>
                    <span style={{ fontSize: 11.5, color: "var(--text-dim)" }}>
                      Showing exact required levels & XP
                    </span>
                  </div>
                  <div className="scroll-stack">
                    {filteredQuests.map((q) => {
                      const done = isQuestCompleted(q);
                      const ready = isQuestAvailable(q);
                      const levelShort = !done && profile.playerLevel < q.minLevel;
                      return (
                        <div
                          key={q.id}
                          className={`row-card clickable ${selectedQuest?.id === q.id ? "selected" : ""} ${done ? "completed" : ""}`}
                          onClick={() => handleSelectQuest(q)}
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
                                <span className={`badge ${levelShort ? "badge-amber" : "badge-blue"}`}>
                                  Lv.{q.minLevel}
                                </span>
                                {q.experience > 0 && (
                                  <span className="badge badge-green">+{q.experience.toLocaleString()} XP</span>
                                )}
                                {q.vendorUnlocks.length > 0 && (
                                  <span className="badge badge-gold">Unlock</span>
                                )}
                                {q.impactCount > 0 && (
                                  <span className="badge badge-muted">+{q.impactCount} next</span>
                                )}
                              </div>
                              <div style={{ fontSize: 11.5, color: "var(--text-dim)", marginTop: 2 }}>
                                {q.trader} • {q.map}
                                {q.faction !== "Any" ? ` • ${q.faction} ONLY` : ""}
                              </div>
                            </div>
                          </div>

                          <span className={`badge ${done ? "badge-green" : ready ? "badge-gold" : "badge-muted"}`}>
                            {done ? "DONE" : ready ? "READY" : "LOCKED"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className="panel panel-accent desktop-only">
                  <QuestDetailSheet
                    quest={selectedQuest}
                    playerLevel={profile.playerLevel}
                    isCompleted={selectedQuest ? isQuestCompleted(selectedQuest) : false}
                    isAvailable={selectedQuest ? isQuestAvailable(selectedQuest) : false}
                    onToggleComplete={toggleQuest}
                    onJumpAhead={completeAllPrereqs}
                  />
                </section>
              </div>
            </>
          )}

          {activeNav === "items" && (
            <>
              <div className="toolbar">
                <select value={itemSort} onChange={(e) => setItemSort(e.target.value)} aria-label="Sort items">
                  <option value="Category">Sort: Category</option>
                  <option value="Name">Sort: Name</option>
                  <option value="Total Needed">Sort: Total Needed</option>
                  <option value="FiR First">Sort: FiR First</option>
                </select>
                <select value={itemCategory} onChange={(e) => setItemCategory(e.target.value)} aria-label="Category">
                  {itemCategories.map((c) => (
                    <option key={c} value={c}>Category: {c}</option>
                  ))}
                </select>
                <label style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={hideCompletedItems}
                    onChange={(e) => setHideCompletedItems(e.target.checked)}
                  />
                  Hide Completed
                </label>
                <input
                  className="input-field"
                  type="text"
                  placeholder="Search FiR item or quest..."
                  value={itemSearch}
                  onChange={(e) => setItemSearch(e.target.value)}
                  style={{ flex: "1 1 180px", minWidth: 150 }}
                />
                <a
                  className="btn btn-gold btn-sm"
                  href="https://tarkov-market.com/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Flea Market ↗
                </a>
              </div>

              <div className="items-grid">
                {filteredItems.map((item) => {
                  const owned = profile.itemCounts[item.id] ?? 0;
                  const complete = owned >= item.totalNeeded;
                  return (
                    <div
                      key={item.id}
                      className={`row-card ${complete ? "completed" : ""}`}
                      style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                          <strong>{item.name}</strong>
                          <span className={`badge ${item.mustBeFir ? "badge-red" : "badge-blue"}`}>
                            {item.mustBeFir ? "FiR Required" : "Non-FiR OK"}
                          </span>
                        </div>
                        <div style={{ fontSize: 11.5, color: "var(--gold)", marginTop: 2 }}>
                          {item.usedFor.join("  •  ")}
                        </div>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                        <button className="icon-btn" onClick={() => adjustItemCount(item.id, -1)}>-</button>
                        <span
                          style={{
                            minWidth: 52,
                            textAlign: "center",
                            fontWeight: 700,
                            color: complete ? "var(--green)" : "var(--text)"
                          }}
                        >
                          {owned}/{item.totalNeeded}
                        </span>
                        <button className="icon-btn" onClick={() => adjustItemCount(item.id, 1)}>+</button>
                        <a className="btn btn-sm" href={item.wikiUrl} target="_blank" rel="noreferrer">
                          Wiki
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {activeNav === "changelog" && <ChangelogView />}
        </main>
      </div>

      {/* MOBILE BOTTOM NAVIGATION */}
      <nav className="mobile-nav">
        <button className={`mobile-nav-btn ${activeNav === "paths" ? "active" : ""}`} onClick={() => setActiveNav("paths")}>
          <span>Paths</span>
          <span style={{ fontSize: 10, opacity: 0.75 }}>{doneStoryStages}/{totalStoryStages}</span>
        </button>
        <button className={`mobile-nav-btn ${activeNav === "maps" ? "active" : ""}`} onClick={() => setActiveNav("maps")}>
          <span>By Map</span>
          <span style={{ fontSize: 10, opacity: 0.75 }}>{readyQuestsCount} Ready</span>
        </button>
        <button className={`mobile-nav-btn ${activeNav === "unlocks" ? "active" : ""}`} onClick={() => setActiveNav("unlocks")}>
          <span>Unlocks</span>
          <span style={{ fontSize: 10, opacity: 0.75 }}>{doneUnlocksCount}/{UNLOCK_ITEMS.length}</span>
        </button>
        <button className={`mobile-nav-btn ${activeNav === "quests" ? "active" : ""}`} onClick={() => setActiveNav("quests")}>
          <span>Quests</span>
          <span style={{ fontSize: 10, opacity: 0.75 }}>{doneQuestsCount}/{activeQuests.length}</span>
        </button>
        <button className={`mobile-nav-btn ${activeNav === "items" ? "active" : ""}`} onClick={() => setActiveNav("items")}>
          <span>Items</span>
          <span style={{ fontSize: 10, opacity: 0.75 }}>{doneItemsCount}/{QUEST_ITEM_NEEDS.length}</span>
        </button>
      </nav>

      {/* MOBILE / OVERLAY QUEST DETAIL SHEET (when clicking a quest on Paths, By Map, or Mobile) */}
      {mobileDetailOpen && selectedQuest && (activeNav !== "quests" || window.innerWidth <= 960) && (
        <div
          className="mobile-sheet-backdrop"
          style={{ display: "flex" }}
          onClick={() => setMobileDetailOpen(false)}
        >
          <div
            className="mobile-sheet"
            style={{ maxWidth: 640, margin: "0 auto" }}
            onClick={(e) => e.stopPropagation()}
          >
            <QuestDetailSheet
              quest={selectedQuest}
              playerLevel={profile.playerLevel}
              isCompleted={isQuestCompleted(selectedQuest)}
              isAvailable={isQuestAvailable(selectedQuest)}
              onToggleComplete={toggleQuest}
              onJumpAhead={completeAllPrereqs}
              onCloseMobile={() => setMobileDetailOpen(false)}
            />
          </div>
        </div>
      )}

      {/* RESET WIPE MODAL (choose ONE mode to reset) */}
      {resetModalOpen && (
        <div className="mobile-sheet-backdrop" onClick={() => setResetModalOpen(false)}>
          <div className="mobile-sheet" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <strong style={{ fontSize: 16, color: "var(--gold)" }}>Reset Wipe — Choose One Mode</strong>
              <button className="btn btn-sm" onClick={() => setResetModalOpen(false)}>
                Close
              </button>
            </div>
            <div style={{ fontSize: 12, color: "var(--text-dim)", marginBottom: 14 }}>
              Each mode has its own separate progression. Pick the single mode you want to reset for a new wipe:
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {(
                [
                  { mode: "pvp", label: "PvP" },
                  { mode: "pve", label: "PvE" },
                  { mode: "seasonal", label: "Seasonal" }
                ] as const
              ).map(({ mode, label }) => {
                const p = save.profiles[mode];
                return (
                  <div
                    key={mode}
                    className="row-card"
                    style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13.5 }}>
                        {label} {activeMode === mode && <span className="badge badge-gold">ACTIVE</span>}
                      </div>
                      <div style={{ fontSize: 11.5, color: "var(--text-dim)", marginTop: 2 }}>
                        Lv.{p.playerLevel} • {p.faction} • {p.completedQuests.length} quests •{" "}
                        {p.completedStoryStages.length} story stages
                      </div>
                    </div>
                    <button
                      className="btn btn-sm"
                      style={{
                        background: "var(--red-soft)",
                        borderColor: "rgba(224, 108, 117, 0.45)",
                        color: "var(--red)"
                      }}
                      onClick={() => handleResetMode(mode)}
                    >
                      Reset {label}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
