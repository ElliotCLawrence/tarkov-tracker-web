interface ChangelogEntry {
  version: string;
  date: string;
  tag?: string;
  title: string;
  changes: string[];
}

const CHANGELOG_ENTRIES: ChangelogEntry[] = [
  {
    version: "v1.0.2",
    date: "2026-12-10",
    tag: "Latest",
    title: "Level Auto-Sync & In-App Changelog",
    changes: [
      "EftLogSync.exe now detects your PMC level from groupMatch push-notification logs, matched to your active ProfileId from application logs so squadmates' levels are ignored.",
      "Web Sync EFT & Auto-Sync now bump your PMC level upward (Math.max) when a higher level is detected in logs without overwriting manual edits.",
      "Added this Changelog tab so you can track web app and EftLogSync.exe updates."
    ]
  },
  {
    version: "v1.0.1",
    date: "2026-12-09",
    title: "Ground Zero Sync Fix & EftLogSync Icon",
    changes: [
      "Added missing gameIds for all 5 Ground Zero quests (First in Line, Shooting Cans, Burning Rubber, Saving the Mole, Luxurious Life), plus The Higher They Fly and Network Provider - Part 1.",
      "Fixed EftLogSync.exe to parse EFT push-notifications (*push-notifications*.log) quest completion messages (successMessageText) and active quests (description).",
      "Added a multi-resolution tactical crosshair icon and developer metadata to EftLogSync.exe."
    ]
  },
  {
    version: "v1.0.0",
    date: "2026-12-09",
    title: "EFT Log Sync Companion & Multi-Mode Profiles",
    changes: [
      "Launched standalone Windows tray companion EftLogSync.exe (0% idle CPU via FileSystemWatcher, local CORS server on localhost:41337, Start with Windows option).",
      "Added separate progression profiles for PvP, PvE, and Seasonal modes, plus a per-mode Reset Wipe modal.",
      "Added By Unlock tab for cases, containers, and vendor gear chains, USEC/BEAR faction quest filtering, and Escape-to-dismiss quest modals."
    ]
  }
];

export function ChangelogView() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 820 }}>
      <div className="panel">
        <div className="panel-header">
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "var(--gold)" }}>Changelog & Release Notes</div>
            <div style={{ fontSize: 12, color: "var(--text-dim)", marginTop: 2 }}>
              Updates to Tarkov Tracker web app and the EftLogSync.exe Windows companion.
            </div>
          </div>
          <a
            className="btn btn-gold btn-sm"
            href="https://github.com/ElliotCLawrence/tarkov-tracker-web/releases/latest"
            target="_blank"
            rel="noreferrer"
          >
            GitHub Releases ↗
          </a>
        </div>
      </div>

      {CHANGELOG_ENTRIES.map((entry) => (
        <div key={entry.version} className="panel">
          <div className="panel-header" style={{ paddingBottom: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span className="badge badge-gold">{entry.version}</span>
              <strong style={{ fontSize: 14.5 }}>{entry.title}</strong>
              {entry.tag && <span className="badge badge-green">{entry.tag}</span>}
            </div>
            <span style={{ fontSize: 11.5, color: "var(--text-dim)" }}>{entry.date}</span>
          </div>
          <div style={{ padding: "10px 14px 14px" }}>
            <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 6, fontSize: 12.5, color: "var(--text-muted)", lineHeight: 1.45 }}>
              {entry.changes.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
}
