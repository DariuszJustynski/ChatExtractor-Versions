# ChatExtractor v5

Electron desktop app that extracts code and files from LLM chat conversations using OpenAI GPT-4.1.

**What's new in v5:** Custom output folder selection via native OS dialog.

## Features

- Paste any LLM chat conversation and extract all code blocks
- GPT-4.1 powered extraction with structured JSON output
- **Custom output folder** — choose where files are saved via native folder picker
- Automatic filename detection from context
- Code validation with `module.exports` TODO hints for JS files
- Windows NSIS installer build via electron-builder

## Quick Start

```bash
# Install dependencies
npm install

# Create .env with your API key
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY

# Run the app
npm start
```

## Build Installer

```bash
npm run build
```

Produces a Windows NSIS installer in `dist/`.

## Architecture

```
main.js          — Electron main process (IPC handlers, window)
preload.js       — Context bridge (extractChat, selectFolder)
renderer.js      — UI logic (folder selection, extraction trigger)
index.html       — Single-page UI with folder bar
modules/
  extractor.js   — OpenAI GPT-4.1 extraction pipeline
  parser.js      — Triple-backtick code block detection
  validator.js   — JS validation with TODO appending
  fileWriter.js  — File writer with custom output path support
```

## Requirements

- Node.js 18+
- Electron 31+
- OpenAI API key

## License

MIT
