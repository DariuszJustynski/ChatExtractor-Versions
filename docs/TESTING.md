# Testing

No version includes automated tests. This document provides manual smoke test procedures per version and a recommended future test strategy.

## Prerequisites (All Versions)

- Node.js 18+ installed
- `npm install` run inside the version's project folder
- A valid OpenAI API key set in the `.env` file

## Smoke Tests

### Wersja 1

**Location:** `Wersja 1/ChatExtractor/`

1. Run `npm start` inside the project folder.
2. **Expected:** Electron window opens (1100x800) with textarea and "Ekstrahuj kod" button.
3. Paste sample chat text containing code blocks (e.g., a JavaScript function inside triple backticks).
4. Click "Ekstrahuj kod".
5. **Expected (if model name were valid):** Alert showing list of extracted filenames. Files appear in `output_project/`.
6. **Actual:** API call will fail because model `gpt-4.1` may not resolve for your API key. To test, change model in `modules/extractor.js` line 20 to a valid model (e.g., `gpt-4o`).

**Verify:**
- Window opens without crash
- Textarea accepts input
- Button triggers handler (check DevTools console for errors)

### Wersja 2

**Location:** `Wersja 2/ChatExtractor/`

1. Run `npm start`.
2. **Expected:** Electron window (1200x900) with textarea and button.
3. Check DevTools console for `[ENV DEBUG]` messages confirming .env loaded.
4. Paste chat text, click "Ekstrahuj kod".
5. **Expected (if model valid):** Alert with file list. Files in `output_project/`. Console shows chunk processing logs.
6. **Same model issue as v1:** `gpt-4.1` in `modules/extractor.js` line 37.

**Verify:**
- ENV debug lines appear in console
- Chunk processing messages appear (`[MAIN] Otrzymano chunk:`)
- Finalization message appears (`[MAIN] Finalizacja`)

### Wersja 3

**Location:** `Wersja 3/ChatExtractor v3/`

1. Run `npm start`.
2. **Expected:** Dark-themed Electron window (1300x900) with textarea, button, and progress bar area.
3. Paste chat text, click "Ekstrakcja".
4. **Expected:** Progress bar updates as chunks are sent. File list appears. Clicking a file opens preview modal.
5. **Model:** `gpt-4.1-mini` — same validity concern.

**Verify:**
- Dark theme renders correctly
- Progress bar shows and updates
- File list items are clickable
- Preview modal opens with file content

### Wersja 4

**Location:** `Wersja 4/ChatExtractor v4/app/`

1. Run `npm start`.
2. **Expected:** Dark-themed window (1280x900) with documentation textarea, "GENERUJ PROJEKT" button, log display, and "ANALIZUJ AUDYT" button.
3. Paste project documentation (not chat text — this version expects requirements/specs).
4. Click "GENERUJ PROJEKT".
5. **Expected:** Live logs stream showing planner, generator, auditor, fixer stages. Files appear in `project-output/`.
6. Click "ANALIZUJ AUDYT" to view syntax validation results.
7. **Model:** `gpt-4.1-mini` — same validity concern.

**Verify:**
- Log streaming works in real time
- Pause button stops generation
- Audit viewer opens and shows JSON
- Files are created in `project-output/` with directory structure
- Log files created in `project-output/logs/`

## Recommended Future Test Strategy

### Unit Tests

Each version would benefit from unit tests for its pure-function modules:

- **Parser tests:** Verify that `parseChat()` correctly identifies code blocks.
- **Chunker tests (v2-v3):** Verify chunking splits arrays correctly at boundaries.
- **Validator tests:** Verify `module.exports` TODO is added only to JS files lacking it.
- **Tokenizer tests (v3):** Verify token estimation against known inputs.
- **JSON transport tests (v3):** Verify encode/decode round-trips.
- **JSON extraction tests (v4):** Verify `extractJSON()` handles nested objects, missing braces, code fences.
- **Sanitize tests (v4):** Verify BOM removal, code fence stripping.

### Integration Tests

- Mock the OpenAI API client to return known JSON responses.
- Verify the full pipeline (parse → extract → validate → write) produces expected file structure.
- Verify chunk transport (v2-v3) correctly reassembles files.

### Tools

- **Test framework:** Vitest or Jest (both work with CommonJS).
- **Mocking:** Use `jest.mock()` or `vi.mock()` to mock `openai` module.
- **Filesystem:** Use `memfs` or `tmp` directories for file write tests.
- **Electron testing:** Use `@electron/remote` or Playwright for E2E tests.
