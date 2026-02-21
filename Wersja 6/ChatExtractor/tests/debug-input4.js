/**
 * Quick check: show full content of specific files to see bleeding
 */
const parser = require("../modules/parser");
const extractor = require("../modules/extractor");

const input = `1) package.json
{   "name": "chat-archive" }
2) .gitignore
node_modules/
src/storage/sqlite_schema.js
export function ensureSchema(db) {   db.exec("CREATE TABLE"); }
(Ten plik jest importowany wyzej - umiesc go w src/storage/sqlite_schema.js.)
8) Kod: parser HTML -> Markdown
src/parsers/htmlToMd.js
import * as cheerio from "cheerio";
9) CLI: archiwizacja (downloader + md + index)
src/cli/archive.js
import { loadConfig } from "../core/config.js";`;

const parsed = parser.parseChat(input);
for (const f of parsed.detectedFiles) {
  console.log(`--- ${f.filename} ---`);
  console.log(f.content);
  console.log();
}
