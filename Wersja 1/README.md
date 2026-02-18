# Chat Extractor — Wersja 1 (v1.0.0)

Minimal Electron prototype for extracting code from chat conversations using OpenAI GPT.

## What It Does

1. User pastes chat text into a textarea.
2. Text is parsed (code block detection via triple backticks).
3. Parsed text is sent to OpenAI GPT-4.1 to extract code and assign filenames.
4. Extracted files are validated (JS module.exports check).
5. Files are written to `output_project/` directory.
6. User sees an alert listing generated filenames.


## Project Structure

```
ChatExtractor/
├── main.js              Electron main process, IPC handler
├── preload.js           Context bridge for secure IPC
├── renderer.js          UI event handling (button click → API call)
├── index.html           UI: textarea + "Ekstrahuj kod" button
├── package.json         Dependencies and scripts
├── .env                 OpenAI API key (DO NOT COMMIT)
├── .gitignore           Ignores node_modules, .env, output_project
└── modules/
    ├── extractor.js     OpenAI API call (gpt-4.1 model)
    ├── parser.js        Splits text, marks code block lines
    ├── validator.js     Adds module.exports TODO to JS files
    └── fileWriter.js    Writes files to output_project/
```

## Quick Start

```bash
cd "Wersja 1/ChatExtractor"
npm install
# Set OPENAI_API_KEY in .env
npm start
```

## Known Issues

- Model `gpt-4.1` may not be available for all API keys.
- API key stored in `.env` — do not commit.
- No progress feedback during LLM calls.
- Silent error handling (JSON parse failures return empty result).

See [docs/LIMITATIONS.md](docs/LIMITATIONS.md) for full list.
