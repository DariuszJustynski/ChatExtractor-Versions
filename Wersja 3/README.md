# Chat Extractor — Wersja 3 (v3.0.0)

Modular Electron app for extracting project structures from chat conversations. Adds dark UI theme, progress bar, file preview modal, and organized directory layout.

## What It Does

1. User pastes chat text, clicks "Ekstrakcja".
2. Text cleaned (null bytes, code block normalization) → sent to OpenAI GPT-4.1-mini.
3. LLM generates project file structure as JSON.
4. Files validated (module.exports check, empty file handling).
5. Files chunked (5 per chunk) → sent to main process via IPC.
6. Progress bar updates as chunks are transmitted.
7. Main process merges chunks → writes to `output_project/`.
8. File list displayed. Clicking a file opens preview modal.

## Changes from Wersja 2

- **Directory-based organization**: `main/`, `parser/`, `worker/`, `renderer/`, `utils/`.
- **New UI**: Dark theme, progress bar (`progressBar.js`), preview modal (`previewModal.js`), external CSS (`ui.css`).
- **State management**: Dedicated `appState.js` replaces raw chunk array.
- **New utilities**: `chunker.js`, `jsonTransport.js`, `safeFs.js`.
- **Token estimation**: `tokenizer.js` (text length / 4).
- **Model changed**: `gpt-4.1-mini` (was `gpt-4.1`).
- **Prompt changed**: Generates project structure, not just code blocks.
- **API params**: Temperature 0.2, max_tokens 5000.
- **Dependencies upgraded**: Electron ^39.2.3, OpenAI ^4.104.0. Added `fs-extra`.

## Project Structure

```
ChatExtractor v3/
├── preload.js              IPC bridge
├── .env                    API key config
├── package.json
├── main/
│   ├── main.js             Electron main, 3 IPC handlers
│   ├── appState.js         Chunk accumulation state
│   └── fileWriter.js       File I/O
├── parser/
│   └── parser.js           Text cleanup
├── worker/
│   ├── extractor.js        OpenAI API (gpt-4.1-mini)
│   ├── validator.js        Module exports + empty file check
│   └── tokenizer.js        Token estimation
├── renderer/
│   ├── index.html          UI layout
│   ├── renderer.js         Event handling + chunking
│   ├── progressBar.js      Progress bar component
│   ├── previewModal.js     File preview modal
│   └── ui.css              Dark theme styles
└── utils/
    ├── chunker.js           Array chunking utility
    ├── jsonTransport.js     Safe JSON encode/decode
    └── safeFs.js            fs-extra wrapper
```

## Quick Start

```bash
cd "Wersja 3/ChatExtractor v3"
npm install
# Set OPENAI_API_KEY in .env
npm start
```

## Known Issues

See [docs/LIMITATIONS.md](ChatExtractor%20v3/docs/LIMITATIONS.md).
