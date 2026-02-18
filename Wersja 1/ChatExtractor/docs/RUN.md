# Running Wersja 1

## Prerequisites

- Node.js 18+
- npm
- Valid OpenAI API key

## Installation

```bash
cd "Wersja 1/ChatExtractor"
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

This executes `electron .` which launches the Electron desktop app.

## Expected Behavior

1. Window opens at 1100x800 pixels.
2. Textarea with placeholder "Wklej treść czatu tutaj..." is displayed.
3. Paste chat conversation containing code blocks.
4. Click "Ekstrahuj kod".
5. App sends text through: parser → extractor (OpenAI) → validator → fileWriter.
6. Alert shows list of generated filenames.
7. Files written to `ChatExtractor/output_project/`.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| API error in console | Invalid model `gpt-4.1` | Change model in `modules/extractor.js` line 20 |
| No alert after click | API key missing/invalid | Check `.env` file |
| Empty file list | LLM returned unparseable JSON | Check console for "JSON parse fail" |
