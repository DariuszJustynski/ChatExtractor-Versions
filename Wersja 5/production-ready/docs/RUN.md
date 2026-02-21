# Running ChatExtractor v5

## Prerequisites

- Node.js 18 or later
- npm 9 or later
- OpenAI API key

## Installation

```bash
cd production-ready
npm install
```

## Configuration

Create a `.env` file from the example:

```bash
cp .env.example .env
```

Edit `.env` and set your API key:

```
OPENAI_API_KEY=sk-your-actual-key-here
```

## Running

```bash
npm start
```

This opens the Electron window (1100x800).

## Usage

1. Click **"Wybierz folder docelowy"** to select a custom output folder (optional)
2. Paste a chat conversation into the textarea
3. Click **"Extract Files"**
4. Files are saved to the selected folder (or `./output_project` by default)
5. An alert shows the save location and file count

## Building an Installer

```bash
npm run build
```

This uses electron-builder to produce a Windows NSIS installer in `dist/`.

### Build Configuration

- Product name: Chat Extractor
- App ID: com.chatextractor.app
- Target: Windows NSIS (one-click installer)
- Output: `dist/`

## Troubleshooting

| Problem | Solution |
|---------|----------|
| "OPENAI_API_KEY not set" | Create `.env` file with your key |
| Blank window | Check Node.js version (18+ required) |
| Build fails | Run `npm install` first; check electron-builder version |
| Folder dialog doesn't open | Ensure app has filesystem permissions |
