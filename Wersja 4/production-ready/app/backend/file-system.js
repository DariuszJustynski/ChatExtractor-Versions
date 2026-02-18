// app/backend/file-system.js
const fs = require("fs");
const path = require("path");
const { ROOT, ensureDir } = require("./log-core");

function resolveOutputPath(rel) {
  return path.join(ROOT, rel);
}

function writeFile(relPath, content) {
  const full = resolveOutputPath(relPath);

  ensureDir(path.dirname(full));

  const tmp = full + ".tmp";
  fs.writeFileSync(tmp, content, "utf8");
  fs.renameSync(tmp, full);

  return full;
}

function readFile(relPath) {
  const full = resolveOutputPath(relPath);
  if (!fs.existsSync(full)) return null;
  return fs.readFileSync(full, "utf8");
}

function listAllFiles() {
  const out = [];
  function walk(dir) {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });

    for (const e of entries) {
      const full = path.join(dir, e.name);
      const rel = path.relative(ROOT, full);

      if (rel.startsWith("logs")) continue;

      if (e.isDirectory()) walk(full);
      else out.push(rel);
    }
  }

  walk(ROOT);
  return out;
}

function cleanBuild() {
  if (!fs.existsSync(ROOT)) return;

  const entries = fs.readdirSync(ROOT);
  for (const e of entries) {
    if (e === "logs") continue;
    const full = path.join(ROOT, e);

    fs.rmSync(full, { recursive: true, force: true });
  }
}

module.exports = {
  writeFile,
  readFile,
  listAllFiles,
  cleanBuild,
  resolveOutputPath,
};
