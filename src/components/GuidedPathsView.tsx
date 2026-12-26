import { useMemo, useState } from "react";
import { BATTLE_PASS_DOCS, SEASON_2_GLOBAL_MODIFIERS, SEASON_2_INFO } from "../data/season2Data";
import { STORY_CHAPTERS } from "../data/wikiSeedData";
import { buildHighXpPath } from "../services/questGraph";
import { GameMode, TraderQuest } from "../types/tarkov";

type PathKey = "season2" | "maps_story" | "xp_rush" | "kappa";

interface Props {
  activeMode: GameMode;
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
  activeMode,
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

  const guidingHandQuests = useMemo(
    () =>
      quests
        .filter((q) => q.id.startsWith("guiding_hand_"))
        .sort((a, b) => a.chainDepth - b.chainDepth || a.orderHint - b.orderHint),
    [quests]
  );
  const seasonalTasks = useMemo(
    () => quests.filter((q) => q.gameMode === "seasonal" || q.id.startsWith("s2_")),
    [quests]
  );
  const s2AllQuests = useMemo(
    () => [...guidingHandQuests, ...seasonalTasks],
    [guidingHandQuests, seasonalTasks]
  );
  const s2DoneCount = s2AllQuests.filter(isQuestCompleted).length;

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
      {/* 4 Core Guided Path Cards */}
      <div className="path-grid">
        <button
          className={`path-card ${activePath === "season2" ? "active" : ""}`}
          onClick={() => setActivePath("season2")}
        >
          <div className="path-card-title">
            <span>Season 2 &amp; 1.4.0</span>
            <span className="badge badge-green">
              {s2DoneCount}/{s2AllQuests.length} NEW
            </span>
          </div>
          <div className="path-card-desc">UNTAR Control, End of the Line &amp; Battle Pass</div>
          <div className="progress-track">
            <div
              className="progress-fill progress-fill-green"
              style={{ width: `${Math.round((s2DoneCount / Math.max(1, s2AllQuests.length)) * 100)}%` }}
            />
          </div>
        </button>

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

      {/* PATH 0: SEASON 2: UNTAR CONTROL & PATCH 1.4.0.0 */}
      {activePath === "season2" && (
        <div className="split-view">
          <section className="panel">
            <div className="panel-header" style={{ flexWrap: "wrap" }}>
              <div>
                <span className="panel-title">The Guiding Hand → End of the Line (All Modes)</span>
                <div style={{ fontSize: 11.5, color: "var(--text-dim)", marginTop: 2 }}>
                  Requires Jaeger LL2 + port garrison intercom during <em>Tour</em> (Shoreline). Unlocks Boss <strong>Povodyr</strong>.
                </div>
              </div>
              <a
                className="btn btn-gold btn-sm"
                href="https://escapefromtarkov.fandom.com/wiki/End_of_the_Line"
                target="_blank"
                rel="noreferrer"
              >
                Wiki ↗
              </a>
            </div>
            <div className="scroll-stack">
              {guidingHandQuests.map((q, idx) => {
                const done = isQuestCompleted(q);
                const ready = isQuestAvailable(q);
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
                          <span className="badge badge-blue">Lv.{q.minLevel}</span>
                          {q.experience > 0 && (
                            <span className="badge badge-green">+{q.experience.toLocaleString()} XP</span>
                          )}
                          <span className="badge badge-muted">{q.map}</span>
                        </div>
                        <div style={{ fontSize: 11.5, color: "var(--text-dim)", marginTop: 2 }}>
                          {q.objectives[0]}
                        </div>
                      </div>
                    </div>
                    <span className={`badge ${done ? "badge-green" : ready ? "badge-gold" : "badge-muted"}`}>
                      {done ? "DONE" : ready ? "READY" : "LOCKED"}
                    </span>
                  </div>
                );
              })}

              <div style={{ marginTop: 8, paddingTop: 10, borderTop: "1px solid var(--border)" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                  <strong style={{ fontSize: 13, color: "var(--gold)" }}>
                    Season 2: UNTAR Control Tasks (Seasonal PvP Only)
                  </strong>
                  <span className="badge badge-gold">{activeMode === "seasonal" ? "ACTIVE MODE" : "SWITCH TO SEASONAL"}</span>
                </div>
                {activeMode !== "seasonal" ? (
                  <div className="callout callout-blue" style={{ fontSize: 12 }}>
                    Switch to <strong>Seasonal</strong> mode in the top header to track Peacekeeper&apos;s UNTAR Control tasks
                    (<em>Peace Begins with Me</em>, <em>Lay the Cable</em>, and the <em>Peace Market</em> global fuel task).
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {seasonalTasks.map((q) => {
                      const done = isQuestCompleted(q);
                      const ready = isQuestAvailable(q);
                      return (
                        <div
                          key={q.id}
                          className={`row-card clickable ${done ? "completed" : ""}`}
                          onClick={() => onSelectQuest(q)}
                          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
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
                                {q.experience > 0 && (
                                  <span className="badge badge-green">+{q.experience.toLocaleString()} XP</span>
                                )}
                                <span className="badge badge-gold">{q.trader}</span>
                              </div>
                              <div style={{ fontSize: 11.5, color: "var(--text-dim)", marginTop: 2 }}>
                                {q.objectives[0]}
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
                )}
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="panel-header" style={{ flexWrap: "wrap" }}>
              <div>
                <span className="panel-title">{SEASON_2_INFO.title} — Patch {SEASON_2_INFO.patch}</span>
                <div style={{ fontSize: 11.5, color: "var(--text-dim)", marginTop: 2 }}>{SEASON_2_INFO.dates}</div>
              </div>
              <a
                className="btn btn-sm"
                href="https://escapefromtarkov.fandom.com/wiki/Season_2:_UNTAR_Control"
                target="_blank"
                rel="noreferrer"
              >
                Season Wiki ↗
              </a>
            </div>
            <div className="scroll-stack">
              <div className="callout callout-danger" style={{ fontSize: 12 }}>
                <strong>UNTAR Radio Rule:</strong> {SEASON_2_INFO.radioRule}
              </div>
              <div className="callout callout-gold" style={{ fontSize: 12 }}>
                <strong>All Modes Currency Change:</strong> {SEASON_2_INFO.peacekeeperRule}
              </div>

              <div style={{ fontWeight: 700, fontSize: 12.5, color: "var(--text)", marginTop: 4 }}>
                6 Global Seasonal Modifiers
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 8 }}>
                {SEASON_2_GLOBAL_MODIFIERS.map((m) => (
                  <div key={m.name} className="row-card" style={{ padding: "8px 10px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                      <span
                        className={`badge ${
                          m.tone === "green"
                            ? "badge-green"
                            : m.tone === "red"
                            ? "badge-red"
                            : m.tone === "blue"
                            ? "badge-blue"
                            : "badge-gold"
                        }`}
                      >
                        {m.name}
                      </span>
                    </div>
                    <div style={{ fontSize: 11.5, color: "var(--text-dim)", lineHeight: 1.4 }}>{m.effect}</div>
                  </div>
                ))}
              </div>

              <div style={{ fontWeight: 700, fontSize: 12.5, color: "var(--text)", marginTop: 8 }}>
                Battle Pass Documentation Spawn Maps
              </div>
              <div style={{ fontSize: 11.5, color: "var(--text-dim)" }}>{SEASON_2_INFO.dailyLimits}</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {BATTLE_PASS_DOCS.map((d) => (
                  <div
                    key={d.docName}
                    className="row-card"
                    style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, padding: "6px 10px", fontSize: 11.5 }}
                  >
                    <strong>{d.docName}</strong>
                    <span style={{ color: "var(--gold)", textAlign: "right" }}>{d.maps}</span>
                  </div>
                ))}
              </div>

              <div style={{ fontWeight: 700, fontSize: 12.5, color: "var(--text)", marginTop: 8 }}>
                Key Patch 1.4.0.0 Highlights
              </div>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: "var(--text-muted)", lineHeight: 1.45 }}>
                {SEASON_2_INFO.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      )}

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
