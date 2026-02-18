# ChatExtractor v1.0.0

An Electron desktop app that extracts code from chat conversations using OpenAI GPT and writes structured project files to disk.

## Features

- Paste any chat conversation containing code blocks
- OpenAI GPT-4.1 extracts code and assigns filenames automatically
- Validates JS files (checks for `module.exports`)
- Writes extracted files to `output_project/` with proper directory structure

## Project Structure

```
├── main.js              Electron main process + IPC handler
├── preload.js           Context bridge (secure IPC)
├── renderer.js          Button click handler
├── index.html           UI: textarea + extract button
├── package.json         Dependencies & scripts
├── .env.example         API key template
├── .gitignore
├── LICENSE
├── modules/
│   ├── extractor.js     OpenAI API call (GPT-4.1)
│   ├── parser.js        Splits text, marks code blocks
│   ├── validator.js     Adds module.exports check
│   └── fileWriter.js    Writes files to disk
└── docs/
    ├── RUN.md           Detailed run instructions
    ├── FEATURES.md      Full feature inventory
    └── LIMITATIONS.md   Known issues & limitations
```

## Quick Start

### Prerequisites

- Node.js 18+
- npm
- OpenAI API key

### Installation

```bash
git clone <this-repo>
cd <repo-name>
npm install
```

### Configuration

```bash
cp .env.example .env
# Edit .env and add your OpenAI API key
```

### Run

```bash
npm start
```

### Usage

1. Electron window opens with a textarea.
2. Paste a chat conversation that contains code blocks (using triple backticks).
3. Click **"Ekstrahuj kod"**.
4. Wait for the AI to process (no progress indicator — be patient).
5. An alert will list the generated filenames.
6. Find the files in `output_project/`.

## How It Works

```
User input → parser (split + code detection) → extractor (OpenAI GPT)
→ validator (module.exports check) → fileWriter (disk write)
→ alert with file list
```

## Dependencies

| Package | Version | Purpose |
|---|---|---|
| electron | ^31.0.0 | Desktop app runtime |
| openai | ^4.0.0 | OpenAI API client |
| dotenv | ^17.2.3 | Environment variable loading |

## Known Issues

- **Model name**: Uses `gpt-4.1`. You may need to change this to `gpt-4o` or another valid model in `modules/extractor.js` (line 20).
- **No progress indicator**: The UI provides no feedback while the API call is running.
- **Silent errors**: If the AI returns invalid JSON, the app shows an empty file list without explanation.
- **Synchronous file I/O**: File writes block the main process.

See [docs/LIMITATIONS.md](docs/LIMITATIONS.md) for the full list.

## Security

- **Never commit your `.env` file.** It contains your API key.
- LLM-returned file paths are used as-is. Untrusted chat input could potentially produce paths with `..` traversal.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/my-feature`)
3. Commit changes using [Conventional Commits](https://www.conventionalcommits.org/)
4. Push and open a Pull Request
