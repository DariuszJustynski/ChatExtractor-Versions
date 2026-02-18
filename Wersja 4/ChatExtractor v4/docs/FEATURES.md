# Features — Wersja 4

## Input
- Textarea for pasting project documentation (requirements, specs, API definitions).
- "GENERUJ PROJEKT" button starts generation.
- "ANALIZUJ AUDYT" button opens audit results.
- Pause button stops generation mid-process.
- Polish UI language. Dark theme.

## Processing

### Pipeline Stages (in order)

1. **Planner** (`backend/engine-planner.js`): Sends documentation to LLM. Returns module plan: `{ modules: [{ name, description, files, dependsOn }] }`. Module names normalized to snake_case. Temperature 0.2.

2. **Generator** (`backend/engine-generator.js`): For each module, sends module spec + full documentation to LLM. Returns file contents: `{ files: { "path": "code" } }`. Writes files to disk immediately. Temperature 0.3.

3. **Auditor** (`backend/engine-auditor.js`): Validates syntax of all generated files. JS files tested via `new Function()`. JSON files tested via `JSON.parse()`. Results logged to `audit.json`.

4. **Fixer** (`backend/engine-fixer.js`): For files with syntax errors, sends code + error message back to LLM for repair. Uses deterministic temperature (0). Overwrites fixed files.

5. **Refiner** (`backend/engine-refiner.js`): Analyzes dependencies and missing imports for consistency. **Implemented but not called in the orchestrator pipeline.**

### Robustness
- **Retry logic** (`stable-openai.js`): 3 attempts per LLM call.
- **JSON repair**: Automatic sanitization (removes code fences, BOM, unicode). Extracts JSON from first `{` to last `}`. Falls back to LLM-powered JSON repair.
- **Raw logging**: Every LLM response dumped to `project-output/logs/raw/` for debugging.

## Output
- Files written to `project-output/` with proper directory hierarchy.
- **Atomic writes** (`backend/file-system.js`): Temp file written first, then renamed.
- **Build cleanup**: Previous output deleted before new generation.
- **Structured logs**: `build.json` (generation events), `audit.json` (validation), `fixes.json` (repairs).

## UX
- **Live log streaming**: Logs sent from main process to renderer in real time.
- **Pause/resume**: `orchestrator.setPause()` stops module iteration.
- **Audit viewer**: `analyzer-dialog.html` displays validation JSON.
- Electron desktop app (1280x900 window).

## Dependency Analysis
- **Import scanner** (`backend/dependency-scanner.js`): Extracts `require()` and `import from` statements from generated files.
- **Link validator** (`backend/link-validator.js`): Extracts Express route definitions (`app.get`, `router.post`, etc.).

## Packaging
- `electron-builder` configured for `pack` (portable) and `dist` (installer) scripts.
- `uuid` used for unique identifiers in logs.

## Integrations
- OpenAI API (GPT-4.1-mini) via `openai` ^4.0.0.
- `dotenv` for API key.
- `fs-extra` for file operations.
- `uuid` for unique IDs.
