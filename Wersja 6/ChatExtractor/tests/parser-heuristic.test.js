/**
 * Tests for heuristic extraction: document-as-file and section-based extraction.
 */
const parser = require("../modules/parser");
const fs = require("fs");
const path = require("path");

describe("parser: document-as-file detection", () => {
  test("detects document name from first line (CLAUDE.md)", () => {
    const input = [
      "CLAUDE.md",
      "Project Overview",
      "This repository contains a pure PHP CMS.",
    ].join("\n");

    const result = parser.parseChat(input);
    expect(result.detectedFiles).toBeDefined();
    const filenames = result.detectedFiles.map(f => f.filename);
    expect(filenames).toContain("CLAUDE.md");
  });

  test("first line filename → entire text saved as content", () => {
    const input = [
      "CLAUDE.md",
      "# Project Overview",
      "",
      "This repository contains a pure PHP CMS.",
      "The goal is to implement CMS v3.",
    ].join("\n");

    const result = parser.parseChat(input);
    const claudeFile = result.detectedFiles.find(f => f.filename === "CLAUDE.md");
    expect(claudeFile).toBeDefined();
    expect(claudeFile.content).toContain("# Project Overview");
    expect(claudeFile.content).toContain("CMS v3");
  });

  test("does NOT produce unnamed/random filenames for plain text", () => {
    const input = [
      "CLAUDE.md",
      "Project Overview",
      "This is a project description with no code blocks.",
    ].join("\n");

    const result = parser.parseChat(input);
    const unnamed = (result.codeBlocks || []).filter(b => !b.filename);
    expect(unnamed.length).toBe(0);
    if (result.detectedFiles) {
      for (const f of result.detectedFiles) {
        expect(f.filename).not.toMatch(/unnamed_block/);
        expect(f.filename).toMatch(/\.\w+$/);
      }
    }
  });

  test("handles full real-world chat input (fixture)", () => {
    const fixturePath = path.join(__dirname, "fixtures", "real-world-chat.txt");
    if (!fs.existsSync(fixturePath)) return;

    const input = fs.readFileSync(fixturePath, "utf8");
    const result = parser.parseChat(input);
    expect(result.detectedFiles.length).toBeGreaterThan(0);

    const filenames = result.detectedFiles.map(f => f.filename);
    expect(filenames).toContain("CLAUDE.md");
  });
});

describe("parser: section-based extraction (multi-file documents)", () => {
  test("extracts files from numbered sections", () => {
    const input = [
      "Project files:",
      "1) package.json",
      '{ "name": "myapp", "version": "1.0" }',
      "2) .gitignore",
      "node_modules/",
      "*.log",
      "3) src/index.js",
      "const x = 1;",
      "module.exports = x;",
    ].join("\n");

    const result = parser.parseChat(input);
    expect(result.codeBlocks.length).toBe(0);

    const filenames = result.detectedFiles.map(f => f.filename);
    expect(filenames).toContain("package.json");
    expect(filenames).toContain(".gitignore");
    expect(filenames).toContain("src/index.js");

    const pkg = result.detectedFiles.find(f => f.filename === "package.json");
    expect(pkg.content).toContain('"name": "myapp"');

    const gitignore = result.detectedFiles.find(f => f.filename === ".gitignore");
    expect(gitignore.content).toContain("node_modules/");

    const index = result.detectedFiles.find(f => f.filename === "src/index.js");
    expect(index.content).toContain("const x = 1;");
  });

  test("extracts files from path-only section headers", () => {
    const input = [
      "Here are the source files:",
      "src/core/config.js",
      'import fs from "node:fs";',
      "export function loadConfig() { return {}; }",
      "src/core/logger.js",
      "export function log(msg) { console.log(msg); }",
    ].join("\n");

    const result = parser.parseChat(input);
    const filenames = result.detectedFiles.map(f => f.filename);
    expect(filenames).toContain("src/core/config.js");
    expect(filenames).toContain("src/core/logger.js");

    const config = result.detectedFiles.find(f => f.filename === "src/core/config.js");
    expect(config.content).toContain("loadConfig");
    expect(config.content).not.toContain("log(msg)");

    const logger = result.detectedFiles.find(f => f.filename === "src/core/logger.js");
    expect(logger.content).toContain("log(msg)");
  });

  test("content boundaries are correct — no bleeding between files", () => {
    const input = [
      "1) config.json",
      '{ "port": 3000 }',
      "2) README.md",
      "# My App",
      "Description here.",
      "3) src/app.js",
      "const express = require('express');",
      "const app = express();",
    ].join("\n");

    const result = parser.parseChat(input);

    const config = result.detectedFiles.find(f => f.filename === "config.json");
    expect(config.content).toContain('"port": 3000');
    expect(config.content).not.toContain("My App");

    const readme = result.detectedFiles.find(f => f.filename === "README.md");
    expect(readme.content).toContain("# My App");
    expect(readme.content).not.toContain("express");

    const app = result.detectedFiles.find(f => f.filename === "src/app.js");
    expect(app.content).toContain("express");
    expect(app.content).not.toContain("My App");
  });

  test("handles dotfiles (.gitignore, .env)", () => {
    const input = [
      "1) .gitignore",
      "node_modules/",
      "dist/",
      "2) .env",
      "PORT=3000",
      "DB_URL=localhost",
    ].join("\n");

    const result = parser.parseChat(input);
    const filenames = result.detectedFiles.map(f => f.filename);
    expect(filenames).toContain(".gitignore");
    expect(filenames).toContain(".env");
  });

  test("backtick-wrapped headers work as section boundaries", () => {
    const input = [
      "Here is `src/index.js`:",
      "const http = require('http');",
      "const server = http.createServer();",
      "`src/utils.js`:",
      "function add(a, b) { return a + b; }",
    ].join("\n");

    const result = parser.parseChat(input);
    const filenames = result.detectedFiles.map(f => f.filename);
    expect(filenames).toContain("src/index.js");
    expect(filenames).toContain("src/utils.js");

    const index = result.detectedFiles.find(f => f.filename === "src/index.js");
    expect(index.content).toContain("require('http')");
    expect(index.content).not.toContain("add(a, b)");
  });

  test("prefers fenced blocks over section detection", () => {
    const input = [
      "Here is `src/index.js`:",
      "```javascript",
      "const x = 1;",
      "```",
    ].join("\n");

    const result = parser.parseChat(input);
    expect(result.codeBlocks.length).toBe(1);
    expect(result.codeBlocks[0].filename).toBe("src/index.js");
    // No section-based duplicate
    const sections = result.detectedFiles.filter(f => f.filename === "src/index.js");
    expect(sections.length).toBe(0);
  });

  test("does not detect sections when only one file header exists", () => {
    const input = [
      "We should edit `README.md`:",
      "",
      "The readme needs to be updated with instructions.",
      "Make sure to include prerequisites.",
    ].join("\n");

    const result = parser.parseChat(input);
    // Only 1 header → not enough for section extraction (needs >= 2)
    // And it's not the first line so no document-as-file
    expect(result.detectedFiles.length).toBe(0);
  });

  test("handles project spec with headers and inline code", () => {
    const input = [
      "Create these files:",
      "src/storage/files.js",
      'import fs from "node:fs";',
      "export function ensureDir(p) { fs.mkdirSync(p, { recursive: true }); }",
      "src/storage/index.js",
      'import { ensureDir } from "./files.js";',
      "export { ensureDir };",
      "src/parsers/htmlToMd.js",
      'import TurndownService from "turndown";',
      "export function htmlToMd(html) { return new TurndownService().turndown(html); }",
    ].join("\n");

    const result = parser.parseChat(input);
    expect(result.detectedFiles.length).toBe(3);
    const filenames = result.detectedFiles.map(f => f.filename);
    expect(filenames).toContain("src/storage/files.js");
    expect(filenames).toContain("src/storage/index.js");
    expect(filenames).toContain("src/parsers/htmlToMd.js");
  });

  test("ignores indented filenames in directory tree listings", () => {
    const input = [
      "Project structure:",
      "myapp/",
      "  package.json",
      "  .gitignore",
      "  src/",
      "    index.js",
      "    utils.js",
      "    config/",
      "      app.config.json",
      "1) package.json",
      '{ "name": "myapp" }',
      "2) .gitignore",
      "node_modules/",
      "src/index.js",
      "const x = 1;",
      "src/utils.js",
      "function add(a, b) { return a + b; }",
    ].join("\n");

    const result = parser.parseChat(input);
    const filenames = result.detectedFiles.map(f => f.filename);

    // Should NOT have standalone duplicates from the tree listing
    const pkgCount = filenames.filter(f => f === "package.json").length;
    expect(pkgCount).toBe(1);
    const gitignoreCount = filenames.filter(f => f === ".gitignore").length;
    expect(gitignoreCount).toBe(1);

    // Should correctly extract the actual file sections
    expect(filenames).toContain("package.json");
    expect(filenames).toContain(".gitignore");
    expect(filenames).toContain("src/index.js");
    expect(filenames).toContain("src/utils.js");
  });

  test("strips group headers and commentary from file content", () => {
    const input = [
      "1) config.json",
      '{ "port": 3000 }',
      "(This file configures the server port.)",
      "2) src/app.js",
      "const express = require('express');",
      "6) Kod: utilities",
      "src/utils.js",
      "function add(a, b) { return a + b; }",
      "7) Kod: main entry",
      "src/index.js",
      "const app = require('./app');",
    ].join("\n");

    const result = parser.parseChat(input);

    // Commentary should not appear in config.json content
    const config = result.detectedFiles.find(f => f.filename === "config.json");
    expect(config.content).toContain('"port": 3000');
    expect(config.content).not.toContain("This file configures");

    // Group headers should not appear in file content
    const utils = result.detectedFiles.find(f => f.filename === "src/utils.js");
    expect(utils.content).toContain("function add");
    expect(utils.content).not.toContain("Kod: utilities");

    const index = result.detectedFiles.find(f => f.filename === "src/index.js");
    expect(index.content).toContain("require('./app')");
    expect(index.content).not.toContain("Kod: main entry");
  });
});
