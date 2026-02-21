# ChatExtractor v6 — Features

## Core Architecture Change

v6 is a **complete rewrite** that shifts from API-dependent to **local-first** extraction. The OpenAI API is now optional, used only as a fallback when local extraction finds nothing.

## Local-First Extraction Engine

### Multi-Strategy Parser (461 lines)
1. **Fenced code blocks** — detects ``` blocks with language identifiers, extracts content
2. **Context-aware filename detection** — scans preceding lines for filename patterns:
   - Backtick references: `` `src/file.js` ``
   - Bold references: `**file.js**`
   - Colon-terminated: `file.js:`
   - Path patterns recognized by known extensions set
3. **Document-as-file** — when the first non-empty line is a valid filename, treats entire input as that file
4. **Section-based extraction** — detects numbered or labeled file sections (e.g., "1. `app.js`" or "File: config.json")

### Content Classifier (249 lines)
Heuristic content segmentation into four types:
- **Code** — programming language content
- **Instruction** — step-by-step procedures, numbered lists, command checklists
- **Fulltext** — articles, documentation, long-form prose
- **Text** — generic conversational text

### Metalanguage System (117 lines)
Explicit file declaration syntax with three detection modes:
1. Marked blocks: `[CHATEXTRACTOR_INSTRUCTIONS]...[/CHATEXTRACTOR_INSTRUCTIONS]`
2. Fenced blocks: `` ```chatextractor ... ``` ``
3. Standalone `create:` lines

Supports heredoc syntax for inline content:
```
create: README.md <<EOF
# My Project
Content here.
EOF
```

## Security Features

### Path Traversal Protection
- `isPathSafe()` validates every output path
- Rejects paths resolving outside the output directory
- Rejects `../` traversal attempts
- Reports rejected paths with clear reasons

### Filename Sanitization
- Auto-replaces Windows forbidden characters (`< > : " | ? *`) with underscores
- Logs sanitization warnings in the extraction report

### Atomic File Writes
- Writes to temp file (crypto-random name) then renames
- Prevents corruption from crashes during write
- Automatically cleans up temp files

## Extraction Pipeline

```
Input → parser.parseChat()
  → Fenced code blocks (with filename inference)
  → Document-as-file detection
  → Section-based extraction
  → extractor.process()
    → Step 1: Code blocks → files map
    → Step 2: Detected files → merge
    → Step 3: Metalanguage instructions (if enabled)
    → Step 4: AI fallback (if enabled + local found nothing)
  → validator.validate()
    → Filter null/undefined/empty content
  → fileWriter.writeProject()
    → Path safety check
    → Filename sanitization
    → Atomic write (temp + rename)
  → reporter.generateReport()
    → Structured report with stats
  → reporter.formatReport()
    → ASCII-art formatted output
```

## Professional UI

- **Options checkboxes**: Metalanguage, AI Mode
- **Spinner** during extraction
- **Styled extraction report**: dark terminal look with success/error borders
- **Help section**: explains all extraction modes and syntax
- **Custom output folder** via native dialog

## Extraction Report

Each extraction produces a detailed report:
- Status (SUCCESS/FAILED)
- Input statistics (size, line count)
- Extraction mode (local/AI)
- Code blocks found (named vs unnamed)
- Detected files count
- Metalanguage instructions count
- Files saved / rejected (with paths and reasons)
- Duration in milliseconds
- Warnings and suggestions

## AI Mode (Optional Fallback)

- Only activates when local extraction finds zero files AND useAI is enabled
- Uses GPT-4.1 with `response_format: { type: "json_object" }`
- Input truncated to 100K characters for API safety
- Lazy OpenAI client initialization (only loads when needed)

## Test Suite

- Jest test framework with 30-second timeout
- Tests for: parser, extractor, classifier, metalanguage, reporter, validator, fileWriter
- Pipeline integration tests and real-world chat fixtures
- Node test environment

## Compared to v5

| Feature | v5 | v6 |
|---------|----|----|
| API required | Always | Optional |
| Local extraction | Basic (backticks only) | Multi-strategy (461-line parser) |
| Metalanguage | No | Yes |
| Content classifier | No | Yes |
| Path protection | No | Yes |
| Atomic writes | No | Yes |
| Extraction reports | No | Yes (ASCII-art) |
| Test suite | No | Yes (Jest) |
| Filename sanitization | No | Yes |
| UI quality | Basic alert | Professional with spinner + report |
