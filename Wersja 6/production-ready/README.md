# ChatExtractor v6

Electron desktop app that extracts code and files from LLM chat conversations. Features local-first deterministic extraction with optional AI fallback.

**What's new in v6:** Complete rewrite with local-first extraction, metalanguage support, content classification, path traversal protection, atomic writes, and professional UI with live reporting.

## Features

- **Local-first extraction** — no API key needed for most use cases
- Three extraction strategies: fenced code blocks, document-as-file, section-based
- **Metalanguage** — `create:` instruction syntax for explicit file declarations
- **AI Mode** — optional OpenAI GPT-4.1 fallback when local finds nothing
- **Content classifier** — heuristic segmentation into code/instruction/fulltext/text
- **Path traversal protection** — rejects malicious paths like `../../etc/passwd`
- **Atomic file writes** — temp file + rename pattern prevents corruption
- **Windows filename sanitization** — auto-replaces forbidden characters
- Professional UI with options checkboxes, spinner, and styled extraction reports
- Custom output folder selection via native dialog
- Comprehensive test suite (Jest)

## Quick Start

```bash
# Install dependencies
npm install

# Run the app (no API key needed for local mode)
npm start

# Optional: enable AI fallback
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY
```

## Testing

```bash
npm test
npm run test:watch
```

## Architecture

```
main.js              — Electron main process (IPC, input validation, error handling)
preload.js           — Context bridge (extractChat with options, selectFolder)
renderer.js          — UI logic (spinner, report display, options)
index.html           — Professional UI with help section
modules/
  parser.js          — Multi-strategy code block extraction (461 lines)
  extractor.js       — Extraction pipeline orchestrator (local + AI)
  classifier.js      — Heuristic content classifier
  metalanguage.js    — create: instruction parser (3 detection modes)
  validator.js       — Content validation and filtering
  fileWriter.js      — Safe file writer (path protection, atomic writes)
  reporter.js        — Human-readable extraction reports
docs/
  METALANGUAGE.md    — Metalanguage syntax reference
  ROADMAP_v3.1.md    — Enhancement roadmap for next version
```

## Metalanguage

Enable the "Metalanguage" checkbox to use `create:` instructions:

```
[CHATEXTRACTOR_INSTRUCTIONS]
create: src/index.js
create: src/utils/helpers.js
create: README.md <<EOF
# My Project
Description here.
EOF
[/CHATEXTRACTOR_INSTRUCTIONS]
```

See [docs/METALANGUAGE.md](docs/METALANGUAGE.md) for full syntax reference.

## Requirements

- Node.js 18+
- Electron 31+
- OpenAI API key (optional — only for AI Mode)

## License

MIT
