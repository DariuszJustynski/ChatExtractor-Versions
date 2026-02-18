# Limitations — Wersja 3

## Critical

- **Model identifier `gpt-4.1-mini`** may not be available for all API keys. (`worker/extractor.js:29`)
- **API key in `.env`** stored in plaintext.

## Functional

- **Chunk merge overwrites duplicates**: If LLM returns same file path twice, `appState.mergeChunks()` silently overwrites. (`main/appState.js`)
- **Token estimation inaccuracy**: `tokenizer.js` uses `text.length / 4`, which is imprecise. Real GPT tokenization varies. Used only for logging, not enforcement.
- **Fire-and-forget chunk send**: Same as v2. Uses `send()` not `invoke()`.
- **No input validation**: No text size limit.
- **No file overwrite protection**: `output_project/` silently overwritten.
- **No file path validation**: LLM-returned paths used as-is.
- **No cleanup on error**: If finalize fails, chunks remain in `appState` and could pollute next run.

## UX

- **Preview modal missing filename**: Modal opens but does not show which file is being viewed. (`renderer/previewModal.js`)
- **Incomplete module exports**: `progressBar.js`, `previewModal.js`, `renderer.js` have TODO comments about missing `module.exports`. Works because loaded via `<script>` tags.
- **Polish-only UI**.
- **No error display in UI**: Errors only in DevTools console.

## Performance

- **No concurrent request protection**: Multiple button clicks can trigger parallel API calls.
- **Memory accumulation**: Large projects store all chunks in memory before writing.
