# ChatExtractor v2

An Electron desktop app that extracts code from chat conversations using OpenAI GPT. Adds chunked IPC transport to handle large projects safely.

## Features

- Paste chat conversations containing code blocks
- OpenAI GPT-4.1 extracts code and assigns filenames
- **Chunked IPC transport**: Files split into batches of 5 for safe Electron IPC transfer
- Validates JS files (module.exports check)
- Writes extracted files to `output_project/`

## What's New (vs v1)

- Chunked file transport prevents IPC message size limits from being hit
- 3 IPC channels: `extract-chat`, `extract-chat-chunk`, `extract-chat-finalize`
- Explicit `.env` path resolution with debug logging
- Modules loaded at top level for better performance
- Larger window (1200x900)

## Project Structure

```
├── main.js              Electron main + 3 IPC handlers + chunk buffer
├── preload.js           3 API methods (extractChat, sendChunk, finalize)
├── renderer.js          Chunking logic, sends files in batches of 5
├── index.html           UI: textarea + extract button
├── package.json
├── .env.example         API key template
├── .gitignore
├── LICENSE
├── modules/
│   ├── extractor.js     OpenAI API (GPT-4.1) + debug logging
│   ├── parser.js        Text splitting + code detection
│   ├── validator.js     module.exports check
│   ├── fileWriter.js    File writer (accepts files + outputDir)
│   └── projectBuilder.js Unused — append-mode file writer (dead code)
└── docs/
    ├── RUN.md           Detailed run instructions
    ├── FEATURES.md      Full feature inventory
    └── LIMITATIONS.md   Known issues
```

## Quick Start

### Prerequisites

- Node.js 18+
- npm
- OpenAI API key

### Installation

```bash
git clone <this-repo>
cd <repo-name>
npm install
```

### Configuration

```bash
cp .env.example .env
# Edit .env and add your OpenAI API key
```

### Run

```bash
npm start
```

### Usage

1. Electron window opens (1200x900) with a textarea.
2. Paste a chat conversation with code blocks.
3. Click **"Ekstrahuj kod"**.
4. The app extracts files, chunks them into groups of 5, and writes to disk.
5. Console shows chunk processing logs (`[ENV DEBUG]`, `[MAIN] Otrzymano chunk:`).
6. Alert lists generated filenames.
7. Files in `output_project/`.

## How It Works

```
User input → parser → extractor (OpenAI GPT) → validator
→ [returned to renderer] → chunked (5 files/batch) → sent via IPC
→ main process accumulates chunks → merge → fileWriter → disk
→ alert with file list
```

## Dependencies

| Package | Version | Purpose |
|---|---|---|
| electron | ^31.0.0 | Desktop app runtime |
| openai | ^4.0.0 | OpenAI API client |
| dotenv | ^17.2.3 | Environment variable loading |

## Known Issues

- **Model name `gpt-4.1`**: May not be available. Change in `modules/extractor.js` line 37.
- **Fire-and-forget chunks**: `ipcRenderer.send()` used for chunks — no error feedback if a chunk is lost.
- **Dead code**: `modules/projectBuilder.js` is present but never used.
- **Debug logging**: `[ENV DEBUG]` messages always print to console.
- **No progress indicator**.

See [docs/LIMITATIONS.md](docs/LIMITATIONS.md) for the full list.

## Security

- **Never commit your `.env` file.**
- File paths from LLM are not validated against path traversal.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Use [Conventional Commits](https://www.conventionalcommits.org/)
4. Open a Pull Request
