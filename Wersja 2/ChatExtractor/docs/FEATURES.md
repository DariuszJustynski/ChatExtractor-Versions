# Features — Wersja 2

## Input
- Textarea input for pasting chat conversations.
- Polish UI language.

## Processing
- **Parser** (`modules/parser.js`): Same as v1. Splits text into lines, marks triple-backtick lines.
- **Extractor** (`modules/extractor.js`): OpenAI GPT-4.1 API call. Same prompt as v1. Added explicit `.env` path resolution using `path.join(__dirname, "..", ".env")` and debug logging.
- **Validator** (`modules/validator.js`): Same as v1. Adds `module.exports` TODO to JS files.

## Output
- **Chunked transport**: Files returned to renderer, split into groups of 5, sent back to main via IPC.
- **Chunk accumulation**: Main process stores chunks in `chunkBuffer` array.
- **Merge + write**: On finalize, chunks merged into single object, written to `output_project/`.
- Alert popup listing generated filenames.

## UX
- Single-button interface ("Ekstrahuj kod").
- Electron desktop app (1200x900 window).
- 3 IPC channels: `extract-chat`, `extract-chat-chunk`, `extract-chat-finalize`.
- Context-isolated IPC via preload script with 3 methods.

## Persistence
- Output files in `output_project/`. Overwritten on each run.
- `chunkBuffer` reset after finalization.

## Integrations
- OpenAI API (GPT-4.1) via `openai` package.
- `dotenv` with explicit path configuration.

## Dead Code
- `modules/projectBuilder.js`: Present but never imported or called. Contains append-mode file writing logic.
