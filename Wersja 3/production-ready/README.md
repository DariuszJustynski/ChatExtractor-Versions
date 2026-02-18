# ChatExtractor v3.0.0

A modular Electron desktop app that generates project structures from chat conversations using OpenAI GPT. Features a dark theme UI with progress bar and file preview.

## Features

- Paste chat conversations → AI generates project file structure
- OpenAI GPT-4.1-mini with temperature 0.2 and 5000 max tokens
- **Dark theme UI** with green (#4ade80) accent
- **Progress bar** showing chunk transmission percentage
- **File preview modal** — click any generated file to view its contents
- Chunked IPC transport (5 files/batch)
- Token estimation for input sizing
- Modular directory-based architecture

## What's New (vs v2)

- Complete codebase reorganization into `main/`, `parser/`, `worker/`, `renderer/`, `utils/`
- Dark-themed UI with professional styling
- Progress bar updates in real time during chunk transmission
- Click-to-preview modal for generated files
- Model switched from `gpt-4.1` to `gpt-4.1-mini` (faster, cheaper)
- Prompt changed: generates full project structure (not just code extraction)
- API call parameters made explicit (temperature 0.2, max_tokens 5000)
- Dedicated `appState.js` for chunk management
- New utilities: chunker, JSON transport, safe filesystem
- Token estimation for input analysis
- Electron upgraded to ^39.2.3, OpenAI to ^4.104.0
- `fs-extra` dependency added

## Project Structure

```
├── preload.js               IPC bridge (3 methods)
├── package.json
├── .env.example             API key template
├── .gitignore
├── LICENSE
├── main/
│   ├── main.js              Electron main + 3 IPC handlers
│   ├── appState.js          Chunk accumulation state manager
│   └── fileWriter.js        File writer
├── parser/
│   └── parser.js            Text cleanup (null bytes, code blocks)
├── worker/
│   ├── extractor.js         OpenAI API (GPT-4.1-mini)
│   ├── validator.js         module.exports + empty file check
│   └── tokenizer.js         Token count estimation
├── renderer/
│   ├── index.html           UI layout (dark theme)
│   ├── renderer.js          Event handling + chunking
│   ├── progressBar.js       Progress bar component
│   ├── previewModal.js      File preview modal component
│   └── ui.css               Dark theme styles
├── utils/
│   ├── chunker.js           Array chunking utility
│   ├── jsonTransport.js     Safe JSON encode/decode
│   └── safeFs.js            Atomic file write wrapper
└── docs/
    ├── RUN.md               Detailed run instructions
    ├── FEATURES.md           Full feature inventory
    └── LIMITATIONS.md        Known issues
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

1. Dark-themed Electron window opens (1300x900).
2. Paste a chat conversation into the textarea.
3. Click **"Ekstrakcja"**.
4. Progress bar updates as chunks are transmitted.
5. File list appears below the input.
6. **Click any file** to open a preview modal with its contents.
7. Files written to `output_project/`.

## How It Works

```
User input → parser (cleanup) → extractor (OpenAI GPT-4.1-mini)
→ validator (module.exports + empty file check) → [return to renderer]
→ chunked (5/batch) → IPC → appState accumulates → merge → fileWriter
→ file list (clickable) → preview modal
```

## Dependencies

| Package | Version | Purpose |
|---|---|---|
| electron | ^39.2.3 | Desktop app runtime |
| openai | ^4.104.0 | OpenAI API client |
| dotenv | ^16.6.1 | Environment variable loading |
| fs-extra | ^11.3.2 | Enhanced filesystem operations |

## Known Issues

- **Model `gpt-4.1-mini`**: May not be available. Change in `worker/extractor.js` line 29.
- **Duplicate file paths**: If LLM returns the same path twice, later content overwrites earlier.
- **Token estimation**: Uses `text.length / 4` — imprecise but informational only.
- **Preview modal**: Does not show filename in header.
- **Fire-and-forget chunks**: Same as v2.

See [docs/LIMITATIONS.md](docs/LIMITATIONS.md) for the full list.

## Security

- **Never commit your `.env` file.**
- File paths from LLM are not validated.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Use [Conventional Commits](https://www.conventionalcommits.org/)
4. Open a Pull Request
