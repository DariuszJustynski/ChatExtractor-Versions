/**
 * Diagnostic: parse user's EXACT real input (from the 2nd report) and trace issues.
 */
const parser = require("../modules/parser");
const extractor = require("../modules/extractor");

// This is the user's EXACT input (reconstructed from their message)
const input = `create: chat-archive/

Struktura projektu
Utwórz katalog chat-archive/ i wklej pliki jak poniżej:
chat-archive/   CLAUDE.md   package.json   .gitignore   config/     app.config.json   data/     workspace/       links.txt       raw/       md/       checkpoints/       index.jsonl       archive.sqlite   src/     cli/       archive.js       reindex.js       serve.js     core/       config.js       logger.js       paths.js       util.js     storage/       files.js       indexJsonl.js       sqlite.js     parsers/       htmlToMd.js
1) package.json
{   "name": "chat-archive",   "version": "0.1.0",   "private": true,   "type": "module",   "description": "Deterministyczne archiwum czatow",   "scripts": {     "archive": "node src/cli/archive.js",     "reindex": "node src/cli/reindex.js",     "serve": "node src/cli/serve.js"   },   "dependencies": {     "better-sqlite3": "^11.10.0",     "cheerio": "^1.0.0",     "turndown": "^7.2.0"   } }
2) .gitignore
node_modules/ data/workspace/raw/ data/workspace/md/ data/workspace/checkpoints/ data/workspace/index.jsonl data/workspace/archive.sqlite *.log .env
3) config/app.config.json
{   "workspaceDir": "data/workspace",   "userAgent": "chat-archive-mvp/0.1 (+local)",   "throttleMs": 600,   "timeoutMs": 25000,   "maxRetries": 3,   "retryBaseMs": 800 }
4) CLAUDE.md (dla Claude Code)
# Project Overview MVP do deterministycznego archiwizowania czatow z listy shared-linkow.
5) data/workspace/links.txt
Wklej po jednym shared-linku na linie, np.:
https://chatgpt.com/share/XXXX https://chatgpt.com/share/YYYY
6) Kod: core
src/core/config.js
import fs from "node:fs"; import path from "node:path";  export function loadConfig() {   const p = path.resolve("config", "app.config.json");   return JSON.parse(fs.readFileSync(p, "utf8")); }
src/core/paths.js
import path from "node:path";  export function paths(workspaceDir) {   const w = path.resolve(workspaceDir);   return { workspace: w, links: path.join(w, "links.txt") }; }
src/core/logger.js
export function logJson(obj) {   process.stdout.write(JSON.stringify(obj) + "\\n"); }
src/core/util.js
import crypto from "node:crypto";  export function sha256Hex(s) {   return crypto.createHash("sha256").update(s).digest("hex"); }
7) Kod: storage
src/storage/files.js
import fs from "node:fs"; import path from "node:path";  export function ensureDir(p) {   fs.mkdirSync(p, { recursive: true }); }
src/storage/indexJsonl.js
import { appendLine, fileExists } from "./files.js";  export function appendIndexRecord(indexPath, record) {   appendLine(indexPath, JSON.stringify(record)); }
src/storage/sqlite.js
import Database from "better-sqlite3"; import { ensureSchema } from "./sqlite_schema.js";  export function openDb(sqlitePath) {   const db = new Database(sqlitePath);   db.pragma("journal_mode = WAL");   ensureSchema(db);   return db; }
src/storage/sqlite_schema.js
export function ensureSchema(db) {   db.exec(\`CREATE TABLE IF NOT EXISTS chats (id TEXT PRIMARY KEY, title TEXT);\`); }
(Ten plik jest importowany wyzej - umiesc go w src/storage/sqlite_schema.js.)
8) Kod: parser HTML -> Markdown
src/parsers/htmlToMd.js
import * as cheerio from "cheerio"; import TurndownService from "turndown";  export function htmlToMd(html) {   const $ = cheerio.load(html);   const td = new TurndownService({ headingStyle: "atx" });   return { title: $("title").text(), md: td.turndown($.html()) }; }
9) CLI: archiwizacja (downloader + md + index)
src/cli/archive.js
import { loadConfig } from "../core/config.js"; import { paths } from "../core/paths.js";  async function main() {   const cfg = loadConfig();   const p = paths(cfg.workspaceDir);   console.log("Archiving..."); }  await main();
10) CLI: reindex do SQLite FTS
src/cli/reindex.js
import Database from "better-sqlite3"; import { loadConfig } from "../core/config.js";  async function main() {   const cfg = loadConfig();   console.log("Reindexing..."); }  await main();
11) Viewer web-local (prosty, ale uzyteczny)
src/cli/serve.js
import http from "node:http"; import { loadConfig } from "../core/config.js";  function main() {   const srv = http.createServer((req, res) => { res.end("OK"); });   srv.listen(8787); }  main();`;

console.log("=== FILE HEADER DETECTION (line by line) ===\n");

const lines = input.split("\n");
// Expose detectFileHeader for debugging
const parserModule = require("../modules/parser");

// We need to call parseChat and inspect what it finds
const parsed = parserModule.parseChat(input);

console.log("Fenced code blocks:", parsed.codeBlocks.length);
console.log("\nDetected files:", parsed.detectedFiles.length);
for (const f of parsed.detectedFiles) {
  const preview = (f.content || "").substring(0, 80).replace(/\n/g, "\\n");
  console.log(`  [${f.source}] ${f.filename}`);
  console.log(`    content (${f.content ? f.content.length : 0}chars): "${preview}..."`);
  console.log(`    lines ${f.startLine}-${f.endLine}`);
  console.log();
}

console.log("\n=== EXTRACTOR OUTPUT (with metalanguage) ===\n");
async function run() {
  const extracted = await extractor.process(parsed, { metalanguage: true });
  const files = Object.keys(extracted.files);
  console.log("Total files extracted:", files.length);
  console.log("Metalanguage instructions:", extracted.report.metalanguageInstructions);
  console.log("\nFiles:");
  for (const name of files.sort()) {
    const content = extracted.files[name];
    const preview = content.substring(0, 80).replace(/\n/g, "\\n");
    console.log(`  ${name} (${content.length}chars)`);
    console.log(`    "${preview}"`);
  }
}
run();
