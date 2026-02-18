# Running Wersja 2

## Prerequisites

- Node.js 18+
- npm
- Valid OpenAI API key

## Installation

```bash
cd "Wersja 2/ChatExtractor"
npm install
```

## Configuration

Edit `.env` in the project root:

```
OPENAI_API_KEY=sk-your-key-here
```

## Running

```bash
npm start
```

## Expected Behavior

1. Window opens at 1200x900 pixels.
2. Console shows `[ENV DEBUG]` messages confirming .env loaded.
3. Paste chat text, click "Ekstrahuj kod".
4. Renderer calls `extractChat()` → receives file object.
5. Renderer chunks files into groups of 5, sends via `sendChunk()`.
6. Console logs `[MAIN] Otrzymano chunk: N plików` per chunk.
7. Renderer calls `finalize()` → main process merges and writes.
8. Console logs `[MAIN] Łączna liczba plików: N`.
9. Alert shows file list. Files in `ChatExtractor/output_project/`.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| API error | Invalid model `gpt-4.1` | Change in `modules/extractor.js` line 37 |
| `[ENV DEBUG] BRAK` | .env not found or key missing | Verify .env path and content |
| Empty alert | LLM returned bad JSON | Check console for errors |
