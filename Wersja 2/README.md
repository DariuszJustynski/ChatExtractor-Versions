# Chat Extractor — Wersja 2

Electron app for extracting code from chat conversations. Adds chunked IPC transport over v1 to handle large file sets.

## What It Does

Same core flow as v1, with an added chunking layer:

1. User pastes chat text, clicks "Ekstrahuj kod".
2. Text parsed → sent to OpenAI GPT-4.1 → files extracted.
3. **New:** Extracted files returned to renderer, split into chunks of 5, sent back to main process via IPC.
4. Main process accumulates chunks, merges, writes to `output_project/`.
5. Alert shows generated filenames.

## Changes from Wersja 1

- Chunked IPC transport (5 files per chunk) to avoid message size limits.
- 3 IPC channels instead of 1 (extract-chat, extract-chat-chunk, extract-chat-finalize).
- Explicit `.env` path resolution with debug logging.
- Modules loaded at file top level (not inside handler).
- Window size increased to 1200x900.
- `projectBuilder.js` module added (unused dead code).

## Project Structure

```
ChatExtractor/
├── main.js              3 IPC handlers (extract, chunk, finalize)
├── preload.js           3 API methods (extractChat, sendChunk, finalize)
├── renderer.js          Chunking logic, sends batches of 5
├── index.html           Textarea + button
├── package.json
├── .env
├── .gitignore
└── modules/
    ├── extractor.js     OpenAI API (gpt-4.1) + debug logging
    ├── parser.js        Same as v1
    ├── validator.js     Same as v1
    ├── fileWriter.js    Now accepts (files, outputDir) params
    └── projectBuilder.js UNUSED — append-mode file writer
```

## Quick Start

```bash
cd "Wersja 2/ChatExtractor"
npm install
# Set OPENAI_API_KEY in .env
npm start
```

## Known Issues

See [docs/LIMITATIONS.md](ChatExtractor/docs/LIMITATIONS.md).
