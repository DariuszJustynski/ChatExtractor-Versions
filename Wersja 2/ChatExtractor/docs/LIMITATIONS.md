# Limitations — Wersja 2

## Critical

- **Model identifier `gpt-4.1`** may not be available. (`modules/extractor.js:37`)
- **API key in `.env`** stored in plaintext.

## Functional

- **Fire-and-forget chunk send**: `ipcRenderer.send()` is used for chunks instead of `invoke()`. If a chunk fails to arrive, there is no error feedback. (`renderer.js`, `main.js:29-34`)
- **Silent error handling**: Same as v1. JSON parse failures return empty result without user notification.
- **No input validation**: No limit on text size.
- **No file overwrite protection**: `output_project/` silently overwritten.
- **No file path validation**: LLM-returned paths used as-is.
- **Dead code**: `modules/projectBuilder.js` is present but unused.

## Performance

- **Synchronous file I/O**: `fileWriter.js` uses `fs.writeFileSync`.
- **No concurrency protection**: Multiple button clicks can trigger parallel API calls.

## UX

- **Polish-only UI**.
- **No progress feedback**: No indication of LLM processing or chunk transmission.
- **Debug logging in production**: `[ENV DEBUG]` console messages always printed. (`modules/extractor.js:9-11`)
- **Alert-based result display**: File list shown in native alert, hard to read for many files.
- **No result preview**: Cannot view file contents.
- **Hardcoded window size**: 1200x900.
