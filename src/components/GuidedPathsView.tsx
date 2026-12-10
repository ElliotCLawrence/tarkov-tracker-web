import { useMemo, useState } from "react";
import { STORY_CHAPTERS } from "../data/wikiSeedData";
import { buildHighXpPath } from "../services/questGraph";
import { TraderQuest } from "../types/tarkov";

type PathKey = "maps_story" | "xp_rush" | "kappa";

interface Props {
  quests: TraderQuest[];
  playerLevel: number;
  completedStageSet: Set<string>;
  completedQuestSet: Set<string>;
  isQuestCompleted: (q: TraderQuest) => boolean;
  isQuestAvailable: (q: TraderQuest) => boolean;
  onToggleStage: (stageId: string) => void;
  onToggleQuest: (q: TraderQuest) => void;
  onSelectQuest: (q: TraderQuest) => void;
}

export function GuidedPathsView({
  quests,
  playerLevel,
  completedStageSet,
  completedQuestSet,
  isQuestCompleted,
  isQuestAvailable,
  onToggleStage,
  onToggleQuest,
  onSelectQuest
}: Props) {
  const [activePath, setActivePath] = useState<PathKey>("maps_story");
  const [storyFilter, setStoryFilter] = useState<"All" | "Main Story" | "Side Story">("All");
  const [selectedChapterId, setSelectedChapterId] = useState<string>(STORY_CHAPTERS[0].id);
  const [kappaFilter, setKappaFilter] = useState<"Ready Now" | "Remaining" | "All">("Remaining");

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

  const kappaQuests = useMemo(
    () =>
      quests
        .filter((q) => q.isKappaRequired)
        .sort((a, b) => a.chainDepth - b.chainDepth || a.minLevel - b.minLevel || a.orderHint - b.orderHint),
    [quests]
  );
  const kappaDoneCount = kappaQuests.filter(isQuestCompleted).length;
  const kappaReadyCount = kappaQuests.filter(isQuestAvailable).length;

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

  const filteredKappa = useMemo(
    () =>
      kappaQuests.filter((q) => {
        if (kappaFilter === "Ready Now") return isQuestAvailable(q);
        if (kappaFilter === "Remaining") return !isQuestCompleted(q);
        return true;
      }),
    [kappaQuests, kappaFilter, isQuestAvailable, isQuestCompleted]
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, flex: 1, minHeight: 0 }}>
      {/* 3 Core Guided Path Cards */}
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
          className={`path-card ${activePath === "kappa" ? "active" : ""}`}
          onClick={() => setActivePath("kappa")}
        >
          <div className="path-card-title">
            <span>3. Kappa Path</span>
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

      {/* PATH 3: KAPPA PATH */}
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
