# Versions

## Wersja 1 — v1.0.0 (Minimal Prototype)

**Package name:** `chat-extractor`
**Subfolder:** `Wersja 1/ChatExtractor/`
**Entry point:** `main.js`

A minimal Electron app with a textarea input. User pastes chat text, clicks "Ekstrahuj kod", and the app sends the text to OpenAI GPT-4.1 to extract code blocks. Extracted files are written to `output_project/`.

**Architecture:** Flat `modules/` directory with 4 modules (parser, extractor, validator, fileWriter). Single IPC round-trip. File writing in main process.

**Key files:**
- `main.js` — Electron main process, IPC handler, orchestrates pipeline
- `renderer.js` — button click handler, displays result alert
- `modules/extractor.js` — OpenAI API call (gpt-4.1)
- `modules/parser.js` — splits text into lines, marks code blocks
- `modules/validator.js` — adds `module.exports` TODO to JS files
- `modules/fileWriter.js` — writes files to disk

**Docs:** [`Wersja 1/README.md`](../Wersja%201/README.md)

---

## Wersja 2 — Chunked IPC

**Package name:** `chat-extractor`
**Subfolder:** `Wersja 2/ChatExtractor/`
**Entry point:** `main.js`

Same concept as v1, but adds a chunking layer: after LLM extraction, files are sent back to renderer, chunked into groups of 5, and sent to main process piece by piece to avoid IPC size limits.

**Changes from v1:**
- Added chunk buffer system in main.js
- Added 2 new IPC channels (chunk + finalize)
- Added explicit `.env` path resolution with debug logging
- Added `projectBuilder.js` module (unused dead code)
- Window size increased to 1200x900
- Modules loaded at top level instead of inside handler

**Key files (new/changed):**
- `main.js` — chunk buffer, 3 IPC handlers
- `renderer.js` — chunking logic, sends files in batches of 5
- `preload.js` — 3 API methods (extractChat, sendChunk, finalize)
- `modules/projectBuilder.js` — unused, append-mode file writer

**Docs:** [`Wersja 2/README.md`](../Wersja%202/README.md)

---

## Wersja 3 — v3.0.0 (Modular + UI)

**Package name:** `chat-extractor-v3`
**Subfolder:** `Wersja 3/ChatExtractor v3/`
**Entry point:** `main/main.js`

Major restructure. Code organized into directories (`main/`, `parser/`, `worker/`, `renderer/`, `utils/`). Added progress bar, file preview modal, dark theme, token estimation, JSON transport, and safe filesystem utilities.

**Changes from v2:**
- Directory-based module organization
- Dedicated `appState.js` replaces raw chunk buffer
- New UI components: `progressBar.js`, `previewModal.js`, `ui.css`
- Dark theme with green accent
- `utils/chunker.js`, `utils/jsonTransport.js`, `utils/safeFs.js`
- `worker/tokenizer.js` for token estimation
- Model changed to `gpt-4.1-mini`
- Prompt changed: generates project structure, not just code blocks
- Temperature (0.2) and max_tokens (5000) set explicitly
- Window size increased to 1300x900
- Electron upgraded to ^39.2.3, OpenAI to ^4.104.0
- Added `fs-extra` dependency

**Key files (new):**
- `main/appState.js` — state management for chunk accumulation
- `worker/tokenizer.js` — token count estimation
- `renderer/progressBar.js` — progress bar UI component
- `renderer/previewModal.js` — file preview modal
- `utils/chunker.js` — array chunking utility
- `utils/jsonTransport.js` — safe JSON encode/decode
- `utils/safeFs.js` — fs-extra wrapper

**Docs:** [`Wersja 3/README.md`](../Wersja%203/README.md)

---

## Wersja 4 — v4.0.0 (Multi-Engine Generator)

**Package name:** `ai-project-generator`
**Subfolder:** `Wersja 4/ChatExtractor v4/app/`
**Entry point:** `main.js`

Paradigm shift. No longer extracts code from chats — generates entire projects from documentation. Multi-step pipeline: Plan modules → Generate code per module → Audit syntax → Auto-fix errors. Centralized LLM wrapper with retry, JSON repair, and raw logging.

**Changes from v3:**
- Renamed to "ai-project-generator"
- `app/backend/` + `app/frontend/` directory structure
- New pipeline: orchestrator → planner → generator → auditor → fixer
- `stable-openai.js`: centralized LLM client (3 retries, sanitization, JSON extraction, LLM JSON repair)
- `engine-planner.js`: decomposes docs into module plan with dependency graph
- `engine-generator.js`: generates code per module
- `engine-auditor.js`: syntax validation via `new Function()` / `JSON.parse()`
- `engine-fixer.js`: LLM-powered error correction
- `engine-refiner.js`: consistency checker (implemented but not called)
- `dependency-scanner.js`: import/require analysis
- `link-validator.js`: Express route extraction
- `file-system.js`: atomic writes, project cleanup
- `log-core.js`: structured JSON logging
- Pause/resume support
- Live log streaming to renderer
- Audit viewer dialog
- `electron-builder` for packaging
- `uuid` dependency added
- No more chunking system (files written directly by backend)
- Window: 1280x900

**Key files (new):**
- `app/backend/orchestrator.js` — pipeline controller
- `app/backend/stable-openai.js` — robust LLM client
- `app/backend/engine-planner.js` — module decomposition
- `app/backend/engine-generator.js` — code generation
- `app/backend/engine-auditor.js` — syntax validation
- `app/backend/engine-fixer.js` — auto-fix
- `app/backend/log-core.js` — structured logging
- `app/backend/file-system.js` — atomic file I/O
- `app/frontend/analyzer-dialog.html` — audit viewer

**Docs:** [`Wersja 4/README.md`](../Wersja%204/README.md)

---

## Wersja 5 — Custom Output Folder + Installer

**Package name:** `chat-extractor`
**Subfolder:** `Wersja 5/production-ready/`
**Entry point:** `main.js`

Same extraction pipeline as v1 (OpenAI GPT-4.1), but adds custom output folder selection via native OS dialog and electron-builder for creating Windows installers.

**Changes from v1:**
- Native folder picker dialog via `dialog.showOpenDialog`
- New `select-folder` IPC channel
- `fileWriter.writeProject()` accepts optional `customPath` parameter
- `preload.js` exposes `selectFolder()` method
- `renderer.js` tracks `selectedFolderPath` and passes it to extraction
- `electron-builder` devDependency with Windows NSIS build configuration
- `npm run build` script for creating installer
- Folder selection UI section with "Wybierz folder docelowy" button
- Window: 1100x800 (same as v1)

**Key files (new/changed):**
- `main.js` — adds `select-folder` IPC handler with `dialog.showOpenDialog`
- `preload.js` — exposes `selectFolder()` alongside `extractChat(text, outputPath)`
- `renderer.js` — folder selection UI logic, passes custom path to extraction
- `index.html` — adds folder selection section with button and path display
- `modules/fileWriter.js` — `writeProject(project, customPath = null)`

**Docs:** [`Wersja 5/production-ready/README.md`](../Wersja%205/production-ready/README.md)

---

## Wersja 6 — Local-First Extraction Engine (Complete Rewrite)

**Package name:** `chat-extractor`
**Subfolder:** `Wersja 6/production-ready/`
**Entry point:** `main.js`

Complete rewrite that shifts from API-dependent to local-first extraction. The OpenAI API is now optional, used only as a fallback when local extraction finds nothing. Adds metalanguage support, content classification, path traversal protection, atomic writes, and a comprehensive test suite.

**Changes from v5:**
- Parser completely rewritten: 11 lines → 461 lines with three strategies (fenced code blocks, document-as-file, section-based)
- Context-aware filename detection from preceding lines using regex patterns
- 3 new modules: `classifier.js` (249 lines), `metalanguage.js` (117 lines), `reporter.js` (122 lines)
- Extractor rewritten: local-first pipeline, AI as optional fallback
- Validator rewritten: filters empty content, returns `{ files, warnings }` (no more TODO appending)
- FileWriter rewritten: path traversal protection, Windows filename sanitization, atomic writes, detailed reports
- Main.js rewritten: input validation, error handling, options passthrough, reporter integration
- Renderer.js rewritten: spinner, report display, options checkboxes
- Index.html completely rewritten: professional UI with CSS styling, help section
- OpenAI dependency now optional (lazy-loaded)
- Jest test framework with configuration
- Window: 1000x800

**Key files (new):**
- `modules/parser.js` — multi-strategy code block extraction (461 lines)
- `modules/classifier.js` — heuristic content classifier (code/instruction/fulltext/text)
- `modules/metalanguage.js` — `create:` instruction parser (3 detection modes, heredoc support)
- `modules/reporter.js` — structured extraction reports with ASCII-art formatting
- `docs/METALANGUAGE.md` — metalanguage syntax reference
- `docs/ROADMAP_v3.1.md` — enhancement roadmap for next version
- `jest.config.js` — test framework configuration

**Docs:** [`Wersja 6/production-ready/README.md`](../Wersja%206/production-ready/README.md)
