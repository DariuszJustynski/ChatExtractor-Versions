# Features — Wersja 3

## Input
- Textarea input for pasting chat conversations.
- Polish UI language.
- Dark-themed interface with green accent (#4ade80).

## Processing
- **Parser** (`parser/parser.js`): Removes null bytes, normalizes code blocks. Returns cleaned text string (not structured object like v1-v2).
- **Extractor** (`worker/extractor.js`): OpenAI GPT-4.1-mini API call. New prompt asks LLM to generate project structure from chat. Temperature 0.2, max_tokens 5000. Returns `{ "files": { "path": "content" } }`.
- **Validator** (`worker/validator.js`): Checks JS files for `module.exports`, handles empty files (adds placeholder comment).
- **Tokenizer** (`worker/tokenizer.js`): Estimates token count as `text.length / 4`. Used for logging, not for truncation.

## Output
- **Chunked IPC transport**: Files split into groups of 5 via `utils/chunker.js`.
- **JSON transport**: Safe encode/decode via `utils/jsonTransport.js`.
- **State management**: Chunks accumulated in `main/appState.js` (dedicated state module).
- **File writing**: Via `main/fileWriter.js`, using `fs-extra` through `utils/safeFs.js`.
- Files written to `output_project/`.

## UX
- **Progress bar** (`renderer/progressBar.js`): Shows percentage of chunks transmitted.
- **File preview modal** (`renderer/previewModal.js`): Click file in list to view content.
- **Dark theme** (`renderer/ui.css`): Black background, green accent.
- **File list**: Interactive list of generated files below input area.
- Electron desktop app (1300x900 window).

## Persistence
- Output files in `output_project/`. Overwritten on each run.
- `appState` reset after finalization.

## Integrations
- OpenAI API (GPT-4.1-mini) via `openai` ^4.104.0.
- `dotenv` for API key.
- `fs-extra` for enhanced file operations.
