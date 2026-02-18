# Limitations — Wersja 4

## Critical

- **Model identifier `gpt-4.1-mini`** may not be available for all API keys. Used in `engine-planner.js:40`, `engine-generator.js:37`, `stable-openai.js:68`.
- **API key in `.env`** stored in plaintext.
- **Electron in runtime deps**: `electron` listed in `dependencies` instead of `devDependencies` in `package.json:13`. Causes unnecessary install in production builds.

## Functional

- **Unused refiner engine**: `engine-refiner.js` is implemented but never called by `orchestrator.js`. Dead code.
- **Naive JSON extraction**: `stable-openai.js` extracts JSON from first `{` to last `}`. Breaks with multiple JSON objects or unescaped braces in strings. (`stable-openai.js:47-54`)
- **No rate limiting**: No exponential backoff between API calls. No cost tracking or budget limits.
- **Syntax-only auditing**: `engine-auditor.js` checks JS syntax via `new Function()` and JSON via `JSON.parse()`. Does not check imports, exports, or semantic correctness.
- **Non-ASCII stripping**: `stable-openai.js` sanitize function removes all non-ASCII characters. Breaks valid non-English code. (`stable-openai.js:43`)
- **No input validation**: No limit on documentation text size.
- **No file path validation**: LLM-returned paths used as-is for file writes.
- **Module dependency graph not used**: Planner generates `dependsOn` arrays, but generator processes modules sequentially without respecting dependency order.

## UX

- **No progress indicator**: Cannot see how many modules remain or estimated time.
- **No code preview**: Cannot review generated code in UI, only audit JSON metadata.
- **Incomplete pause/resume**: Pause state not persisted. Restarting app loses pause state and leaves partial output.
- **Polish-only UI and comments**.

## Performance

- **Slow generation**: Multiple LLM calls per module (plan + generate + potential fix). 14 modules can take 15-20+ minutes.
- **No parallel generation**: Modules generated sequentially even when independent.
- **Full pipeline restart required**: No way to regenerate a single module.

## Logging

- **Raw logs grow unbounded**: LLM response dumps in `project-output/logs/raw/` not cleaned up automatically.
- **TODO comments in code**: Several files contain unresolved TODO comments:
  - `main.js`: "TODO: rozważ dodanie module.exports"
  - `engine-auditor.js`: "TODO: analiza importów (wykona dependency-scanner)"
  - `link-validator.js`: "// bardzo prosty walidator -> rozszerzymy w v5"
