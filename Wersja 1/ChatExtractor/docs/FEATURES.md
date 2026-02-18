# Features — Wersja 1

## Input
- Textarea input for pasting chat conversations
- Polish UI language ("Wklej treść czatu tutaj...")

## Processing
- **Parser** (`modules/parser.js`): Splits text into lines, identifies lines containing triple backticks as code markers. Returns object with `raw` text and `messages` array.
- **Extractor** (`modules/extractor.js`): Sends parsed chat to OpenAI GPT-4.1. Prompt asks LLM to extract code blocks and assign to filenames. Expects JSON response: `{ "files": { "filename": "code" }, "todo": [] }`.
- **Validator** (`modules/validator.js`): Checks each JS file for `module.exports`. If missing, appends a TODO comment.

## Output
- Files written to `output_project/` directory relative to `modules/` folder.
- Recursive directory creation for nested file paths.
- UTF-8 encoding for all files.
- Alert popup listing generated filenames.

## UX
- Single-button interface ("Ekstrahuj kod").
- Electron desktop app (1100x800 window).
- Context-isolated IPC via preload script.

## Persistence
- Output files persist in `output_project/` until manually deleted or overwritten by next run.

## Integrations
- OpenAI API (GPT-4.1 model) via `openai` npm package.
- Environment variable loading via `dotenv`.
