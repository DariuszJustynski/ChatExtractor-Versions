# Changelog

All notable changes to Chat Extractor are documented here. Format follows [Keep a Changelog](https://keepachangelog.com/).

## [6.0.0] — Wersja 6

**Complete rewrite.** Local-first extraction engine — no API key required for most use cases.

### Added
- Multi-strategy parser (461 lines): fenced code blocks, document-as-file, section-based extraction.
- Context-aware filename detection from preceding lines (backtick, bold, colon, path patterns).
- `modules/classifier.js`: Heuristic content classifier (code/instruction/fulltext/text segments, 249 lines).
- `modules/metalanguage.js`: `create:` instruction parser with three detection modes and heredoc support.
- `modules/reporter.js`: Structured extraction reports with ASCII-art formatting.
- Path traversal protection via `isPathSafe()` in fileWriter.
- Windows filename sanitization (auto-replaces forbidden characters).
- Atomic file writes (crypto-random temp file + rename).
- Professional UI: options checkboxes, spinner, styled reports, help section.
- Input validation and error handling in main process.
- Jest test framework configuration.
- `docs/METALANGUAGE.md` and `docs/ROADMAP_v3.1.md`.

### Changed
- Parser rewritten from 11 to 461 lines with three extraction strategies.
- Extractor rewritten: local-first pipeline, AI is optional fallback.
- Validator rewritten: filters empty content, no more TODO appending.
- FileWriter rewritten: path protection, sanitization, atomic writes.
- Main.js, renderer.js, index.html completely rewritten with professional UI.
- OpenAI dependency now optional (lazy-loaded).
- Window size: 1000x800.

### Removed
- Mandatory API key requirement.
- `module.exports` TODO appending.

---

## [5.0.0] — Wersja 5

Custom output folder selection and Windows installer build.

### Added
- Native OS folder picker via `dialog.showOpenDialog`.
- `select-folder` IPC channel.
- `electron-builder` with Windows NSIS build configuration.
- `npm run build` script for installer creation.
- Folder selection UI with path display.

### Changed
- `fileWriter.writeProject()` accepts optional `customPath` parameter.
- `preload.js` exposes `selectFolder()` method.
- `renderer.js` tracks and passes `selectedFolderPath`.

---

## [4.0.0] — Wersja 4

**Package renamed to `ai-project-generator`.** Paradigm shift from chat extraction to project generation from documentation.

### Added
- Multi-engine pipeline: planner → generator → auditor → fixer (orchestrator.js).
- `engine-planner.js`: LLM-based module decomposition with dependency graph.
- `engine-generator.js`: Per-module code generation with full documentation context.
- `engine-auditor.js`: JS syntax validation via `new Function()`, JSON via `JSON.parse()`.
- `engine-fixer.js`: LLM-powered auto-fix for broken files.
- `engine-refiner.js`: Consistency checker (implemented but not wired into pipeline).
- `stable-openai.js`: Centralized LLM client with 3-retry logic, JSON sanitization (code fences, BOM, unicode), JSON extraction, and LLM-powered JSON repair.
- `file-system.js`: Atomic file writes (temp + rename), recursive dir creation, build cleanup.
- `log-core.js`: Structured JSON logging (build.json, audit.json, fixes.json) + raw LLM response dumps.
- `dependency-scanner.js`: Extracts `require()`/`import` statements from generated files.
- `link-validator.js`: Extracts Express route definitions.
- Pause/resume support via orchestrator.
- Live log streaming from main process to renderer.
- Audit viewer dialog (analyzer-dialog.html).
- `electron-builder` for packaging (pack + dist scripts).
- `uuid` dependency for unique identifiers.

### Changed
- Input is now project documentation, not chat text.
- Directory structure: `app/backend/` + `app/frontend/`.
- No more chunked IPC transport. Files written directly by backend.
- Window size: 1280x900.

### Removed
- Chunk-based IPC transport (extract-chat-chunk, extract-chat-finalize channels).
- Parser module (documentation is sent directly to planner).
- Validator module (replaced by auditor + fixer).

---

## [3.0.0] — Wersja 3

Major restructure with modular directory layout and UI enhancements.

### Added
- Directory-based module organization: `main/`, `parser/`, `worker/`, `renderer/`, `utils/`.
- `main/appState.js`: Dedicated state management for chunk accumulation.
- `worker/tokenizer.js`: Token count estimation (text.length / 4).
- `renderer/progressBar.js`: Visual progress bar during chunk transmission.
- `renderer/previewModal.js`: Click file to preview content in modal.
- `renderer/ui.css`: Dark theme with green (#4ade80) accent.
- `utils/chunker.js`: Reusable array chunking utility.
- `utils/jsonTransport.js`: Safe JSON encode/decode for IPC.
- `utils/safeFs.js`: fs-extra based filesystem wrapper.
- `fs-extra` dependency.

### Changed
- Entry point moved to `main/main.js`.
- OpenAI model changed from `gpt-4.1` to `gpt-4.1-mini`.
- Prompt changed: now asks LLM to generate project structure (not just extract code blocks).
- Temperature (0.2) and max_tokens (5000) set explicitly on API calls.
- Parser rewritten: removes null bytes, normalizes code blocks (returns string, not structured object).
- Electron upgraded to ^39.2.3, OpenAI to ^4.104.0.
- Window size: 1300x900.

---

## [2.0.0] — Wersja 2

Chunked IPC transport layer added over v1 architecture.

### Added
- Chunked file transport: files split into groups of 5 in renderer, sent via IPC.
- `chunkBuffer` array in main.js for accumulating chunks.
- 2 new IPC channels: `extract-chat-chunk` (send), `extract-chat-finalize` (invoke).
- Preload exposes 3 API methods: `extractChat`, `sendChunk`, `finalize`.
- Explicit `.env` path resolution in extractor.js using `path.join(__dirname, "..", ".env")`.
- Debug logging for ENV loading (`[ENV DEBUG]` messages).
- `modules/projectBuilder.js` (present but unused — dead code).

### Changed
- Modules loaded at top-level in main.js (were loaded inside handler in v1).
- `fileWriter.writeFiles()` now accepts `(files, outputDir)` params (was `writeProject(validated)`).
- Window size: 1200x900 (was 1100x800).

---

## [1.0.0] — Wersja 1

Initial prototype.

### Added
- Electron desktop app with textarea input and "Ekstrahuj kod" button.
- `modules/parser.js`: Splits chat text into lines, marks triple-backtick lines as code.
- `modules/extractor.js`: Sends parsed chat to OpenAI GPT-4.1. Returns `{ files, todo }` JSON.
- `modules/validator.js`: Adds `module.exports` TODO comment to JS files lacking it.
- `modules/fileWriter.js`: Writes extracted files to `output_project/` with recursive directory creation.
- `preload.js`: Context bridge for secure IPC.
- `.env` + `dotenv` for API key management.
- `.gitignore` for node_modules, .env, output_project.
