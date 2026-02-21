# Running ChatExtractor v6

## Prerequisites

- Node.js 18 or later
- npm 9 or later
- OpenAI API key (optional — only needed for AI Mode)

## Installation

```bash
cd production-ready
npm install
```

## Configuration (Optional)

AI Mode requires an OpenAI API key:

```bash
cp .env.example .env
```

Edit `.env`:

```
OPENAI_API_KEY=sk-your-actual-key-here
```

**Note:** Local extraction works without any API key.

## Running

```bash
npm start
```

This opens the Electron window (1000x800).

## Usage

1. Click **"Choose output folder"** to select where files are saved (optional)
2. Paste a chat conversation into the textarea
3. Configure options:
   - **Metalanguage** — enable `create:` instruction parsing
   - **AI Mode** — enable OpenAI fallback (requires API key)
4. Click **"Extract Files"**
5. View the detailed extraction report below the textarea
6. Files are saved to the selected folder (or `./output_project`)

## Running Tests

```bash
npm test           # Run all tests
npm run test:watch # Watch mode
```

## Extraction Modes

### Local Mode (default)
No API key required. Uses three strategies:
1. **Fenced code blocks** — detects ``` blocks with language tags
2. **Document-as-file** — first line is a filename (e.g., `CLAUDE.md`)
3. **Section-based** — numbered or labeled file sections

### AI Mode (optional)
When local extraction finds nothing, sends text to OpenAI GPT-4.1. Requires `OPENAI_API_KEY` in `.env`.

### Metalanguage Mode (optional)
Parses `create:` instructions for explicit file declarations. See [METALANGUAGE.md](METALANGUAGE.md).

## Troubleshooting

| Problem | Solution |
|---------|----------|
| No files extracted (local mode) | Check that chat contains code blocks with ``` fences |
| "AI fallback requested but OPENAI_API_KEY not set" | Create `.env` with your key or disable AI Mode |
| "Path rejected" in report | File path contains traversal (`../`) — this is a security feature |
| Files have underscores in names | Windows-forbidden characters were auto-sanitized |
| Blank window | Check Node.js version (18+ required) |
