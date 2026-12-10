import { useMemo, useState } from "react";
import { MAP_SEED_DATA } from "../data/mapSeedData";
import { TraderQuest } from "../types/tarkov";

interface Props {
  quests: TraderQuest[];
  playerLevel: number;
  faction: "USEC" | "BEAR";
  isQuestCompleted: (q: TraderQuest) => boolean;
  isQuestAvailable: (q: TraderQuest) => boolean;
  onToggleQuest: (q: TraderQuest) => void;
  onSelectQuest: (q: TraderQuest) => void;
  selectedQuestId: string;
}

const ANY_MAP_ID = "any_map";

export function ByMapView({
  quests,
  playerLevel,
  faction,
  isQuestCompleted,
  isQuestAvailable,
  onToggleQuest,
  onSelectQuest,
  selectedQuestId
}: Props) {
  const [selectedMapId, setSelectedMapId] = useState<string>(MAP_SEED_DATA[0].id);
  const [statusFilter, setStatusFilter] = useState<"Ready Now" | "All" | "Locked" | "Completed">("Ready Now");

  const questsForMap = (mapName: string) => {
    if (mapName === "Any") {
      return quests.filter((q) => q.maps.includes("Any"));
    }
    const lower = mapName.toLowerCase();
    return quests.filter((q) =>
      q.maps.some((m) => m.toLowerCase() === lower || m.toLowerCase().includes(lower))
    );
  };

  const mapStats = useMemo(() => {
    const stats = MAP_SEED_DATA.map((m) => {
      const list = questsForMap(m.name);
      const ready = list.filter(isQuestAvailable);
      const remaining = list.filter((q) => !isQuestCompleted(q));
      const readyXp = ready.reduce((sum, q) => sum + q.experience, 0);
      return { map: m, total: list.length, readyCount: ready.length, remainingCount: remaining.length, readyXp };
    });

    const anyList = questsForMap("Any");
    const anyReady = anyList.filter(isQuestAvailable);
    const anyRemaining = anyList.filter((q) => !isQuestCompleted(q));
    return {
      maps: stats,
      anyStat: {
        total: anyList.length,
        readyCount: anyReady.length,
        remainingCount: anyRemaining.length,
        readyXp: anyReady.reduce((sum, q) => sum + q.experience, 0)
      }
    };
  }, [quests, isQuestCompleted, isQuestAvailable]);

  const activeMapObj = MAP_SEED_DATA.find((m) => m.id === selectedMapId) ?? null;
  const activeMapName = selectedMapId === ANY_MAP_ID ? "Any" : activeMapObj?.name ?? "Ground Zero";

  const visibleQuests = useMemo(() => {
    const base = questsForMap(activeMapName).filter((q) => {
      const done = isQuestCompleted(q);
      const ready = isQuestAvailable(q);
      if (statusFilter === "Ready Now") return ready;
      if (statusFilter === "Completed") return done;
      if (statusFilter === "Locked") return !done && !ready;
      return true;
    });

    return base.sort((a, b) => {
      const ra = isQuestCompleted(a) ? 2 : isQuestAvailable(a) ? 0 : 1;
      const rb = isQuestCompleted(b) ? 2 : isQuestAvailable(b) ? 0 : 1;
      if (ra !== rb) return ra - rb;
      if (a.minLevel !== b.minLevel) return a.minLevel - b.minLevel;
      return b.experience - a.experience;
    });
  }, [activeMapName, quests, statusFilter, isQuestCompleted, isQuestAvailable]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, flex: 1, minHeight: 0 }}>
      {/* Visual Map Selector Grid with live Ready counts & XP */}
      <div className="map-selector-grid">
        {mapStats.maps.map(({ map, readyCount, remainingCount, readyXp }) => (
          <button
            key={map.id}
            className={`map-chip-card ${selectedMapId === map.id ? "active" : ""}`}
            onClick={() => setSelectedMapId(map.id)}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                <span
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 5,
                    background: "var(--bg-base)",
                    border: `1.5px solid ${map.accentHex}`,
                    color: map.accentHex,
                    fontSize: 10.5,
                    fontWeight: 800,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                >
                  {map.shortCode}
                </span>
                <strong style={{ fontSize: 12.5 }}>{map.name}</strong>
              </div>
              {readyCount > 0 && <span className="badge badge-gold">{readyCount} Ready</span>}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--text-dim)" }}>
              <span>{remainingCount} left</span>
              {readyXp > 0 && (
                <span style={{ color: "var(--green)", fontWeight: 600 }}>
                  +{(readyXp / 1000).toFixed(1)}k XP
                </span>
              )}
            </div>
          </button>
        ))}

        <button
          className={`map-chip-card ${selectedMapId === ANY_MAP_ID ? "active" : ""}`}
          onClick={() => setSelectedMapId(ANY_MAP_ID)}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
            <strong style={{ fontSize: 12.5 }}>Any Map / Stash</strong>
            {mapStats.anyStat.readyCount > 0 && (
              <span className="badge badge-gold">{mapStats.anyStat.readyCount} Ready</span>
            )}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--text-dim)" }}>
            <span>{mapStats.anyStat.remainingCount} left</span>
            {mapStats.anyStat.readyXp > 0 && (
              <span style={{ color: "var(--green)", fontWeight: 600 }}>
                +{(mapStats.anyStat.readyXp / 1000).toFixed(1)}k XP
              </span>
            )}
          </div>
        </button>
      </div>

      {/* Selected Map Raid Checklist + Reference Info */}
      <div className="split-view split-wide-left">
        <section className="panel">
          <div className="panel-header" style={{ flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span className="panel-title">
                {activeMapObj ? `${activeMapObj.name} Raid Quests` : "Any Map / Stash Quests"}
              </span>
              <span className="badge badge-muted">{visibleQuests.length} shown</span>
            </div>

            <div className="segmented">
              {(["Ready Now", "All", "Locked", "Completed"] as const).map((st) => (
                <button
                  key={st}
                  className={`seg-btn ${statusFilter === st ? "active" : ""}`}
                  onClick={() => setStatusFilter(st)}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="scroll-stack">
            {visibleQuests.length === 0 ? (
              <div style={{ color: "var(--text-muted)", padding: 14 }}>
                No "{statusFilter}" quests on {activeMapName}. Try switching to "All" or leveling up your PMC level above.
              </div>
            ) : (
              visibleQuests.map((q) => {
                const done = isQuestCompleted(q);
                const ready = isQuestAvailable(q);
                const levelShort = !done && playerLevel < q.minLevel;
                return (
                  <div
                    key={q.id}
                    className={`row-card clickable ${selectedQuestId === q.id ? "selected" : ""} ${done ? "completed" : ""}`}
                    onClick={() => onSelectQuest(q)}
                    style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}
                  >
                    <div style={{ display: "flex", alignItems: "flex-start", gap: 10, minWidth: 0 }}>
                      <input
                        type="checkbox"
                        checked={done}
                        onChange={(e) => {
                          e.stopPropagation();
                          onToggleQuest(q);
                        }}
                        onClick={(e) => e.stopPropagation()}
                        style={{ marginTop: 2 }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                          <strong style={{ fontSize: 13 }}>{q.name}</strong>
                          <span className={`badge ${levelShort ? "badge-amber" : "badge-blue"}`}>Lv.{q.minLevel}</span>
                          {q.experience > 0 && (
                            <span className="badge badge-green">+{q.experience.toLocaleString()} XP</span>
                          )}
                          {q.vendorUnlocks.length > 0 && (
                            <span className="badge badge-gold">Vendor Unlock</span>
                          )}
                        </div>
                        <div style={{ fontSize: 11.5, color: "var(--text-dim)", marginTop: 2 }}>
                          {q.trader} • {q.objectives[0]}
                        </div>
                      </div>
                    </div>

                    <span className={`badge ${done ? "badge-green" : ready ? "badge-gold" : "badge-muted"}`}>
                      {done ? "DONE" : ready ? "READY" : "LOCKED"}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Map Reference Card (Extracts, Bosses, Wiki & Tarkov.dev links) */}
        <section className="panel panel-accent">
          {activeMapObj ? (
            <div className="scroll-stack" style={{ gap: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <div>
                  <div style={{ fontSize: 17, fontWeight: 700, color: "var(--gold)" }}>{activeMapObj.name}</div>
                  <div style={{ fontSize: 11.5, color: "var(--text-dim)" }}>
                    {activeMapObj.players} • {activeMapObj.duration}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <a className="btn btn-gold btn-sm" href={activeMapObj.wikiMapUrl} target="_blank" rel="noreferrer">
                    Wiki Map ↗
                  </a>
                  <a className="btn btn-sm" href={activeMapObj.tarkovDevMapUrl} target="_blank" rel="noreferrer">
                    Tarkov.dev ↗
                  </a>
                </div>
              </div>

              <div style={{ fontSize: 12, color: "var(--text-dim)" }}>{activeMapObj.description}</div>

              <div className="callout callout-blue">
                <strong>Extracts:</strong> {activeMapObj.extractsSummary}
              </div>

              <div className="callout callout-danger">
                <strong>Bosses:</strong> {activeMapObj.bossSummary}
              </div>

              {activeMapObj.id === "lighthouse" && (
                <div className={`callout ${faction === "BEAR" ? "callout-danger" : "callout-blue"}`}>
                  <strong>{faction} Intel (Lighthouse Rogues):</strong>{" "}
                  {faction === "BEAR"
                    ? "Rogues are hostile to BEAR PMCs at long range (200m+). Active exclusive quest: Our Own Land (Prapor, Lv.30)."
                    : "Rogues are more lenient to USEC PMCs unless you enter the compound or fire first. Active exclusive quest: Counteraction (Peacekeeper, Lv.30)."}
                </div>
              )}

              <div className="panel-title" style={{ marginTop: 4 }}>Key Extracts & Quest Spots</div>
              {activeMapObj.markers.map((mk, idx) => (
                <div key={idx} className="row-card">
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span
                      className={`badge ${
                        mk.kind === "Extract" ? "badge-green" : mk.kind === "Quest" ? "badge-gold" : "badge-red"
                      }`}
                    >
                      {mk.kind}
                    </span>
                    <strong style={{ fontSize: 12 }}>{mk.title}</strong>
                  </div>
                  <div style={{ fontSize: 11.5, color: "var(--text-dim)", marginTop: 2 }}>{mk.details}</div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: "var(--text-dim)", fontSize: 12.5 }}>
              <strong>Any Map / Stash Quests</strong> include Gunsmith builds, Found-in-Raid turn-ins (like Salewas, Flash Drives, GPUs), and PMC/Scav tasks that can be completed on any location.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
