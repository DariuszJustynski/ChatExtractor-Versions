// app/backend/log-core.js
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "..", "project-output");
const LOGS = path.join(ROOT, "logs");

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

ensureDir(ROOT);
ensureDir(LOGS);

function writeJSON(filename, data) {
  const full = path.join(LOGS, filename);
  const tmp = full + ".tmp";

  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmp, full);
}

function readJSON(filename) {
  const full = path.join(LOGS, filename);
  if (!fs.existsSync(full)) return null;
  try {
    return JSON.parse(fs.readFileSync(full, "utf8"));
  } catch {
    return null;
  }
}

function appendBuildLog(entry) {
  const log = readJSON("build.json") || [];
  log.push({
    timestamp: new Date().toISOString(),
    ...entry,
  });
  writeJSON("build.json", log);
}

function appendAuditLog(entry) {
  const log = readJSON("audit.json") || [];
  log.push({
    timestamp: new Date().toISOString(),
    ...entry,
  });
  writeJSON("audit.json", log);
}

function appendFixLog(entry) {
  const log = readJSON("fixes.json") || [];
  log.push({
    timestamp: new Date().toISOString(),
    ...entry,
  });
  writeJSON("fixes.json", log);
}

module.exports = {
  appendBuildLog,
  appendAuditLog,
  appendFixLog,
  readJSON,
  writeJSON,
  ensureDir,
  ROOT,
  LOGS,
};
