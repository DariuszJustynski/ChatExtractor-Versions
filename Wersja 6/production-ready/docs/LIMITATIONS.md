# ChatExtractor v6 — Limitations

## Parser
- Filename inference heuristics may produce false positives with certain text patterns
- Section-based extraction relies on numbered/labeled patterns that may not match all chat formats
- No support for nested code blocks (code within code)
- Language-to-extension mapping covers common languages but not all

## Metalanguage
- `create:` instruction requires exact syntax — typos are silently ignored
- Inline `create:` detection (Method 3) may conflict with tutorial text containing "create:" literally
- No support for binary files via metalanguage
- No file deletion or rename instructions — only creation

## Content Classifier
- Heuristic-based classification, not ML — edge cases exist
- May misclassify short code snippets as text
- Instruction detection depends on specific patterns (step/krok, numbered lists)
- No training or adaptation to user preferences

## File Writer
- No merge or diff support — files are overwritten entirely
- Atomic writes use temp files which consume extra disk space briefly
- Windows filename sanitization is lossy (replaces characters with underscores)
- No support for symbolic links or special file types

## AI Mode
- Requires OpenAI API key and active billing
- 100K character input limit for AI extraction
- No choice of model — hardcoded to gpt-4.1
- No streaming — waits for complete response
- No retry logic on API failures

## UI
- No dark mode
- No drag-and-drop file input
- No live preview of detected files before extraction
- No extraction history
- No keyboard shortcuts
- Options are not persisted across sessions
- Report display has a fixed max-height (may require scrolling for large extractions)

## Security
- `.env` file stores API key in plaintext
- No input size limit in the UI (large pastes could freeze the app)
- No rate limiting on extraction requests
- Path traversal protection only covers the output directory scope

## Test Suite
- Tests run in Node environment, not in Electron renderer
- No integration tests with actual Electron window
- No visual regression tests
- Some tests may depend on filesystem state
