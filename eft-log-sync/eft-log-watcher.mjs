#!/usr/bin/env node
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONFIG_PATH = path.join(__dirname, "config.json");
const OUT_PROGRESS_PATH = path.join(__dirname, "eft_progress.json");

const MAP_CODE_TO_NAME = {
  bigmap: "Customs",
  woods: "Woods",
  shoreline: "Shoreline",
  interchange: "Interchange",
  factory4_day: "Factory",
  factory4_night: "Factory",
  laboratory: "The Lab",
  rezervbase: "Reserve",
  lighthouse: "Lighthouse",
  tarkovstreets: "Streets of Tarkov",
  sandbox: "Ground Zero",
  sandbox_high: "Ground Zero"
};

function loadConfig() {
  try {
    return JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
  } catch {
    return { logsDir: "", port: 41337 };
  }
}

function findLogsDirectory(customDir) {
  if (customDir && fs.existsSync(customDir)) return customDir;

  const argFlag = process.argv.find((a) => a.startsWith("--logs="));
  if (argFlag) {
    const p = argFlag.slice("--logs=".length).replace(/^"|"$/g, "");
    if (fs.existsSync(p)) return p;
  }

  const localAppData = process.env.LOCALAPPDATA || "";
  const userProfile = process.env.USERPROFILE || "";

  const candidates = [
    path.join(localAppData, "Battlestate Games", "EscapeFromTarkov", "Logs"),
    path.join(userProfile, "AppData", "LocalLow", "Battlestate Games", "EscapeFromTarkov", "Logs")
  ];

  for (const drive of ["C:", "D:", "E:", "F:"]) {
    candidates.push(
      path.join(drive, "\\Battlestate Games", "EFT", "Logs"),
      path.join(drive, "\\Battlestate Games", "Escape from Tarkov", "Logs"),
      path.join(drive, "\\Escape from Tarkov", "Logs"),
      path.join(drive, "\\Program Files (x86)", "Steam", "steamapps", "common", "Escape from Tarkov", "Logs"),
      path.join(drive, "\\SteamLibrary", "steamapps", "common", "Escape from Tarkov", "Logs")
    );
  }

  for (const dir of candidates) {
    if (dir && fs.existsSync(dir)) return dir;
  }
  return null;
}

function collectLogFiles(logsDir) {
  if (!logsDir || !fs.existsSync(logsDir)) return [];
  const results = [];

  const entries = fs.readdirSync(logsDir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(logsDir, entry.name);
    if (entry.isDirectory()) {
      for (const sub of fs.readdirSync(full, { withFileTypes: true })) {
        if (sub.isFile() && /\.(log|txt)$/i.test(sub.name)) {
          results.push(path.join(full, sub.name));
        }
      }
    } else if (entry.isFile() && /\.(log|txt)$/i.test(entry.name)) {
      results.push(full);
    }
  }

  // Sort newest first, scan up to 40 most recent log files
  return results
    .map((f) => ({ file: f, mtime: fs.statSync(f).mtimeMs }))
    .sort((a, b) => b.mtime - a.mtime)
    .slice(0, 40)
    .map((x) => x.file);
}

const state = {
  ok: true,
  logsDir: null,
  detectedMap: null,
  completedGameIds: new Set(),
  activeGameIds: new Set(),
  scannedFiles: 0,
  lastEventAt: null
};

const fileOffsets = new Map();

function parseChunk(chunk) {
  const lines = chunk.split(/\r?\n/);
  for (const line of lines) {
    if (!line) continue;

    // 1. Detect raid location
    const locMatch = line.match(/"location"\s*:\s*"([a-z0-9_]+)"/i);
    if (locMatch) {
      const mapped = MAP_CODE_TO_NAME[locMatch[1].toLowerCase()];
      if (mapped) {
        state.detectedMap = mapped;
        state.lastEventAt = new Date().toISOString();
      }
    }

    // 2. Detect quest completion notifications (QuestFinished, Success, status 4)
    if (/QuestFinished|"status"\s*:\s*(?:4|"Success")/i.test(line)) {
      const idMatches = line.matchAll(/"(?:qid|questId|templateId|_id)"\s*:\s*"([a-f0-9]{24})"/gi);
      for (const m of idMatches) {
        state.completedGameIds.add(m[1].toLowerCase());
        state.activeGameIds.delete(m[1].toLowerCase());
        state.lastEventAt = new Date().toISOString();
      }
    }

    // 3. Detect quest accepted / started (QuestAccept, Started, status 2)
    if (/QuestAccept|"status"\s*:\s*(?:2|"Started")/i.test(line)) {
      const idMatches = line.matchAll(/"(?:qid|questId|templateId|_id)"\s*:\s*"([a-f0-9]{24})"/gi);
      for (const m of idMatches) {
        if (!state.completedGameIds.has(m[1].toLowerCase())) {
          state.activeGameIds.add(m[1].toLowerCase());
        }
        state.lastEventAt = new Date().toISOString();
      }
    }
  }
}

function scanLogs(logsDir) {
  state.logsDir = logsDir;
  if (!logsDir) return;

  const files = collectLogFiles(logsDir);
  state.scannedFiles = files.length;

  for (const file of files) {
    try {
      const stat = fs.statSync(file);
      const prevOffset = fileOffsets.get(file) ?? 0;
      if (stat.size <= prevOffset) continue;

      const fd = fs.openSync(file, "r");
      const length = stat.size - prevOffset;
      const buf = Buffer.alloc(length);
      fs.readSync(fd, buf, 0, length, prevOffset);
      fs.closeSync(fd);

      fileOffsets.set(file, stat.size);
      parseChunk(buf.toString("utf8"));
    } catch {
      // Ignore locked/rotating log files
    }
  }
}

function getPayload() {
  return {
    ok: true,
    logsDirFound: Boolean(state.logsDir),
    logsDir: state.logsDir,
    detectedMap: state.detectedMap,
    completedGameIds: Array.from(state.completedGameIds),
    activeGameIds: Array.from(state.activeGameIds),
    scannedFiles: state.scannedFiles,
    lastEventAt: state.lastEventAt
  };
}

const config = loadConfig();
const port = Number(config.port) || 41337;
const logsDir = findLogsDirectory(config.logsDir);

console.log("==================================================");
console.log("  Tarkov Tracker — Local EFT Log Sync Watcher");
console.log("==================================================");
if (logsDir) {
  console.log(`Watching EFT Logs: ${logsDir}`);
} else {
  console.log("EFT Logs directory not auto-detected.");
  console.log(`Set "logsDir" in ${CONFIG_PATH} or run with --logs="C:\\Path\\To\\EFT\\Logs"`);
}

scanLogs(logsDir);
fs.writeFileSync(OUT_PROGRESS_PATH, JSON.stringify(getPayload(), null, 2), "utf8");

setInterval(() => {
  const dir = findLogsDirectory(config.logsDir);
  scanLogs(dir);
  try {
    fs.writeFileSync(OUT_PROGRESS_PATH, JSON.stringify(getPayload(), null, 2), "utf8");
  } catch {
    // ignore
  }
}, 2500);

const server = http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Private-Network", "true");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.url === "/progress" || req.url === "/") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(getPayload(), null, 2));
    return;
  }

  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ ok: false, error: "Not found" }));
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Listening on http://localhost:${port}/progress`);
  console.log("Click 'Sync EFT Logs' in the web app whenever you want to pull log progress.");
});
