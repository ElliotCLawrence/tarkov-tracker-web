import { useMemo, useState } from "react";
import { STORY_CHAPTERS, UNLOCK_ITEMS } from "../data/wikiSeedData";
import { buildHighXpPath, buildUnlockQuestChain } from "../services/questGraph";
import { TraderQuest } from "../types/tarkov";

type PathKey = "maps_story" | "xp_rush" | "unlocks" | "kappa";

interface Props {
  quests: TraderQuest[];
  playerLevel: number;
  completedStageSet: Set<string>;
  completedQuestSet: Set<string>;
  completedQuestNameSet: Set<string>;
  acquiredUnlockSet: Set<string>;
  pinnedUnlockSet: Set<string>;
  pinnedVendorQuestSet: Set<string>;
  isQuestCompleted: (q: TraderQuest) => boolean;
  isQuestAvailable: (q: TraderQuest) => boolean;
  onToggleStage: (stageId: string) => void;
  onToggleQuest: (q: TraderQuest) => void;
  onToggleUnlockOwned: (id: string) => void;
  onToggleUnlockPinned: (id: string) => void;
  onToggleVendorQuestPinned: (questId: string) => void;
  onSelectQuest: (q: TraderQuest) => void;
}

export function GuidedPathsView({
  quests,
  playerLevel,
  completedStageSet,
  completedQuestSet,
  completedQuestNameSet,
  acquiredUnlockSet,
  pinnedUnlockSet,
  pinnedVendorQuestSet,
  isQuestCompleted,
  isQuestAvailable,
  onToggleStage,
  onToggleQuest,
  onToggleUnlockOwned,
  onToggleUnlockPinned,
  onToggleVendorQuestPinned,
  onSelectQuest
}: Props) {
  const [activePath, setActivePath] = useState<PathKey>("maps_story");
  const [storyFilter, setStoryFilter] = useState<"All" | "Main Story" | "Side Story">("All");
  const [selectedChapterId, setSelectedChapterId] = useState<string>(STORY_CHAPTERS[0].id);
  const [unlockSubTab, setUnlockSubTab] = useState<"cases" | "vendor">("cases");
  const [vendorSearch, setVendorSearch] = useState("");
  const [kappaFilter, setKappaFilter] = useState<"Ready Now" | "Remaining" | "All">("Remaining");

  // Stats for top 4 Path Cards
  const totalStoryStages = STORY_CHAPTERS.reduce((s, c) => s + c.stages.length, 0);
  const doneStoryStages = STORY_CHAPTERS.reduce(
    (s, c) => s + c.stages.filter((st) => completedStageSet.has(st.id)).length,
    0
  );

  const highXpRoute = useMemo(
    () => buildHighXpPath(quests, completedQuestSet, playerLevel),
    [quests, completedQuestSet, playerLevel]
  );
  const highXpTotal = useMemo(
    () => highXpRoute.reduce((sum, q) => sum + q.experience, 0),
    [highXpRoute]
  );

  const vendorUnlockQuests = useMemo(
    () => quests.filter((q) => q.vendorUnlocks.length > 0),
    [quests]
  );

  const kappaQuests = useMemo(
    () =>
      quests
        .filter((q) => q.isKappaRequired)
        .sort((a, b) => a.chainDepth - b.chainDepth || a.minLevel - b.minLevel || a.orderHint - b.orderHint),
    [quests]
  );
  const kappaDoneCount = kappaQuests.filter(isQuestCompleted).length;
  const kappaReadyCount = kappaQuests.filter(isQuestAvailable).length;

  const unlockChain = useMemo(
    () => buildUnlockQuestChain(UNLOCK_ITEMS, pinnedUnlockSet, pinnedVendorQuestSet, quests),
    [pinnedUnlockSet, pinnedVendorQuestSet, quests]
  );

  const filteredChapters = useMemo(
    () =>
      STORY_CHAPTERS.filter((c) => {
        if (storyFilter === "Main Story") return c.isMainStory;
        if (storyFilter === "Side Story") return !c.isMainStory;
        return true;
      }),
    [storyFilter]
  );
  const selectedChapter =
    filteredChapters.find((c) => c.id === selectedChapterId) ?? filteredChapters[0];

  const filteredVendorQuests = useMemo(() => {
    const s = vendorSearch.trim().toLowerCase();
    return vendorUnlockQuests.filter((q) => {
      if (!s) return true;
      return (
        q.name.toLowerCase().includes(s) ||
        q.trader.toLowerCase().includes(s) ||
        q.vendorUnlocks.some((v) => v.itemName.toLowerCase().includes(s))
      );
    });
  }, [vendorUnlockQuests, vendorSearch]);

  const filteredKappa = useMemo(
    () =>
      kappaQuests.filter((q) => {
        if (kappaFilter === "Ready Now") return isQuestAvailable(q);
        if (kappaFilter === "Remaining") return !isQuestCompleted(q);
        return true;
      }),
    [kappaQuests, kappaFilter, isQuestAvailable, isQuestCompleted]
  );

  const isUnlockPrereqMet = (u: (typeof UNLOCK_ITEMS)[number]) => {
    if (!u.requiredQuestId && !u.requiredQuestName) return true;
    if (u.requiredQuestId && completedQuestSet.has(u.requiredQuestId)) return true;
    if (u.requiredQuestName) {
      const clean = u.requiredQuestName.split(" (")[0].trim().toLowerCase();
      return completedQuestNameSet.has(clean);
    }
    return false;
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, flex: 1, minHeight: 0 }}>
      {/* 4 Core Guided Path Cards */}
      <div className="path-grid">
        <button
          className={`path-card ${activePath === "maps_story" ? "active" : ""}`}
          onClick={() => setActivePath("maps_story")}
        >
          <div className="path-card-title">
            <span>1. Unlock Maps & Story</span>
            <span className="badge badge-gold">
              {doneStoryStages}/{totalStoryStages}
            </span>
          </div>
          <div className="path-card-desc">Tour → Falling Skies → The Ticket + Side Chapters</div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${Math.round((doneStoryStages / Math.max(1, totalStoryStages)) * 100)}%` }}
            />
          </div>
        </button>

        <button
          className={`path-card ${activePath === "xp_rush" ? "active" : ""}`}
          onClick={() => setActivePath("xp_rush")}
        >
          <div className="path-card-title">
            <span>2. High-XP Rush</span>
            <span className="badge badge-green">+{(highXpTotal / 1000).toFixed(0)}k XP</span>
          </div>
          <div className="path-card-desc">
            Best ordered XP route for Lv.{playerLevel} ({highXpRoute.length} tasks)
          </div>
          <div className="progress-track">
            <div className="progress-fill progress-fill-green" style={{ width: "100%" }} />
          </div>
        </button>

        <button
          className={`path-card ${activePath === "unlocks" ? "active" : ""}`}
          onClick={() => setActivePath("unlocks")}
        >
          <div className="path-card-title">
            <span>3. Vendor & Case Unlocks</span>
            <span className="badge badge-blue">{unlockChain.length} in chain</span>
          </div>
          <div className="path-card-desc">Pin cases, ammo & gear to build exact quest order</div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${Math.round((acquiredUnlockSet.size / Math.max(1, UNLOCK_ITEMS.length)) * 100)}%` }}
            />
          </div>
        </button>

        <button
          className={`path-card ${activePath === "kappa" ? "active" : ""}`}
          onClick={() => setActivePath("kappa")}
        >
          <div className="path-card-title">
            <span>4. Kappa Path</span>
            <span className="badge badge-purple">
              {kappaDoneCount}/{kappaQuests.length}
            </span>
          </div>
          <div className="path-card-desc">{kappaReadyCount} Kappa tasks Ready Now</div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${Math.round((kappaDoneCount / Math.max(1, kappaQuests.length)) * 100)}%`,
                background: "var(--purple)"
              }}
            />
          </div>
        </button>
      </div>

      {/* PATH 1: UNLOCK MAPS & STORY */}
      {activePath === "maps_story" && (
        <div className="split-view split-left-narrow">
          <section className="panel">
            <div className="panel-header">
              <span className="panel-title">Story Chapters</span>
              <select
                value={storyFilter}
                onChange={(e) => setStoryFilter(e.target.value as typeof storyFilter)}
              >
                <option value="All">All (10)</option>
                <option value="Main Story">Main Story (3)</option>
                <option value="Side Story">Side Story (7)</option>
              </select>
            </div>
            <div className="scroll-stack">
              {filteredChapters.map((c) => {
                const done = c.stages.filter((st) => completedStageSet.has(st.id)).length;
                return (
                  <div
                    key={c.id}
                    className={`row-card clickable ${selectedChapter?.id === c.id ? "selected" : ""}`}
                    onClick={() => setSelectedChapterId(c.id)}
                    style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 10, fontWeight: 700, color: c.isMainStory ? "var(--gold)" : "var(--blue)" }}>
                        {c.isMainStory ? "MAIN STORY" : "SIDE STORY"}
                      </div>
                      <div style={{ fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {c.title}
                      </div>
                    </div>
                    <span className="badge badge-green">
                      {done}/{c.stages.length}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="panel">
            {selectedChapter && (
              <>
                <div className="panel-header" style={{ flexWrap: "wrap" }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span className="badge badge-gold">
                        {selectedChapter.isMainStory ? "MAIN STORY" : "SIDE STORY"}
                      </span>
                      <strong style={{ fontSize: 16 }}>{selectedChapter.title}</strong>
                    </div>
                    <div style={{ fontSize: 12, color: "var(--text-dim)", marginTop: 3 }}>
                      {selectedChapter.summary}
                    </div>
                  </div>
                  <a className="btn btn-gold btn-sm" href={selectedChapter.wikiUrl} target="_blank" rel="noreferrer">
                    Wiki ↗
                  </a>
                </div>

                {selectedChapter.keyDecisionNote && (
                  <div className="callout callout-danger" style={{ marginBottom: 8 }}>
                    {selectedChapter.keyDecisionNote}
                  </div>
                )}

                {selectedChapter.requiredItems.length > 0 && (
                  <div className="callout callout-blue" style={{ marginBottom: 8 }}>
                    <strong>Key Items / Hideout:</strong> {selectedChapter.requiredItems.join("  •  ")}
                  </div>
                )}

                <div className="scroll-stack">
                  {selectedChapter.stages.map((st) => {
                    const checked = completedStageSet.has(st.id);
                    return (
                      <label
                        key={st.id}
                        className={`row-card clickable ${checked ? "completed" : ""}`}
                        style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}
                      >
                        <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => onToggleStage(st.id)}
                            style={{ marginTop: 2 }}
                          />
                          <div>
                            <div style={{ fontWeight: 600 }}>{st.title}</div>
                            <div style={{ fontSize: 12, color: "var(--text-dim)" }}>{st.description}</div>
                          </div>
                        </div>
                        <span className="badge badge-gold">{st.map}</span>
                      </label>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        </div>
      )}

      {/* PATH 2: HIGH-XP RUSH */}
      {activePath === "xp_rush" && (
        <section className="panel" style={{ flex: 1 }}>
          <div className="panel-header" style={{ flexWrap: "wrap" }}>
            <div>
              <span className="panel-title">Ordered High-XP Rush Route (Near PMC Lv.{playerLevel})</span>
              <div style={{ fontSize: 12, color: "var(--text-dim)", marginTop: 2 }}>
                Ordered by prerequisite depth so every prerequisite appears before its high-XP payoff. Click any task for full details.
              </div>
            </div>
            <span className="badge badge-green" style={{ fontSize: 12, padding: "4px 10px" }}>
              Total Route XP: +{highXpTotal.toLocaleString()} XP
            </span>
          </div>

          <div className="scroll-stack">
            {highXpRoute.map((q, idx) => {
              const ready = isQuestAvailable(q);
              const levelShort = playerLevel < q.minLevel;
              return (
                <div
                  key={q.id}
                  className="row-card clickable"
                  onClick={() => onSelectQuest(q)}
                  style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                    <span className="step-circle">{idx + 1}</span>
                    <input
                      type="checkbox"
                      checked={isQuestCompleted(q)}
                      onChange={(e) => {
                        e.stopPropagation();
                        onToggleQuest(q);
                      }}
                      onClick={(e) => e.stopPropagation()}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                        <strong style={{ fontSize: 13 }}>{q.name}</strong>
                        <span className="badge badge-green">+{q.experience.toLocaleString()} XP</span>
                        <span className={`badge ${levelShort ? "badge-amber" : "badge-blue"}`}>Lv.{q.minLevel}</span>
                        <span className="badge badge-muted">{q.map}</span>
                      </div>
                      <div style={{ fontSize: 11.5, color: "var(--text-dim)", marginTop: 2 }}>
                        {q.trader}
                        {q.prerequisiteNames ? ` • Needs: ${q.prerequisiteNames}` : " • No quest prereq"}
                      </div>
                    </div>
                  </div>
                  <span className={`badge ${ready ? "badge-gold" : "badge-muted"}`}>
                    {ready ? "READY NOW" : "LOCKED"}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* PATH 3: VENDOR & CASE UNLOCKS */}
      {activePath === "unlocks" && (
        <div className="split-view split-wide-left">
          <section className="panel">
            <div className="panel-header" style={{ flexWrap: "wrap" }}>
              <div className="segmented">
                <button
                  className={`seg-btn ${unlockSubTab === "cases" ? "active" : ""}`}
                  onClick={() => setUnlockSubTab("cases")}
                >
                  Cases & Containers ({UNLOCK_ITEMS.length})
                </button>
                <button
                  className={`seg-btn ${unlockSubTab === "vendor" ? "active" : ""}`}
                  onClick={() => setUnlockSubTab("vendor")}
                >
                  Vendor Gear & Ammo ({vendorUnlockQuests.length})
                </button>
              </div>
              {unlockSubTab === "vendor" && (
                <input
                  className="input-field"
                  type="text"
                  placeholder="Search M855A1, BP, M80, mag..."
                  value={vendorSearch}
                  onChange={(e) => setVendorSearch(e.target.value)}
                  style={{ width: 210 }}
                />
              )}
            </div>

            {unlockSubTab === "cases" ? (
              <div className="scroll-stack">
                {UNLOCK_ITEMS.map((u) => {
                  const met = isUnlockPrereqMet(u);
                  return (
                    <div
                      key={u.id}
                      className="row-card"
                      style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}
                    >
                      <div style={{ display: "flex", flexDirection: "column", gap: 5, flexShrink: 0 }}>
                        <label style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, cursor: "pointer" }}>
                          <input
                            type="checkbox"
                            checked={acquiredUnlockSet.has(u.id)}
                            onChange={() => onToggleUnlockOwned(u.id)}
                          />
                          Owned
                        </label>
                        {u.requiredQuestName && (
                          <label style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, color: "var(--gold)", cursor: "pointer" }}>
                            <input
                              type="checkbox"
                              checked={pinnedUnlockSet.has(u.id)}
                              onChange={() => onToggleUnlockPinned(u.id)}
                            />
                            Track Chain
                          </label>
                        )}
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                          <strong>{u.name}</strong>
                          <span className="badge badge-gold">{u.trader}</span>
                          <span className="badge badge-blue">{u.loyaltyLevel}</span>
                        </div>
                        <div style={{ fontSize: 11.5, color: "var(--amber)", marginTop: 2 }}>{u.barterOrCost}</div>
                        <div style={{ fontSize: 11, fontWeight: 600, marginTop: 2, color: met ? "var(--green)" : "var(--text-dim)" }}>
                          {!u.requiredQuestName
                            ? "No quest prerequisite (Trader LL / Craft)"
                            : met
                              ? `Quest Complete: ${u.requiredQuestName} ✓`
                              : `Requires Quest: ${u.requiredQuestName}`}
                        </div>
                      </div>

                      <a className="btn btn-sm" href={u.wikiUrl} target="_blank" rel="noreferrer">
                        Wiki ↗
                      </a>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="scroll-stack">
                {filteredVendorQuests.map((q) => {
                  const done = isQuestCompleted(q);
                  const pinned = pinnedVendorQuestSet.has(q.id);
                  return (
                    <div
                      key={q.id}
                      className={`row-card clickable ${done ? "completed" : ""}`}
                      onClick={() => onSelectQuest(q)}
                      style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}
                    >
                      <label
                        style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, color: "var(--gold)", flexShrink: 0, cursor: "pointer" }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={pinned}
                          onChange={() => onToggleVendorQuestPinned(q.id)}
                        />
                        Track
                      </label>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                          <strong>{q.vendorUnlocks.map((v) => v.itemName).join(", ")}</strong>
                        </div>
                        <div style={{ fontSize: 11.5, color: "var(--text-dim)", marginTop: 2 }}>
                          Quest: <span style={{ color: "var(--text)" }}>{q.name}</span> • {q.trader} • Lv.{q.minLevel} • {q.map}
                        </div>
                      </div>

                      <span className={`badge ${done ? "badge-green" : "badge-muted"}`}>
                        {done ? "UNLOCKED" : `Lv.${q.minLevel}`}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="panel panel-accent">
            <div className="panel-header">
              <span className="panel-title">Your Ordered Unlock Chain</span>
              <span className="badge badge-gold">{unlockChain.length} Steps</span>
            </div>
            {unlockChain.length === 0 ? (
              <div style={{ color: "var(--text-dim)", fontSize: 12.5 }}>
                Check <strong>Track Chain</strong> on any Case (like Ammo Case, Weapon Case, THICC Items Case) or <strong>Track</strong> on any Vendor Gear/Ammo unlock on the left to generate your exact step-by-step quest order.
              </div>
            ) : (
              <div className="scroll-stack">
                {unlockChain.map((step) => {
                  const done = isQuestCompleted(step.quest);
                  const ready = isQuestAvailable(step.quest);
                  return (
                    <div
                      key={step.quest.id}
                      className={`row-card clickable ${done ? "completed" : ""}`}
                      onClick={() => onSelectQuest(step.quest)}
                      style={{ display: "flex", alignItems: "flex-start", gap: 9 }}
                    >
                      <span className="step-circle">{step.stepNumber}</span>
                      <input
                        type="checkbox"
                        checked={done}
                        onChange={(e) => {
                          e.stopPropagation();
                          onToggleQuest(step.quest);
                        }}
                        onClick={(e) => e.stopPropagation()}
                        style={{ marginTop: 3 }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                          <strong style={{ fontSize: 12.5 }}>{step.quest.name}</strong>
                          <span className={`badge ${done ? "badge-green" : ready ? "badge-gold" : "badge-muted"}`}>
                            {done ? "DONE" : ready ? "READY" : "LOCKED"}
                          </span>
                          <span className="badge badge-blue">Lv.{step.quest.minLevel}</span>
                        </div>
                        <div style={{ fontSize: 11, color: "var(--text-dim)", marginTop: 2 }}>
                          {step.quest.trader} • {step.quest.map}
                        </div>
                        <div style={{ fontSize: 11, color: "var(--gold)", marginTop: 2 }}>
                          For: {step.forUnlocksText}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* PATH 4: KAPPA PATH */}
      {activePath === "kappa" && (
        <section className="panel" style={{ flex: 1 }}>
          <div className="panel-header" style={{ flexWrap: "wrap" }}>
            <div>
              <span className="panel-title">Ordered Kappa Progression Path</span>
              <div style={{ fontSize: 12, color: "var(--text-dim)", marginTop: 2 }}>
                {kappaDoneCount} of {kappaQuests.length} Kappa-required tasks completed ({kappaReadyCount} ready now)
              </div>
            </div>
            <div className="segmented">
              {(["Ready Now", "Remaining", "All"] as const).map((f) => (
                <button
                  key={f}
                  className={`seg-btn ${kappaFilter === f ? "active" : ""}`}
                  onClick={() => setKappaFilter(f)}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="scroll-stack">
            {filteredKappa.map((q, idx) => {
              const done = isQuestCompleted(q);
              const ready = isQuestAvailable(q);
              const levelShort = !done && playerLevel < q.minLevel;
              return (
                <div
                  key={q.id}
                  className={`row-card clickable ${done ? "completed" : ""}`}
                  onClick={() => onSelectQuest(q)}
                  style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                    <span className="step-circle">{idx + 1}</span>
                    <input
                      type="checkbox"
                      checked={done}
                      onChange={(e) => {
                        e.stopPropagation();
                        onToggleQuest(q);
                      }}
                      onClick={(e) => e.stopPropagation()}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                        <strong>{q.name}</strong>
                        <span className={`badge ${levelShort ? "badge-amber" : "badge-blue"}`}>Lv.{q.minLevel}</span>
                        {q.experience > 0 && (
                          <span className="badge badge-green">+{q.experience.toLocaleString()} XP</span>
                        )}
                        <span className="badge badge-muted">{q.map}</span>
                      </div>
                      <div style={{ fontSize: 11.5, color: "var(--text-dim)", marginTop: 2 }}>
                        {q.trader} • Chain Depth {q.chainDepth}
                        {q.impactCount > 0 ? ` • Unlocks +${q.impactCount} downstream` : ""}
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
      )}
    </div>
  );
}
