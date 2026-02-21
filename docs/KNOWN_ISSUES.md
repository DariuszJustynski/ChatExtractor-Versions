# Known Issues

## Cross-Version Issues

### API Key Exposure (ALL VERSIONS) — Severity: HIGH

All versions store the OpenAI API key in a `.env` file inside the project folder. While `.gitignore` lists `.env`, the keys may have been committed in earlier history.

**Reproduction:** Open `.env` in any version folder.

### Model Name Validity (ALL VERSIONS) — Severity: HIGH

- v1, v2, v5, v6: Use model `gpt-4.1` (`modules/extractor.js`)
- v3: Uses model `gpt-4.1-mini` (`worker/extractor.js`)
- v4: Uses model `gpt-4.1-mini` (`engine-planner.js`, `engine-generator.js`, `stable-openai.js`)

These model identifiers may not be available for all API keys. Depending on your OpenAI account, you may need to change them to valid identifiers like `gpt-4o`, `gpt-4o-mini`, etc.

**Reproduction:** Run any version; the OpenAI API call may return a model-not-found error.

### No Input Size Validation (ALL VERSIONS) — Severity: MEDIUM

No version limits the size of chat/documentation text sent to the API.

### File Path Injection (v1-v5) — Severity: MEDIUM

Versions 1-5 write LLM-returned file paths to disk without validation. Paths containing `..` could write outside the output directory. **v6 fixes this** with `isPathSafe()` path traversal protection.

---

## Wersja 1

### Silent Error Handling — Severity: MEDIUM

`extractor.js` catches JSON parse failures and returns `{ files: {}, todo: [], error: "JSON parse fail" }` without notifying the user. The renderer shows an empty file list with no explanation.

**File:** `modules/extractor.js:24-28`

### Synchronous File I/O — Severity: LOW

`fileWriter.js` uses `fs.writeFileSync`, blocking the Electron main process during writes.

**File:** `modules/fileWriter.js`

### Naive Code Detection — Severity: LOW

Parser only checks for triple backtick lines. Does not parse markdown code block syntax (language tags, nested blocks).

**File:** `modules/parser.js`

### No Progress Feedback — Severity: LOW

No indication to the user that the LLM API call is in progress. Long waits with no feedback.

---

## Wersja 2

### Dead Code: projectBuilder.js — Severity: LOW

`modules/projectBuilder.js` is present but never imported or called by any other module.

**File:** `modules/projectBuilder.js`

### Fire-and-Forget Chunk Send — Severity: MEDIUM

Chunks are sent via `ipcRenderer.send()` (fire-and-forget) rather than `ipcRenderer.invoke()`. If a chunk fails to be received, the main process has no way to know.

**File:** `renderer.js`, `main.js:29-34`

### Debug Logging Left In — Severity: LOW

`extractor.js` prints `[ENV DEBUG]` messages to console in production.

**File:** `modules/extractor.js:9-11`

---

## Wersja 3

### Incomplete Module Exports — Severity: LOW

Several renderer-side modules (`progressBar.js`, `previewModal.js`) have `// TODO: rozwa module.exports` comments but no actual exports. They work because they are loaded via `<script>` tags in the HTML, but this prevents reuse.

**Files:** `renderer/progressBar.js`, `renderer/previewModal.js`, `renderer/renderer.js`

### Token Estimation Inaccuracy — Severity: LOW

`tokenizer.js` estimates tokens as `text.length / 4`. Actual GPT tokenization varies significantly. This is used only for logging, so the impact is informational.

**File:** `worker/tokenizer.js`

### Chunk Merge Overwrites Duplicates — Severity: MEDIUM

If the LLM returns the same file path twice, `appState.mergeChunks()` silently overwrites the first occurrence with the second.

**File:** `main/appState.js`

### Preview Modal Missing Filename — Severity: LOW

The preview modal opens but does not display which file is being viewed in the header.

**File:** `renderer/previewModal.js`

---

## Wersja 4

### Unused Refiner Engine — Severity: LOW

`engine-refiner.js` is fully implemented but never called in the orchestrator pipeline. It is imported nowhere.

**File:** `app/backend/engine-refiner.js`

### Naive JSON Extraction — Severity: MEDIUM

`stable-openai.js` extracts JSON by finding the first `{` and last `}` in the response. This fails if the LLM response contains multiple JSON objects or nested braces in strings.

**File:** `app/backend/stable-openai.js:47-54`

### No Rate Limiting / Cost Tracking — Severity: MEDIUM

Generating a project makes many sequential LLM calls (one per module for planning + generation + potential fixes). There is no rate limiting, exponential backoff, or cost tracking.

### Syntax-Only Auditing — Severity: LOW

The auditor (`engine-auditor.js`) only checks JavaScript syntax (via `new Function()`) and JSON validity. It does not check for semantic errors, missing dependencies, or import/export consistency.

**File:** `app/backend/engine-auditor.js`

### Incomplete Pause/Resume — Severity: LOW

Pause state (`isPaused` in `orchestrator.js`) is not persisted. If the app is restarted after pausing, the pause state is lost. Partial output remains on disk.

**File:** `app/backend/orchestrator.js:9-13`

### Non-ASCII Stripping — Severity: LOW

`stable-openai.js` sanitize function strips all non-ASCII characters (`/[^\x00-\x7F]+/g`). This could remove valid content in non-English code (comments, strings, variable names).

**File:** `app/backend/stable-openai.js:43`

### Electron in Runtime Dependencies — Severity: LOW

`package.json` lists `electron` in `dependencies` instead of `devDependencies`. This means `npm install --production` will install Electron unnecessarily.

**File:** `app/package.json:13`

---

## Wersja 5

### API-Dependent Extraction — Severity: MEDIUM

Same as v1 — requires OpenAI API key for all extractions. No local-only or offline mode.

### No Progress Indicator — Severity: LOW

No spinner, progress bar, or feedback during extraction. User sees nothing until the alert appears.

### Folder Path Not Persisted — Severity: LOW

Selected output folder is stored in renderer memory only. Restarting the app resets to default `./output_project`.

### Same Parser Limitations as v1 — Severity: LOW

Uses the same 11-line parser with basic triple-backtick detection. No filename inference, no unfenced code support.

**File:** `modules/parser.js`

### No Path Traversal Protection — Severity: MEDIUM

Same as v1 — no validation of AI-returned file paths.

**File:** `modules/fileWriter.js`

---

## Wersja 6

### Parser Heuristic False Positives — Severity: MEDIUM

The 461-line parser uses regex patterns to infer filenames from preceding lines. Certain text patterns (e.g., sentences ending with words that look like file paths) may trigger false filename detection.

**File:** `modules/parser.js`

### Metalanguage Inline Detection Risk — Severity: LOW

Standalone `create:` lines (Method 3 in metalanguage) may conflict with tutorial text that literally contains "create:" as instructional content. Marked blocks (`[CHATEXTRACTOR_INSTRUCTIONS]`) are recommended instead.

**File:** `modules/metalanguage.js`

### Classifier Edge Cases — Severity: LOW

The heuristic content classifier may misclassify short code snippets as text, or instructional content without specific trigger patterns (step/krok, numbered lists).

**File:** `modules/classifier.js`

### No Dark Mode — Severity: LOW

v6 has a professional light theme but no dark mode option, unlike v3 which has a dark theme.

### No Live Preview — Severity: LOW

Unlike the planned v3.1 roadmap features, v6 does not include live preview of detected files before extraction.

### Options Not Persisted — Severity: LOW

Metalanguage and AI Mode checkbox states are not saved. Restarting the app resets both to unchecked.

### AI Mode Hardcoded Model — Severity: LOW

AI fallback uses `gpt-4.1` with no user-configurable model selection. Same model validity concern as other versions.

**File:** `modules/extractor.js:169-173`
