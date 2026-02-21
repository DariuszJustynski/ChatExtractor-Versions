# ChatExtractor v5 — Limitations

## API Dependency
- Requires OpenAI API key for all extractions — no offline/local-only mode
- API calls are subject to rate limits and costs
- No fallback if the API is unavailable

## Parser
- Simple triple-backtick detection only
- No filename inference from context (relies entirely on AI)
- No support for unfenced code or document-as-file patterns

## Validator
- Only validates JavaScript files
- Appends `// TODO:` comments which may not be desired
- No configurable validation rules

## File Writer
- No path traversal protection
- No filename sanitization (Windows forbidden characters)
- Non-atomic writes (crash during write could leave partial files)
- No write conflict detection

## UI
- No extraction progress indicator (no spinner or progress bar)
- No detailed extraction report — only a simple alert
- Folder path not persisted across app restarts
- No dark mode

## Security
- API key stored in plaintext `.env` file
- No input size limits (very large inputs could cause memory issues)
- No content validation beyond basic JS export checking
- No protection against malicious file paths from AI responses

## Missing Features (compared to v6)
- No local-first extraction mode
- No metalanguage support
- No content classification
- No section-based extraction
- No atomic file writes
- No extraction reports
- No test suite
