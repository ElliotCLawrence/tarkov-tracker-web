import { useMemo, useState } from "react";
import { UNLOCK_ITEMS } from "../data/wikiSeedData";
import { buildUnlockQuestChain } from "../services/questGraph";
import { TraderQuest } from "../types/tarkov";

interface Props {
  quests: TraderQuest[];
  playerLevel: number;
  completedQuestSet: Set<string>;
  completedQuestNameSet: Set<string>;
  acquiredUnlockSet: Set<string>;
  pinnedUnlockSet: Set<string>;
  pinnedVendorQuestSet: Set<string>;
  isQuestCompleted: (q: TraderQuest) => boolean;
  isQuestAvailable: (q: TraderQuest) => boolean;
  onToggleQuest: (q: TraderQuest) => void;
  onToggleUnlockOwned: (id: string) => void;
  onToggleUnlockPinned: (id: string) => void;
  onToggleVendorQuestPinned: (questId: string) => void;
  onSelectQuest: (q: TraderQuest) => void;
}

export function ByUnlockView({
  quests,
  playerLevel,
  completedQuestSet,
  completedQuestNameSet,
  acquiredUnlockSet,
  pinnedUnlockSet,
  pinnedVendorQuestSet,
  isQuestCompleted,
  isQuestAvailable,
  onToggleQuest,
  onToggleUnlockOwned,
  onToggleUnlockPinned,
  onToggleVendorQuestPinned,
  onSelectQuest
}: Props) {
  const [subTab, setSubTab] = useState<"cases" | "vendor">("cases");
  const [search, setSearch] = useState("");
  const [focusedCaseId, setFocusedCaseId] = useState<string>("unlock_weaponcase");
  const [focusedVendorQuestId, setFocusedVendorQuestId] = useState<string>("");

  const vendorUnlockQuests = useMemo(
    () =>
      quests
        .filter((q) => q.vendorUnlocks.length > 0)
        .sort((a, b) => a.minLevel - b.minLevel || a.orderHint - b.orderHint),
    [quests]
  );

  const filteredCases = useMemo(() => {
    const s = search.trim().toLowerCase();
    if (!s) return UNLOCK_ITEMS;
    return UNLOCK_ITEMS.filter(
      (u) =>
        u.name.toLowerCase().includes(s) ||
        u.trader.toLowerCase().includes(s) ||
        u.barterOrCost.toLowerCase().includes(s)
    );
  }, [search]);

  const filteredVendorQuests = useMemo(() => {
    const s = search.trim().toLowerCase();
    if (!s) return vendorUnlockQuests;
    return vendorUnlockQuests.filter(
      (q) =>
        q.name.toLowerCase().includes(s) ||
        q.trader.toLowerCase().includes(s) ||
        q.vendorUnlocks.some((v) => v.itemName.toLowerCase().includes(s))
    );
  }, [vendorUnlockQuests, search]);

  // If user has pinned multiple items, show combined chain; otherwise show the clicked/focused item's chain!
  const hasPinned = pinnedUnlockSet.size > 0 || pinnedVendorQuestSet.size > 0;

  const activeCaseIds = useMemo(() => {
    if (hasPinned) return pinnedUnlockSet;
    return subTab === "cases" && focusedCaseId ? new Set([focusedCaseId]) : new Set<string>();
  }, [hasPinned, pinnedUnlockSet, subTab, focusedCaseId]);

  const activeVendorIds = useMemo(() => {
    if (hasPinned) return pinnedVendorQuestSet;
    const fallbackId = focusedVendorQuestId || filteredVendorQuests[0]?.id || "";
    return subTab === "vendor" && fallbackId ? new Set([fallbackId]) : new Set<string>();
  }, [hasPinned, pinnedVendorQuestSet, subTab, focusedVendorQuestId, filteredVendorQuests]);

  const unlockChain = useMemo(
    () => buildUnlockQuestChain(UNLOCK_ITEMS, activeCaseIds, activeVendorIds, quests),
    [activeCaseIds, activeVendorIds, quests]
  );

  const chainDoneCount = unlockChain.filter((s) => isQuestCompleted(s.quest)).length;
  const chainPct = unlockChain.length > 0 ? Math.round((chainDoneCount / unlockChain.length) * 100) : 0;

  const focusedCase = UNLOCK_ITEMS.find((u) => u.id === focusedCaseId) ?? null;
  const focusedVendorQuest =
    vendorUnlockQuests.find((q) => q.id === (focusedVendorQuestId || filteredVendorQuests[0]?.id)) ?? null;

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
      <div className="toolbar">
        <div className="segmented">
          <button
            className={`seg-btn ${subTab === "cases" ? "active" : ""}`}
            onClick={() => setSubTab("cases")}
          >
            Cases & Containers ({UNLOCK_ITEMS.length})
          </button>
          <button
            className={`seg-btn ${subTab === "vendor" ? "active" : ""}`}
            onClick={() => setSubTab("vendor")}
          >
            Vendor Gear & Ammo ({vendorUnlockQuests.length})
          </button>
        </div>

        <input
          className="input-field"
          type="text"
          placeholder={
            subTab === "cases"
              ? "Search Weapon Case, Ammo Case, THICC, SICC..."
              : "Search M855A1, PS, 60-round, suppressor..."
          }
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: "1 1 220px", minWidth: 180 }}
        />

        {hasPinned && (
          <span className="badge badge-gold">
            Pinned Mode: {pinnedUnlockSet.size + pinnedVendorQuestSet.size} selected
          </span>
        )}
      </div>

      <div className="split-view split-wide-left">
        {/* LEFT LIST: CASES OR VENDOR ITEMS */}
        <section className="panel">
          <div className="panel-header">
            <span className="panel-title">
              {subTab === "cases" ? "Select a Case to View Chain" : "Select Vendor Unlock to View Chain"}
            </span>
            <span style={{ fontSize: 11.5, color: "var(--text-dim)" }}>
              Click row to inspect • Pin to combine multiple
            </span>
          </div>

          {subTab === "cases" ? (
            <div className="scroll-stack">
              {filteredCases.map((u) => {
                const met = isUnlockPrereqMet(u);
                const selected = !hasPinned && focusedCaseId === u.id;
                const pinned = pinnedUnlockSet.has(u.id);
                return (
                  <div
                    key={u.id}
                    className={`row-card clickable ${selected || pinned ? "selected" : ""}`}
                    onClick={() => setFocusedCaseId(u.id)}
                    style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}
                  >
                    <div
                      style={{ display: "flex", flexDirection: "column", gap: 5, flexShrink: 0 }}
                      onClick={(e) => e.stopPropagation()}
                    >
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
                            checked={pinned}
                            onChange={() => onToggleUnlockPinned(u.id)}
                          />
                          Pin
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

                    <a
                      className="btn btn-sm"
                      href={u.wikiUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                    >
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
                const selected = !hasPinned && (focusedVendorQuest?.id === q.id);
                return (
                  <div
                    key={q.id}
                    className={`row-card clickable ${selected || pinned ? "selected" : ""} ${done ? "completed" : ""}`}
                    onClick={() => setFocusedVendorQuestId(q.id)}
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
                      Pin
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

        {/* RIGHT PANEL: QUEST CHAIN & PROGRESSION */}
        <section className="panel panel-accent">
          <div className="panel-header" style={{ marginBottom: 6 }}>
            <div>
              <span className="panel-title">
                {hasPinned
                  ? "Combined Pinned Unlock Chain"
                  : subTab === "cases" && focusedCase
                    ? `${focusedCase.name} — Quest Chain`
                    : focusedVendorQuest
                      ? `${focusedVendorQuest.vendorUnlocks.map((v) => v.shortName).join(", ")} — Quest Chain`
                      : "Unlock Quest Chain"}
              </span>
              {unlockChain.length > 0 && (
                <div style={{ fontSize: 12, color: "var(--text-dim)", marginTop: 2 }}>
                  Progress: <strong style={{ color: "var(--green)" }}>{chainDoneCount}</strong> / {unlockChain.length} quests completed ({chainPct}%)
                </div>
              )}
            </div>
            <span className="badge badge-gold">{unlockChain.length} Steps</span>
          </div>

          {unlockChain.length > 0 && (
            <div className="progress-track" style={{ marginTop: 0, marginBottom: 12, flexShrink: 0 }}>
              <div className="progress-fill progress-fill-green" style={{ width: `${chainPct}%` }} />
            </div>
          )}

          {unlockChain.length === 0 ? (
            <div className="callout callout-blue">
              <strong>No Quest Prerequisite Required</strong>
              <div style={{ marginTop: 4 }}>
                {subTab === "cases" && focusedCase
                  ? `${focusedCase.name} is unlocked via ${focusedCase.loyaltyLevel} (${focusedCase.barterOrCost}).`
                  : "Click any item on the left to inspect its prerequisite quest chain."}
              </div>
            </div>
          ) : (
            <div className="scroll-stack">
              {unlockChain.map((step) => {
                const done = isQuestCompleted(step.quest);
                const ready = isQuestAvailable(step.quest);
                const levelShort = !done && playerLevel < step.quest.minLevel;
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
                        <span className={`badge ${levelShort ? "badge-amber" : "badge-blue"}`}>
                          Lv.{step.quest.minLevel}
                        </span>
                        {step.isFinalTarget && <span className="badge badge-gold">TARGET</span>}
                      </div>
                      <div style={{ fontSize: 11, color: "var(--text-dim)", marginTop: 2 }}>
                        {step.quest.trader} • {step.quest.map}
                        {step.quest.experience > 0 ? ` • +${step.quest.experience.toLocaleString()} XP` : ""}
                      </div>
                      <div style={{ fontSize: 11, color: "var(--blue)", marginTop: 2 }}>
                        Unlocks: {step.forUnlocksText}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
