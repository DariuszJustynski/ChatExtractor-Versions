# Architecture

## Overview

Chat Extractor is an Electron desktop application that uses OpenAI's GPT models to extract code from chat conversations and write structured project files to disk. Over six versions, it evolved from a minimal single-pipeline tool into a local-first extraction engine with metalanguage support, content classification, and security features.

## Cross-Version Architecture Narrative

### v1 — Flat Module Pipeline

```
main.js (Electron main) ──→ parser ──→ extractor (LLM) ──→ validator ──→ fileWriter
   ↑                                                                          ↓
preload.js ←── renderer.js ←── index.html                            output_project/
```

**Structure:** All modules in a flat `modules/` directory. Single IPC channel (`extract-chat`). The main process handles everything synchronously: parse → extract → validate → write → return result.

**Key characteristics:**
- 4 modules, all in `modules/`
- Single IPC round-trip
- File writing happens in main process before returning to renderer
- Window: 1100x800

---

### v2 — Chunked IPC Transport

```
main.js ──→ parser ──→ extractor (LLM) ──→ validator ──→ [returns files to renderer]
   ↑↓                                                              ↓
preload.js ←→ renderer.js                               chunks files (size=5)
   ↑↓                                                              ↓
ipcMain("extract-chat-chunk") ←─── sendChunk() ←──────── per-chunk IPC
ipcMain("extract-chat-finalize") ←── finalize() ←──────── merge + write
```

**Key change:** Files are returned to the renderer after LLM extraction, then chunked (5 files per chunk) and sent back to main process via IPC for writing. This prevents IPC message size limits from being hit with large projects.

**New components:**
- `chunkBuffer` array in main.js for accumulating chunks
- `projectBuilder.js` module (present but unused — dead code)
- 3 IPC channels: `extract-chat`, `extract-chat-chunk`, `extract-chat-finalize`
- Explicit `.env` path resolution with debug logging in extractor.js
- Window: 1200x900

---

### v3 — Modular Architecture with UI Enhancements

```
main/main.js ──→ parser/ ──→ worker/extractor ──→ worker/validator
     ↑↓                                              ↓
  preload.js ←→ renderer/renderer.js          [returns files]
     ↑↓              ↓                              ↓
  appState.js    progressBar.js              utils/chunker.js
     ↑↓          previewModal.js                    ↓
  fileWriter.js      ui.css                  sendChunk (IPC)
     ↓                                              ↓
output_project/                             finalize → merge → write
```

**Key changes:**
- Directory-based module organization: `main/`, `parser/`, `worker/`, `renderer/`, `utils/`
- Dedicated `appState.js` for chunk accumulation (replaces raw array in main.js)
- `utils/chunker.js` — reusable chunk utility
- `utils/jsonTransport.js` — safe JSON encode/decode for IPC
- `utils/safeFs.js` — fs-extra based file operations
- `worker/tokenizer.js` — token estimation (text length / 4)
- `renderer/progressBar.js` — visual progress bar class
- `renderer/previewModal.js` — click file to preview content in modal
- `renderer/ui.css` — dark theme with green (#4ade80) accent
- Model changed from `gpt-4.1` to `gpt-4.1-mini`
- Prompt changed: now asks LLM to generate project structure (not just extract code blocks)
- Temperature (0.2) and max_tokens (5000) added to API calls
- Window: 1300x900

---

### v4 — Multi-Engine Pipeline with Audit/Fix Cycle

```
main.js ──→ orchestrator.js
               ├── engine-planner (LLM) ──→ module plan (JSON)
               ├── engine-generator (LLM) ──→ per-module code generation
               ├── engine-auditor ──→ syntax validation (JS/JSON)
               ├── engine-fixer (LLM) ──→ auto-fix broken files
               └── [engine-refiner (LLM) ──→ unused]
                          ↓
              stable-openai.js (retry + JSON repair)
                          ↓
              file-system.js (atomic writes)
                          ↓
              log-core.js (build.json, audit.json, fixes.json, raw/)
                          ↓
              project-output/
```

**Paradigm shift:** No longer extracts code from chats. Instead, generates entire projects from documentation input. The LLM is used as a planner + code generator + error fixer.

**Key changes:**
- Renamed from "chat-extractor" to "ai-project-generator"
- `app/backend/` and `app/frontend/` directory structure
- Multi-step pipeline: Plan → Generate → Audit → Fix
- `stable-openai.js`: centralized LLM client with 3-retry logic, JSON sanitization (removes code fences, BOM, unicode), JSON extraction (first `{` to last `}`), and LLM-powered JSON repair
- `engine-planner.js`: decomposes docs into modules with dependency graph
- `engine-generator.js`: generates code per module with full docs context
- `engine-auditor.js`: validates JS syntax via `new Function()`, JSON via `JSON.parse()`
- `engine-fixer.js`: sends broken files + error messages back to LLM for repair
- `engine-refiner.js`: implemented but not called in orchestrator pipeline
- `dependency-scanner.js`: extracts `require()`/`import` statements
- `link-validator.js`: extracts Express route definitions
- `file-system.js`: atomic writes (temp file → rename), recursive directory creation
- `log-core.js`: structured JSON logging (build events, audit results, fix records)
- Pause/resume support via `orchestrator.setPause()`
- Live log streaming from main process to renderer via IPC `log` channel
- Audit viewer dialog (`analyzer-dialog.html`)
- `electron-builder` for packaging (scripts: `pack`, `dist`)
- `uuid` dependency for unique identifiers
- Window: 1280x900

---

### v5 — Custom Output Folder + Installer

```
main.js ──→ parser ──→ extractor (LLM) ──→ validator ──→ fileWriter(customPath)
   ↑↓                                                              ↓
preload.js ←→ renderer.js                               selected folder or default
   ↑↓
ipcMain("select-folder") ←── dialog.showOpenDialog
ipcMain("extract-chat") ←── extractChat(text, outputPath)
```

**Key change:** Adds custom output folder selection via native OS dialog. Same v1 extraction pipeline, but the file writer now accepts an optional path parameter.

**New components:**
- `select-folder` IPC channel with `dialog.showOpenDialog`
- `electron-builder` devDependency for Windows NSIS installer
- `npm run build` script for creating installer
- Folder selection UI section with path display
- Window: 1100x800

---

### v6 — Local-First Extraction Engine (Complete Rewrite)

```
main.js ──→ parser.parseChat()
               ├── Fenced code blocks (with filename inference)
               ├── Document-as-file detection
               └── Section-based extraction
                          ↓
            extractor.process()
               ├── Step 1: Code blocks → files map
               ├── Step 2: Detected files → merge
               ├── Step 3: Metalanguage instructions (if enabled)
               └── Step 4: AI fallback (if enabled + local found nothing)
                          ↓
            classifier.classify() ── code/instruction/fulltext/text
                          ↓
            validator.validate() ── filter empty content
                          ↓
            fileWriter.writeProject()
               ├── isPathSafe() — path traversal protection
               ├── sanitizeFilename() — Windows forbidden chars
               └── atomic write (temp + rename)
                          ↓
            reporter.generateReport() → formatReport()
                          ↓
            { status, files, report, reportText } → renderer
```

**Paradigm shift:** Returns to chat extraction (from v4's project generation), but with a completely rewritten local-first engine. No API key required by default — AI is an optional fallback.

**Key changes:**
- Parser rewritten from 11 to 461 lines with three extraction strategies
- 3 new modules: `classifier.js` (249 lines), `metalanguage.js` (117 lines), `reporter.js` (122 lines)
- `metalanguage.js`: `create:` instruction parser with marked blocks, fenced blocks, standalone lines, heredoc support
- `classifier.js`: heuristic content segmentation (code/instruction/fulltext/text)
- `reporter.js`: structured extraction reports with ASCII-art formatting
- Path traversal protection via `isPathSafe()` in fileWriter
- Windows filename sanitization (auto-replaces `< > : " | ? *`)
- Atomic file writes (crypto-random temp + rename)
- Validator rewritten: filters empty content, returns `{ files, warnings }`
- Professional UI: options checkboxes, spinner, styled report, help section
- Input validation and try/catch error handling in main process
- OpenAI lazy-loaded only when AI Mode enabled
- Jest test framework (not included in production-ready)
- Window: 1000x800

## Dependency Evolution

| Dependency | v1 | v2 | v3 | v4 | v5 | v6 |
|---|---|---|---|---|---|---|
| electron | ^31.0.0 | ^31.0.0 | ^39.2.3 | ^31.0.0 | ^31.0.0 | ^31.0.0 |
| openai | ^4.0.0 | ^4.0.0 | ^4.104.0 | ^4.0.0 | ^4.0.0 | ^4.0.0 |
| dotenv | ^17.2.3 | ^17.2.3 | ^16.6.1 | ^16.3.1 | ^17.2.3 | ^17.2.3 |
| fs-extra | — | — | ^11.3.2 | ^11.2.0 | — | — |
| uuid | — | — | — | ^9.0.1 | — | — |
| electron-builder | — | — | — | ^24.6.4 | ^26.0.12 | — |
| jest | — | — | — | — | — | ^30.2.0 (dev) |

## Model Usage

| Version | Model | Temperature | Max Tokens |
|---|---|---|---|
| v1 | gpt-4.1 | default | default |
| v2 | gpt-4.1 | default | default |
| v3 | gpt-4.1-mini | 0.2 | 5000 |
| v4 (planner) | gpt-4.1-mini | 0.2 | default |
| v4 (generator) | gpt-4.1-mini | 0.3 | default |
| v4 (fixer) | gpt-4.1-mini | 0 | default |
| v4 (JSON repair) | gpt-4.1-mini | 0 | default |
| v5 | gpt-4.1 | default | default |
| v6 (AI fallback) | gpt-4.1 | default | default |

## IPC Channel Evolution

| Channel | v1 | v2 | v3 | v4 | v5 | v6 |
|---|---|---|---|---|---|---|
| `extract-chat` | invoke | invoke | invoke | — | invoke | invoke |
| `extract-chat-chunk` | — | on (send) | on (send) | — | — | — |
| `extract-chat-finalize` | — | invoke | invoke | — | — | — |
| `select-folder` | — | — | — | — | invoke | invoke |
| `start-generation` | — | — | — | invoke | — | — |
| `pause-generation` | — | — | — | invoke | — | — |
| `read-audit` | — | — | — | invoke | — | — |
| `log` (main→renderer) | — | — | — | send | — | — |
| `generation-finished` | — | — | — | send | — | — |
