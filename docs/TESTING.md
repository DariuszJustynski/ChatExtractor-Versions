# Testing

Versions 1-5 have no automated tests. Version 6 includes a comprehensive Jest test suite. This document provides manual smoke test procedures per version and test details for v6.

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

### Wersja 5

**Location:** `Wersja 5/production-ready/`

1. Run `npm start`.
2. **Expected:** Electron window (1100x800) with textarea, button, and folder selection section.
3. Click "Wybierz folder docelowy" to test folder picker dialog.
4. **Expected:** Native OS folder picker opens. Selected path appears in the UI.
5. Paste chat text, click "Ekstrahuj kod".
6. **Expected (if model valid):** Alert showing file count and save location. Files appear in selected folder.
7. **Model:** `gpt-4.1` — same validity concern as v1/v2.

**Verify:**
- Folder picker dialog opens and returns a path
- Selected path displays correctly in the UI
- Extraction uses the selected folder (or defaults to `./output_project`)

### Wersja 6

**Location:** `Wersja 6/production-ready/`

1. Run `npm start`.
2. **Expected:** Electron window (1000x800) with textarea, options checkboxes, Extract button, and help section.
3. Paste chat text containing ``` fenced code blocks.
4. Leave both checkboxes unchecked (local mode). Click "Extract Files".
5. **Expected:** Spinner appears during extraction. Extraction report displays below with SUCCESS status, file list, and statistics.
6. Enable "Metalanguage" checkbox. Paste text with `create:` instructions. Click "Extract Files".
7. **Expected:** Report shows metalanguage instructions processed.
8. Enable "AI Mode" checkbox without API key. Click "Extract Files" on empty text.
9. **Expected:** Report shows "AI fallback requested but OPENAI_API_KEY not set."

**Verify:**
- Local extraction works without API key
- Spinner shows during extraction
- Extraction report displays with correct styling (dark background, green/red border)
- Options checkboxes affect extraction behavior
- Help section displays correctly

### Wersja 6 — Automated Tests

v6 includes a Jest test suite. Run from the source directory:

```bash
cd "Wersja 6/ChatExtractor"
npm test
```

**Test suites:**
- `parser.test.js` — fenced code block extraction, filename detection
- `parser-heuristic.test.js` — heuristic filename inference patterns
- `extractor.test.js` — extraction pipeline (local + AI fallback)
- `classifier.test.js` — content classification (code/instruction/fulltext/text)
- `metalanguage.test.js` — `create:` instruction parsing (all 3 modes)
- `reporter.test.js` — report generation and formatting
- `validator.test.js` — content validation and filtering
- `fileWriter.test.js` — file writing with path protection
- `pipeline.test.js` — end-to-end pipeline integration
- `pipeline-realworld.test.js` — real-world chat fixture tests

**Note:** Tests are NOT included in the production-ready directory (per user requirement). They run against the original `Wersja 6/ChatExtractor/` source.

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
