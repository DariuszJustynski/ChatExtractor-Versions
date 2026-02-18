# Running Wersja 3

## Prerequisites

- Node.js 18+
- npm
- Valid OpenAI API key

## Installation

```bash
cd "Wersja 3/ChatExtractor v3"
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

1. Dark-themed Electron window opens at 1300x900 pixels.
2. Title: "ChatExtractor v3.0" (in window title or header).
3. Textarea with extract button visible. Green (#4ade80) accent color.
4. Paste chat conversation, click "Ekstrakcja".
5. Progress bar appears and updates as chunks are sent.
6. File list appears below input area.
7. Click any filename to open preview modal with file contents.
8. Files written to `ChatExtractor v3/output_project/`.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| API error | Model `gpt-4.1-mini` not available | Change model in `worker/extractor.js` line 29 |
| Progress bar stuck at 0% | API call failed silently | Check DevTools console (Ctrl+Shift+I) |
| Modal shows no content | File content empty | LLM returned empty string for that file |
| No files in output_project | Finalize failed | Check console for merge/write errors |
