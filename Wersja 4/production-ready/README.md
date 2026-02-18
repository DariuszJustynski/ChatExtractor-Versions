# AI Project Generator v4.0.0

A multi-engine Electron desktop app that generates entire software projects from documentation using OpenAI GPT. Features a pipeline architecture: Plan → Generate → Audit → Fix.

## Features

- Paste project documentation → AI generates a complete project
- **Multi-engine pipeline**: Planner → Generator → Auditor → Fixer
- **Module decomposition**: LLM plans modular architecture with dependency graph
- **Per-module code generation**: Separate LLM call for each module
- **Syntax auditing**: Validates generated JS and JSON files
- **Auto-fix**: Sends broken files back to LLM for repair
- **Robust LLM client**: 3 retries, JSON sanitization, LLM-powered JSON repair
- **Atomic file writes**: Temp file + rename pattern prevents corruption
- **Structured logging**: Build events, audit results, fix records, raw LLM dumps
- **Pause/resume**: Stop generation mid-process
- **Live log streaming**: Real-time log display in UI
- **Audit viewer**: Inspect validation results

## What's New (vs v3)

- **Paradigm shift**: Generates projects from documentation, not chat extraction
- **Renamed** to `ai-project-generator`
- **Multi-step pipeline**: orchestrator → planner → generator → auditor → fixer
- **`stable-openai.js`**: Centralized LLM wrapper with retry, sanitization, JSON repair
- **Atomic writes** + project cleanup before new generation
- **Structured JSON logging** (build/audit/fixes + raw response dumps)
- **Pause/resume** and **live log streaming**
- **Audit viewer dialog**
- **`electron-builder`** for packaging (pack + dist)
- No more chunked IPC — files written directly by backend
- Dependencies added: `uuid`, `electron-builder`

## Project Structure

```
├── .env.example              API key template
├── .gitignore
├── LICENSE
├── app/
│   ├── main.js               Electron main + IPC handlers
│   ├── preload.js            IPC bridge
│   ├── package.json          Dependencies & scripts
│   ├── frontend/
│   │   ├── index.html        Main UI (dark theme)
│   │   ├── index.js          UI controller (log display, buttons)
│   │   ├── styles.css        Dark theme styles
│   │   └── analyzer-dialog.html  Audit results viewer
│   └── backend/
│       ├── orchestrator.js   Pipeline controller (plan→gen→audit→fix)
│       ├── engine-planner.js Module decomposition (LLM)
│       ├── engine-generator.js  Code generation per module (LLM)
│       ├── engine-auditor.js Syntax validation (JS/JSON)
│       ├── engine-fixer.js   Auto-fix errors (LLM)
│       ├── engine-refiner.js Consistency checker (implemented, unused)
│       ├── stable-openai.js  Robust LLM client (retry + JSON repair)
│       ├── file-system.js    Atomic file I/O
│       ├── log-core.js       Structured JSON logging
│       ├── dependency-scanner.js  Import/require analysis
│       └── link-validator.js Express route extraction
└── docs/
    ├── RUN.md                Detailed run instructions
    ├── FEATURES.md            Full feature inventory
    └── LIMITATIONS.md         Known issues
```

## Quick Start

### Prerequisites

- Node.js 18+
- npm
- OpenAI API key with sufficient credits (multiple LLM calls per generation)

### Installation

```bash
git clone <this-repo>
cd <repo-name>/app
npm install
```

### Configuration

```bash
cp ../.env.example .env
# Edit .env and add your OpenAI API key
```

### Run

```bash
# Development
npm start

# Build portable package
npm run pack

# Build installer
npm run dist
```

### Usage

1. Dark-themed Electron window opens (1280x900).
2. Paste **project documentation** (requirements, specs, API definitions) into the textarea.
3. Click **"GENERUJ PROJEKT"**.
4. Watch live logs stream through the pipeline stages:
   - `[PLANNER]` — analyzing documentation, creating module plan
   - `[GEN]` — generating code per module
   - `[AUDIT]` — validating syntax
   - `[FIX]` — auto-fixing broken files
5. Click **"PAUZA"** to stop mid-generation.
6. Click **"ANALIZUJ AUDYT"** to view syntax validation results.
7. Generated files in `project-output/`.
8. Logs in `project-output/logs/`.

## Pipeline Architecture

```
Documentation input
    ↓
┌─────────────┐
│   Planner   │  → Module plan with dependency graph
└──────┬──────┘
       ↓
┌─────────────┐
│  Generator  │  → Source code per module (written to disk)
└──────┬──────┘
       ↓
┌─────────────┐
│   Auditor   │  → Syntax validation (JS via new Function(), JSON via parse)
└──────┬──────┘
       ↓
┌─────────────┐
│    Fixer    │  → LLM-powered auto-repair of broken files
└─────────────┘
```

## Dependencies

| Package | Version | Purpose |
|---|---|---|
| electron | ^31.0.0 | Desktop app runtime |
| openai | ^4.0.0 | OpenAI API client |
| dotenv | ^16.3.1 | Environment variable loading |
| fs-extra | ^11.2.0 | Enhanced filesystem operations |
| uuid | ^9.0.1 | Unique identifiers for logging |
| electron-builder | ^24.6.4 | Packaging (dev dependency) |

## Known Issues

- **Model `gpt-4.1-mini`**: May need changing to `gpt-4o-mini` or similar. Affects `engine-planner.js`, `engine-generator.js`, `stable-openai.js`.
- **Unused refiner**: `engine-refiner.js` is implemented but not wired into the pipeline.
- **Naive JSON extraction**: Finds first `{` to last `}` — can fail with complex responses.
- **No rate limiting**: Multiple sequential LLM calls with no backoff or cost tracking.
- **Non-ASCII stripping**: Sanitizer removes all non-ASCII characters (breaks non-English content).
- **Electron in runtime deps**: Listed in `dependencies` instead of `devDependencies`.

See [docs/LIMITATIONS.md](docs/LIMITATIONS.md) for the full list.

## Security

- **Never commit your `.env` file.**
- LLM-returned file paths are not validated against path traversal.
- No input size limits — large documentation could cause high API costs.
- Raw LLM responses are logged to disk (may contain sensitive data).

## Contributing

1. Fork the repository
2. Create a feature branch
3. Use [Conventional Commits](https://www.conventionalcommits.org/)
4. Open a Pull Request
