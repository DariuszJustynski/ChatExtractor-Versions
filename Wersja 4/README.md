# AI Project Generator — Wersja 4 (v4.0.0)

Multi-engine Electron app that generates entire software projects from documentation using OpenAI GPT. A paradigm shift from chat extraction (v1-v3) to project generation.

## What It Does

1. User pastes project documentation (requirements, specs), clicks "GENERUJ PROJEKT".
2. **Planner** decomposes docs into modules with dependency graph.
3. **Generator** creates source code for each module (one LLM call per module).
4. **Auditor** validates syntax of all generated JS/JSON files.
5. **Fixer** sends broken files back to LLM for auto-repair.
6. Files written to `project-output/` with structured logging.
7. User can view real-time logs and audit results.

## Changes from Wersja 3

- **Renamed**: `ai-project-generator` (was `chat-extractor`).
- **New paradigm**: Generates projects from docs, not extracting code from chats.
- **Multi-engine pipeline**: orchestrator → planner → generator → auditor → fixer.
- **Robust LLM client** (`stable-openai.js`): 3 retries, JSON sanitization, JSON extraction, LLM-powered JSON repair.
- **Structured logging**: `build.json`, `audit.json`, `fixes.json`, raw LLM response dumps.
- **Atomic file writes**: Temp file + rename pattern.
- **Pause/resume**: Stop generation mid-process.
- **Live log streaming**: Real-time log display in UI.
- **Audit viewer**: Dialog to inspect validation results.
- **Packaging**: `electron-builder` support (`pack`, `dist` scripts).
- **New dependencies**: `uuid`, `electron-builder`.
- **No more chunking**: Files written directly by backend.

## Project Structure

```
ChatExtractor v4/
├── app/
│   ├── main.js                  Electron main, IPC handlers
│   ├── preload.js               IPC bridge
│   ├── .env                     API key config
│   ├── package.json
│   ├── frontend/
│   │   ├── index.html           Main UI
│   │   ├── index.js             UI controller
│   │   ├── styles.css           Dark theme
│   │   └── analyzer-dialog.html Audit viewer
│   └── backend/
│       ├── orchestrator.js      Pipeline controller
│       ├── engine-planner.js    Module decomposition (LLM)
│       ├── engine-generator.js  Code generation (LLM)
│       ├── engine-auditor.js    Syntax validation
│       ├── engine-fixer.js      Auto-fix errors (LLM)
│       ├── engine-refiner.js    Consistency check (UNUSED)
│       ├── stable-openai.js     Robust LLM client
│       ├── file-system.js       Atomic file I/O
│       ├── log-core.js          Structured logging
│       ├── dependency-scanner.js Import analysis
│       └── link-validator.js    Route extraction
└── project-output/
    └── logs/                    Build, audit, fix logs + raw dumps
```

## Quick Start

```bash
cd "Wersja 4/ChatExtractor v4/app"
npm install
# Set OPENAI_API_KEY in .env
npm start
```

## Known Issues

See [docs/LIMITATIONS.md](ChatExtractor%20v4/docs/LIMITATIONS.md).
