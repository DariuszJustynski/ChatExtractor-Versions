# Limitations — Wersja 1

## Critical

- **Model identifier `gpt-4.1`** may not be available for all API keys. This will cause the API call to fail at runtime. (`modules/extractor.js:20`)
- **API key in `.env`** is stored in plaintext. Must not be committed to version control.

## Functional

- **Silent error handling**: JSON parse failures return `{ files: {}, todo: [], error: "JSON parse fail" }` without notifying the user. (`modules/extractor.js:24-28`)
- **No progress feedback**: No loading indicator during OpenAI API calls (can take 10-30+ seconds).
- **No input validation**: No limit on input text size. Empty or corrupted input is not checked beyond a basic empty check in renderer.
- **Naive code detection**: Parser only checks for triple backtick characters per line. Does not understand markdown code block syntax (language tags, nesting). (`modules/parser.js`)
- **No file overwrite protection**: Re-running overwrites `output_project/` without warning.
- **No file path validation**: Paths returned by LLM are used as-is. Path traversal (`../`) not blocked.

## Performance

- **Synchronous file I/O**: Uses `fs.writeFileSync` which blocks the Electron main process. (`modules/fileWriter.js`)
- **Single execution only**: No concurrency protection. Multiple clicks could trigger parallel API calls.

## UX

- **Polish-only UI**: All interface text and prompts are in Polish.
- **No result preview**: User only sees filename list in alert. Cannot preview file contents.
- **No error display**: Errors only visible in DevTools console, not in UI.
- **Hardcoded window size**: 1100x800, not responsive.
