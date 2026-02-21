# ChatExtractor v5 — Features

## Core Features (inherited from v1)

### OpenAI GPT-4.1 Extraction
- Sends chat text to GPT-4.1 with a structured prompt
- Returns JSON with `files` object and `todo` array
- Handles parsing errors with fallback to local triple-backtick extraction

### Local Code Block Detection
- Scans for ``` fenced code blocks as preprocessing step
- Merges with AI-extracted files (AI results take priority)

### Code Validation
- Checks JavaScript files for `module.exports`
- Appends a `// TODO:` comment if missing
- Provides quality hints for extracted code

### File Writing
- Automatically creates directory structure
- Uses `fs.mkdirSync` with `recursive: true`

## New in v5

### Custom Output Folder Selection
- Native OS folder picker dialog via `dialog.showOpenDialog`
- Dedicated `select-folder` IPC channel
- Persists selected path in the renderer until app restart
- Falls back to `./output_project` if no folder selected
- Alert message shows exact save location after extraction

### Electron Builder Integration
- `npm run build` produces a Windows NSIS installer
- Configuration in `package.json` under `build` key
- Product name: "Chat Extractor"
- App ID: `com.chatextractor.app`
- One-click installer with no per-machine install option

### UI Enhancements
- Folder selection section with "Wybierz folder docelowy" button
- Monospace path display showing selected output directory
- Styled with consistent light theme

## Architecture

```
Renderer → preload.selectFolder() → main (dialog.showOpenDialog) → returns path
Renderer → preload.extractChat(text, outputPath) → main (extract pipeline) → writes files
```

## Extraction Pipeline

1. Text sent via IPC to main process
2. `parser.parseChat()` extracts fenced code blocks
3. `extractor.extractFiles()` sends to GPT-4.1 for smart extraction
4. Results merged (AI overrides local matches)
5. `validator.validate()` checks JS files for exports
6. `fileWriter.writeProject()` saves to selected folder or default
