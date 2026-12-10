import { TraderQuest } from "../types/tarkov";

interface Props {
  quest: TraderQuest | null;
  playerLevel: number;
  isCompleted: boolean;
  isAvailable: boolean;
  onToggleComplete: (q: TraderQuest) => void;
  onJumpAhead: (q: TraderQuest) => void;
  onCloseMobile?: () => void;
}

export function QuestDetailSheet({
  quest,
  playerLevel,
  isCompleted,
  isAvailable,
  onToggleComplete,
  onJumpAhead,
  onCloseMobile
}: Props) {
  if (!quest) {
    return (
      <div style={{ color: "var(--text-muted)", padding: 12 }}>
        Select a quest to inspect its level requirement, objectives, vendor unlocks, and prerequisite chain.
      </div>
    );
  }

  const levelShort = !isCompleted && playerLevel < quest.minLevel;
  const statusLabel = isCompleted ? "COMPLETED" : isAvailable ? "READY NOW" : "LOCKED";

  return (
    <div className="scroll-stack" style={{ gap: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 4 }}>
            <span
              className={`badge ${
                isCompleted ? "badge-green" : isAvailable ? "badge-gold" : "badge-muted"
              }`}
            >
              {statusLabel}
            </span>
            <span className={`badge ${levelShort ? "badge-amber" : "badge-blue"}`}>
              Requires Lv.{quest.minLevel}
              {levelShort ? ` (Need +${quest.minLevel - playerLevel})` : ""}
            </span>
            {quest.experience > 0 && (
              <span className="badge badge-green">+{quest.experience.toLocaleString()} XP</span>
            )}
            {quest.isKappaRequired && <span className="badge badge-purple">KAPPA</span>}
            {quest.faction !== "Any" && (
              <span className={`badge ${quest.faction === "BEAR" ? "badge-red" : "badge-blue"}`}>
                {quest.faction} ONLY
              </span>
            )}
          </div>
          <div style={{ fontSize: 18, fontWeight: 700, color: "var(--text)" }}>{quest.name}</div>
          <div style={{ fontSize: 12, color: "var(--text-dim)", marginTop: 2 }}>
            {quest.trader} • {quest.map}
          </div>
        </div>

        <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
          <a className="btn btn-gold btn-sm" href={quest.wikiUrl} target="_blank" rel="noreferrer">
            Wiki ↗
          </a>
          {onCloseMobile && (
            <button className="btn btn-sm" onClick={onCloseMobile}>
              Close
            </button>
          )}
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 7, fontWeight: 600, cursor: "pointer" }}>
          <input type="checkbox" checked={isCompleted} onChange={() => onToggleComplete(quest)} />
          Mark Quest Completed
        </label>
        {!isCompleted && !isAvailable && (
          <button className="btn btn-sm" onClick={() => onJumpAhead(quest)}>
            Jump Ahead (Complete Prereqs)
          </button>
        )}
      </div>

      {quest.vendorUnlocks.length > 0 && (
        <div className="callout callout-gold">
          <div style={{ fontWeight: 700, fontSize: 11, marginBottom: 4, textTransform: "uppercase" }}>
            Vendor / Item Unlocks
          </div>
          {quest.vendorUnlocks.map((u, idx) => (
            <div key={idx}>• {u.itemName} ({u.trader})</div>
          ))}
        </div>
      )}

      <div>
        <div className="panel-title" style={{ marginBottom: 6 }}>Objectives</div>
        <div className="row-card" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {quest.objectives.map((o, idx) => (
            <div key={idx} style={{ fontSize: 12.5 }}>• {o}</div>
          ))}
        </div>
      </div>

      {quest.keyItems.length > 0 && (
        <div>
          <div className="panel-title" style={{ color: "var(--amber)", marginBottom: 6 }}>Items / Keys Needed</div>
          <div className="row-card" style={{ color: "var(--amber)", fontSize: 12 }}>
            {quest.keyItems.join("  •  ")}
          </div>
        </div>
      )}

      {quest.prerequisiteNames && (
        <div>
          <div className="panel-title" style={{ color: "var(--text-dim)", marginBottom: 6 }}>Prerequisite Quests</div>
          <div className="row-card" style={{ fontSize: 12 }}>{quest.prerequisiteNames}</div>
        </div>
      )}

      {quest.unlocksNextNames && (
        <div>
          <div className="panel-title" style={{ color: "var(--blue)", marginBottom: 6 }}>
            Unlocks Next ({quest.impactCount} downstream)
          </div>
          <div className="row-card" style={{ color: "var(--blue)", fontSize: 12 }}>
            {quest.unlocksNextNames}
          </div>
        </div>
      )}

      <div>
        <div className="panel-title" style={{ color: "var(--green)", marginBottom: 6 }}>Rewards</div>
        <div className="row-card" style={{ color: "var(--green)", fontSize: 12 }}>
          {quest.rewards.join("  |  ")}
        </div>
      </div>
    </div>
  );
}
