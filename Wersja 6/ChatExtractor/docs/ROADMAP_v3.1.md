# ChatExtractor v3.1 — Enhancement Roadmap

**Status:** Planning
**Base version:** 3.0 (current, 72 tests passing)
**Target:** Professional-grade UI, metalanguage toolbar, live preview, smooth UX

---

## Vision

Transform ChatExtractor from a functional tool into a polished desktop application with:
- A **visual metalanguage toolbar** for building `create:` instructions without typing syntax
- A **split-pane editor** with live preview of detected files
- **Smooth transitions and feedback** throughout the entire workflow
- A **file tree preview** showing what will be created before extraction
- **Drag-and-drop** input support and **history** of past extractions

---

## Architecture Overview (v3.1)

```
index.html
  ├── Top Bar (app title + theme toggle)
  ├── Toolbar Panel
  │   ├── Metalanguage Toolbar (visual instruction builder)
  │   ├── Quick Actions (extract, preview, clear)
  │   └── Options Drawer (collapsible, replaces current checkboxes)
  ├── Main Split Pane
  │   ├── Left: Input Editor (textarea → CodeMirror or Monaco)
  │   └── Right: Live Preview Panel
  │       ├── Tab: File Tree (detected files)
  │       ├── Tab: File Content Preview
  │       └── Tab: Classification View (code / text / instruction segments)
  ├── Bottom Bar
  │   ├── Status line (input size, blocks detected, mode)
  │   └── Progress bar (during extraction)
  └── Report Overlay (modal with full report after extraction)
```

---

## Implementation Plan — 15 Commits

### Phase A: Foundation Refactor (Commits 1–3)

#### Commit 1 — CSS Design System + Layout Shell

**Goal:** Replace inline styles with a proper CSS architecture. Create the shell layout.

**Files to create/modify:**
- `assets/css/variables.css` — CSS custom properties (colors, spacing, radii, shadows, transitions)
- `assets/css/layout.css` — Grid/flex layout for the shell (top bar, toolbar, split pane, bottom bar)
- `assets/css/components.css` — Reusable component styles (buttons, inputs, cards, badges)
- `assets/css/animations.css` — Transition and animation keyframes
- `index.html` — Replace `<style>` block with `<link>` imports; restructure body into semantic layout regions

**Design tokens (variables.css):**
```css
:root {
  --bg-primary: #fafafa;
  --bg-secondary: #f0f0f0;
  --bg-surface: #ffffff;
  --bg-dark: #1e1e2e;
  --text-primary: #222222;
  --text-secondary: #555555;
  --text-muted: #888888;
  --accent: #2563eb;
  --accent-hover: #1d4ed8;
  --success: #16a34a;
  --error: #dc2626;
  --warning: #d97706;
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
  --shadow-md: 0 4px 6px rgba(0,0,0,0.07);
  --transition-fast: 150ms ease;
  --transition-normal: 250ms ease;
  --font-mono: 'Consolas', 'Fira Code', monospace;
  --font-ui: 'Segoe UI', 'Arial', sans-serif;
}

[data-theme="dark"] {
  --bg-primary: #1e1e2e;
  --bg-secondary: #313244;
  --bg-surface: #45475a;
  --text-primary: #cdd6f4;
  --text-secondary: #a6adc8;
  --text-muted: #6c7086;
}
```

**Layout structure (index.html):**
```html
<body data-theme="light">
  <header class="top-bar">...</header>
  <div class="toolbar-panel">...</div>
  <main class="split-pane">
    <section class="input-pane">...</section>
    <div class="pane-divider"></div>
    <section class="preview-pane">...</section>
  </main>
  <footer class="bottom-bar">...</footer>
  <div class="report-overlay hidden">...</div>
</body>
```

**Test:** Visual regression — open app, all regions render, no broken layout.

---

#### Commit 2 — Split Pane with Resizable Divider

**Goal:** Implement a draggable split-pane layout (left: input, right: preview).

**Files to create/modify:**
- `assets/js/split-pane.js` — Vanilla JS drag logic for the divider (no libraries)
- `assets/css/layout.css` — Styles for `.split-pane`, `.pane-divider`, resize cursor
- `renderer.js` — Import and initialize split pane

**Behavior:**
- Default split: 55% input / 45% preview
- Min pane width: 300px
- Divider: 4px wide, `cursor: col-resize`, highlight on hover
- Persist split ratio in `localStorage`
- Double-click divider → reset to default

**Implementation (split-pane.js):**
```js
// Module: initSplitPane(containerSelector, dividerSelector, opts)
// - mousedown on divider → track mousemove
// - update CSS grid-template-columns on container
// - mouseup → save ratio to localStorage
// - clamp to min/max widths
```

**Test:** Manual — drag divider, resize persists after reload.

---

#### Commit 3 — Options Drawer (Collapsible Panel)

**Goal:** Replace the flat checkbox list with a collapsible drawer with grouped options and smooth expand/collapse animation.

**Files to create/modify:**
- `assets/js/drawer.js` — Accordion/drawer toggle logic
- `assets/css/components.css` — Drawer styles with CSS transitions
- `index.html` — Restructure options into drawer groups
- `renderer.js` — Wire up drawer toggles

**Option groups:**
```
[v] Extraction Mode     ← collapsible group header
    ( ) Code only
    ( ) Code + documents
    (radio group, not checkboxes — mutually exclusive)

[v] Metalanguage        ← collapsible group header
    [ ] Interpret create: instructions
    [ ] Require block markers (default: on)
    [ ] Allow inline create:

[v] Advanced            ← collapsible group header
    [ ] Use AI fallback (OpenAI)
    Output filename pattern: [___________]
```

**Animation:** `max-height` transition, 250ms ease, with `overflow: hidden` during collapse.

**Test:** Toggle each group open/closed; options persist state correctly.

---

### Phase B: Metalanguage Toolbar (Commits 4–7)

#### Commit 4 — Toolbar Shell + Insert Mechanism

**Goal:** Create the toolbar bar above the textarea with icon buttons. Each button inserts text at the cursor position in the textarea.

**Files to create/modify:**
- `assets/js/toolbar.js` — Toolbar button handler + cursor-position insertion logic
- `assets/css/toolbar.css` — Toolbar layout, icon button styles, tooltips
- `index.html` — Toolbar HTML structure
- `renderer.js` — Initialize toolbar, bind to textarea

**Toolbar buttons (initial set):**

| Icon | Label | Inserts |
|------|-------|---------|
| `[ ]` | Instruction Block | `[CHATEXTRACTOR_INSTRUCTIONS]\n\n[/CHATEXTRACTOR_INSTRUCTIONS]` |
| `{ }` | Code Fence | ` ```language\n\n``` ` |
| `+` | Create File | `create: path/to/file.ext` |
| `<<` | Create with Content | `create: path/to/file.ext <<EOF\n\nEOF` |
| `#` | Heading | `# ` |

**Insert logic (toolbar.js):**
```js
function insertAtCursor(textarea, before, after = "") {
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const text = textarea.value;
  const selected = text.substring(start, end);
  textarea.value = text.substring(0, start) + before + selected + after + text.substring(end);
  // Position cursor between before and after
  textarea.selectionStart = textarea.selectionEnd = start + before.length + selected.length;
  textarea.focus();
  textarea.dispatchEvent(new Event("input")); // trigger live preview update
}
```

**Test:** Click each toolbar button, verify correct text inserted at cursor; verify text inserted mid-selection wraps the selection.

---

#### Commit 5 — Create File Dialog (Modal)

**Goal:** When clicking the "Create File" toolbar button, show a small modal dialog that lets the user type a filename and optionally choose a template.

**Files to create/modify:**
- `assets/js/create-dialog.js` — Dialog open/close logic, form handling
- `assets/css/modal.css` — Modal overlay + card styles, backdrop blur
- `index.html` — Dialog HTML template (hidden by default)
- `renderer.js` — Wire toolbar button to dialog

**Dialog fields:**
```
┌─ Create File ──────────────────────────┐
│                                        │
│  File path:  [src/utils/helper.js    ] │
│                                        │
│  Template:   ( ) Empty                 │
│              ( ) With content (EOF)    │
│              ( ) JavaScript module     │
│              ( ) PHP class             │
│              ( ) Markdown document     │
│                                        │
│          [ Cancel ]  [ Insert ]        │
└────────────────────────────────────────┘
```

**Behavior:**
- "Insert" generates the appropriate `create:` line (or `create: ... <<EOF` block)
- Template options pre-fill content (e.g., JS module exports boilerplate)
- Dialog animates in: scale(0.95) + opacity → scale(1) + opacity, 200ms
- Escape key or backdrop click → close
- Auto-focus the file path input

**Test:** Open dialog, type path, select template, verify correct metalanguage inserted.

---

#### Commit 6 — Instruction Block Builder (Visual)

**Goal:** A visual panel (slide-out or inline) that shows the current `[CHATEXTRACTOR_INSTRUCTIONS]` block as a structured list, with add/remove/reorder.

**Files to create/modify:**
- `assets/js/instruction-builder.js` — Parse existing instructions from textarea, render as list, sync back
- `assets/css/instruction-builder.css` — List styles, drag handles, add/remove buttons
- `index.html` — Builder panel container
- `renderer.js` — Toggle builder visibility

**UI mockup:**
```
┌─ Instruction Builder ──────────────────┐
│                                        │
│  ≡  src/index.js              [ x ]    │
│  ≡  src/utils/helpers.js      [ x ]    │
│  ≡  docs/README.md            [ x ]    │
│                                        │
│  [ + Add file ]  [ + Add with content ]│
│                                        │
│  ────────────────────────────          │
│  [ Apply to editor ]                   │
└────────────────────────────────────────┘
```

**Behavior:**
- Parses existing `[CHATEXTRACTOR_INSTRUCTIONS]` block from textarea
- Shows each `create:` line as a draggable list item
- "x" button removes a line
- "Add file" opens the Create File Dialog (Commit 5)
- "Apply to editor" replaces the instruction block in the textarea with the current list
- Drag-and-drop reordering (HTML5 Drag API, no library)

**Test:** Add 3 files via builder, apply, verify textarea contains correct instruction block; remove one, apply, verify removal.

---

#### Commit 7 — Toolbar Snippets + Keyboard Shortcuts

**Goal:** Add snippet insertion (multi-line templates) and keyboard shortcuts for power users.

**Files to create/modify:**
- `assets/js/toolbar.js` — Extend with snippet definitions and keyboard handler
- `assets/js/shortcuts.js` — Keyboard shortcut registry
- `renderer.js` — Initialize shortcuts

**Snippets (dropdown from toolbar):**
```
Project Scaffold:
  [CHATEXTRACTOR_INSTRUCTIONS]
  create: src/index.js
  create: src/utils/helpers.js
  create: package.json
  create: README.md
  [/CHATEXTRACTOR_INSTRUCTIONS]

PHP Module:
  [CHATEXTRACTOR_INSTRUCTIONS]
  create: includes/module.php
  create: tests/test_module.php
  [/CHATEXTRACTOR_INSTRUCTIONS]

Documentation Set:
  [CHATEXTRACTOR_INSTRUCTIONS]
  create: README.md
  create: docs/INSTALL.md
  create: docs/API.md
  create: CHANGELOG.md
  [/CHATEXTRACTOR_INSTRUCTIONS]
```

**Keyboard shortcuts:**
| Shortcut | Action |
|----------|--------|
| `Ctrl+Shift+I` | Insert instruction block markers |
| `Ctrl+Shift+F` | Insert code fence |
| `Ctrl+Shift+C` | Open Create File dialog |
| `Ctrl+Enter` | Run extraction |
| `Ctrl+Shift+P` | Toggle preview panel |
| `Ctrl+Shift+O` | Toggle options drawer |
| `Escape` | Close any open dialog/panel |

**Test:** Each shortcut triggers the correct action; snippets insert correctly.

---

### Phase C: Live Preview + Visual Feedback (Commits 8–11)

#### Commit 8 — Live File Tree Preview

**Goal:** As the user types or pastes chat content, the right pane shows a real-time tree of files that would be created.

**Files to create/modify:**
- `assets/js/preview.js` — Debounced input handler, calls parser in renderer process, renders tree
- `assets/css/preview.css` — File tree styles (indentation, icons, colors by extension)
- `preload.js` — Expose a `previewParse(text)` method (calls parser only, no extraction)
- `main.js` — Add `preview-parse` IPC handler
- `index.html` — Preview pane tabs: File Tree / Content / Classification

**IPC addition (main.js):**
```js
ipcMain.handle("preview-parse", async (event, chatText) => {
  const parser = require("./modules/parser");
  const parsed = parser.parseChat(chatText);
  return {
    codeBlocks: parsed.codeBlocks.map(b => ({
      filename: b.filename,
      language: b.language,
      lineCount: b.content.split("\n").length,
      sizeBytes: Buffer.byteLength(b.content, "utf8"),
    })),
    detectedFiles: parsed.detectedFiles.map(f => ({
      filename: f.filename,
      source: f.source,
      hasContent: f.content !== null && f.content !== undefined,
    })),
    segmentCount: parsed.segments.length,
  };
});
```

**Preview tree rendering:**
```
📁 src/
  📄 index.js (23 lines, 450 B) [code block]
  📁 utils/
    📄 helpers.js (15 lines, 280 B) [code block]
📁 docs/
  📄 README.md [heuristic: first-line]
  📄 FAQ.md [heuristic: directory-tree]
📄 package.json (8 lines, 120 B) [code block]
```

**Debounce:** 300ms after last keystroke (avoid lag on large inputs).

**Test (unit):** Feed parser output → verify tree HTML structure. **Test (manual):** Paste text → tree updates in real-time.

---

#### Commit 9 — File Content Preview Tab

**Goal:** Clicking a file in the tree shows its content in the right pane (syntax-highlighted if possible).

**Files to create/modify:**
- `assets/js/preview.js` — Tab switching, content display logic
- `assets/css/preview.css` — Content viewer styles, basic syntax highlighting via CSS
- `preload.js` — Expose `previewFileContent(text, filename)` to get content of a specific file

**Behavior:**
- Click a file in the tree → right pane switches to Content tab → shows the code
- Files from code blocks show their extracted content
- Files from heuristic detection show content if available, or `(referenced — no content extracted)` placeholder
- Basic syntax coloring: keywords (blue), strings (green), comments (grey), numbers (orange) — via regex + span wrapping, no heavy library
- Line numbers in gutter

**Test:** Click file in tree, correct content displayed; click different file, content updates.

---

#### Commit 10 — Classification View Tab

**Goal:** Third tab in the preview pane that shows the classifier output — how the input text was segmented.

**Files to create/modify:**
- `assets/js/preview.js` — Classification tab rendering
- `assets/css/preview.css` — Segment styling (color-coded blocks)
- `preload.js` — Expose `previewClassify(text)` method
- `main.js` — Add `preview-classify` IPC handler

**Visual design:**
```
┌─ Classification ───────────────────────┐
│                                        │
│ ████ FULLTEXT (lines 1–15)             │
│   "# Understanding JavaScript..."      │
│                                        │
│ ░░░░ INSTRUCTION (lines 17–19)         │
│   "Step 1: Create the closure..."      │
│                                        │
│ ▓▓▓▓ CODE (lines 21–30)               │
│   src/closure-utils.js (javascript)    │
│                                        │
│ ████ TEXT (lines 32–35)                │
│   "And that's how closures work."      │
└────────────────────────────────────────┘
```

**Color coding:**
- Code: `#2563eb` (blue)
- Instruction: `#d97706` (amber)
- Full-text: `#16a34a` (green)
- Text: `#6c7086` (grey)

**Test:** Paste mixed content → classification view shows color-coded segments matching classifier output.

---

#### Commit 11 — Progress Bar + Animated Status Transitions

**Goal:** Replace the simple spinner with a progress bar and smooth animated transitions for all state changes.

**Files to create/modify:**
- `assets/js/progress.js` — Progress bar controller (indeterminate + determinate modes)
- `assets/css/animations.css` — Progress bar animation, state transition animations
- `assets/css/components.css` — Bottom bar status line styles
- `renderer.js` — Replace spinner with progress bar; add status line updates

**Bottom bar design:**
```
┌──────────────────────────────────────────────────────────┐
│ ⬤ Ready  │  Input: 2.4 KB (156 lines)  │  Blocks: 5  │  Mode: Local  │
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░░  65%     │
└──────────────────────────────────────────────────────────┘
```

**States and transitions:**
| State | Indicator | Color | Bottom bar text |
|-------|-----------|-------|-----------------|
| Idle | `⬤` dot | grey | "Ready" |
| Parsing | progress bar (indeterminate) | blue | "Parsing input..." |
| Extracting | progress bar (30%) | blue | "Extracting files..." |
| Validating | progress bar (60%) | blue | "Validating..." |
| Writing | progress bar (80%) | blue | "Writing files..." |
| Success | `✓` checkmark | green | "Saved N file(s)" — auto-fade after 5s |
| Error | `✗` mark | red | Error summary — persistent |

**Animations:**
- Progress bar: CSS `linear-gradient` animation for indeterminate; `width` transition for determinate
- Status change: `opacity` + `transform: translateY` fade-slide (150ms)
- Report panel: `max-height` + `opacity` reveal (250ms)

**Test:** Run extraction on small/large input → progress bar animates smoothly; error state displays correctly.

---

### Phase D: Quality of Life (Commits 12–15)

#### Commit 12 — Drag-and-Drop File Input

**Goal:** Allow users to drag a `.txt`, `.md`, or `.log` file onto the app to load its contents into the textarea.

**Files to create/modify:**
- `assets/js/drag-drop.js` — Drop zone handler
- `assets/css/layout.css` — Drop zone overlay styles
- `renderer.js` — Initialize drag-drop, populate textarea
- `main.js` — IPC handler to read file from disk (security: validate extension, size limit)

**Behavior:**
- Drop zone is the entire textarea area
- On drag-over: show blue border + "Drop file to load" overlay
- On drop: read file content (max 50 MB), populate textarea
- Supported formats: `.txt`, `.md`, `.log`, `.json`, `.html` — reject others with message
- On drop: auto-trigger preview update

**Test:** Drag a .txt file → content loads; drag a .exe → rejected with message.

---

#### Commit 13 — Extraction History Panel

**Goal:** Persist a history of past extractions so users can revisit, re-run, or compare results.

**Files to create/modify:**
- `assets/js/history.js` — History manager (save/load/render)
- `assets/css/history.css` — History panel styles (sidebar slide-in)
- `main.js` — IPC handlers: `save-history`, `load-history`, `delete-history`
- `renderer.js` — History panel toggle, selection handler

**Data model (stored in `data/history.json`):**
```json
[
  {
    "id": "20260218_143022_a1b2c3",
    "timestamp": "2026-02-18T14:30:22Z",
    "inputPreview": "CLAUDE.md\n# Project Overview...",
    "inputSizeBytes": 2400,
    "outputDir": "C:/Users/.../output_project",
    "filesSaved": 5,
    "status": "SUCCESS",
    "options": { "codeOnly": true, ... },
    "reportText": "=== ChatExtractor Report..."
  }
]
```

**UI:** Slide-in panel from the right edge (or a tab in the preview pane):
```
┌─ History ──────────────────────────────┐
│                                        │
│ 14:30  CLAUDE.md  [5 files] ✓          │
│ 13:15  API docs   [12 files] ✓         │
│ 12:00  Empty test [0 files] ✗          │
│                                        │
│ Click to view report                   │
│ [ Load input ] [ Re-run ] [ Delete ]   │
└────────────────────────────────────────┘
```

**Limit:** Keep last 50 entries. Input text is NOT stored (could be huge) — only a preview (first 200 chars).

**Test:** Run 3 extractions → history shows 3 entries; click entry → report displayed; delete → removed.

---

#### Commit 14 — Report Overlay (Modal) + Export

**Goal:** Replace the inline report box with a proper modal overlay. Add "Copy report" and "Export as JSON" buttons.

**Files to create/modify:**
- `assets/js/report-modal.js` — Modal logic, copy/export handlers
- `assets/css/modal.css` — Modal overlay styles (reuse from Commit 5)
- `renderer.js` — Show modal instead of inline report box

**Modal design:**
```
┌─ Extraction Report ─────────────── [X] ┐
│                                         │
│  ✓ SUCCESS — Saved 5 file(s)           │
│                                         │
│  ┌─ Details ────────────────────────┐   │
│  │ Input: 2.4 KB (156 lines)       │   │
│  │ Code blocks: 5 (5 with name)    │   │
│  │ Heuristic files: 2              │   │
│  │ Duration: 150ms                 │   │
│  └──────────────────────────────────┘   │
│                                         │
│  ┌─ Saved Files ────────────────────┐   │
│  │  + src/index.js                  │   │
│  │  + src/utils/helpers.js          │   │
│  │  + docs/README.md                │   │
│  │  + config/app.json               │   │
│  │  + CLAUDE.md                     │   │
│  └──────────────────────────────────┘   │
│                                         │
│  [ Copy to Clipboard ] [ Export JSON ]  │
│  [ Open Output Folder ]                │
└─────────────────────────────────────────┘
```

**New features:**
- "Copy to Clipboard" — copies the text report
- "Export JSON" — saves the structured report object as a `.json` file
- "Open Output Folder" — calls `shell.openPath(outputDir)` via IPC
- Keyboard: Escape → close; Ctrl+C within modal → copy report

**Test:** Run extraction → modal appears with correct data; copy works; export creates valid JSON.

---

#### Commit 15 — Dark Mode + Theme Toggle + Polish

**Goal:** Implement dark mode using the CSS variables from Commit 1. Add a toggle in the top bar. Final visual polish pass.

**Files to create/modify:**
- `assets/js/theme.js` — Theme toggle logic, `localStorage` persistence
- `assets/css/variables.css` — Finalize dark theme values
- All CSS files — Verify every component respects CSS variables
- `index.html` — Theme toggle button in top bar

**Top bar with toggle:**
```
┌──────────────────────────────────────────┐
│ ☰ Chat Extractor v3.1        [🌙] [☀]  │
└──────────────────────────────────────────┘
```

**Polish checklist:**
- [ ] All borders/shadows use CSS variables
- [ ] Focus rings visible on all interactive elements (accessibility)
- [ ] Textarea placeholder text styled per theme
- [ ] Report modal respects theme
- [ ] File tree icons respect theme
- [ ] Smooth color transition on theme change (200ms)
- [ ] System preference detection (`prefers-color-scheme`)
- [ ] Persist theme choice in `localStorage`

**Test:** Toggle theme → all components switch; reload → theme persists; system dark mode → auto-detected.

---

## Dependency Policy

**v3.1 adds ZERO new npm dependencies.** All UI enhancements use:
- Vanilla JavaScript (ES2020+)
- CSS Custom Properties + transitions
- HTML5 APIs (Drag and Drop, Clipboard, localStorage)
- Electron built-ins (dialog, shell, ipcMain/ipcRenderer)

This keeps the app lightweight, fast to build, and free of supply-chain risk.

---

## File Structure After v3.1

```
ChatExtractor/
  index.html
  main.js
  preload.js
  renderer.js
  package.json
  assets/
    css/
      variables.css
      layout.css
      components.css
      toolbar.css
      modal.css
      preview.css
      history.css
      instruction-builder.css
      animations.css
    js/
      split-pane.js
      drawer.js
      toolbar.js
      shortcuts.js
      create-dialog.js
      instruction-builder.js
      preview.js
      progress.js
      drag-drop.js
      history.js
      report-modal.js
      theme.js
  modules/
    parser.js
    extractor.js
    validator.js
    fileWriter.js
    classifier.js
    metalanguage.js
    reporter.js
  tests/
    (existing 10 test suites, 72 tests)
    toolbar.test.js          ← new
    instruction-builder.test.js ← new
    preview.test.js          ← new
    history.test.js          ← new
  docs/
    METALANGUAGE.md
    ROADMAP_v3.1.md          ← this file
  data/
    history.json             ← new (runtime, gitignored)
```

---

## Testing Strategy for v3.1

**Each commit must include:**
1. Unit tests for new JS modules (Jest, JSDOM for DOM testing)
2. Manual test checklist (documented in commit message)
3. Regression run: `npm test` — all 72+ tests must pass

**New test suites to add:**
| Suite | Tests | Covers |
|-------|-------|--------|
| `toolbar.test.js` | 8–10 | Insert at cursor, wrapping selection, snippet insertion |
| `instruction-builder.test.js` | 6–8 | Parse instructions from text, render list, sync back to text |
| `preview.test.js` | 5–7 | Tree generation from parser output, tab switching |
| `history.test.js` | 5–6 | Save/load/delete history entries, size limits |

---

## Implementation Order and Dependencies

```
Commit 1 (CSS + Layout)
  └─→ Commit 2 (Split Pane)
       └─→ Commit 8 (Live Preview)
            ├─→ Commit 9 (Content Preview)
            └─→ Commit 10 (Classification View)
  └─→ Commit 3 (Options Drawer)

Commit 4 (Toolbar Shell)
  └─→ Commit 5 (Create Dialog)
       └─→ Commit 6 (Instruction Builder)
  └─→ Commit 7 (Snippets + Shortcuts)

Commit 11 (Progress Bar) — independent
Commit 12 (Drag-and-Drop) — independent
Commit 13 (History) — independent
Commit 14 (Report Modal) — after Commit 5 (reuses modal CSS)
Commit 15 (Dark Mode) — last (polishes everything)
```

**Parallelizable work:**
- Phase A (1–3) and Phase B (4–7) can be developed in parallel by two people
- Commits 11, 12, 13 are independent and can be done in any order

---

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| Split pane performance with large input | Medium | Debounce preview updates (300ms); limit tree node count |
| Dark mode inconsistencies | Low | CSS variable audit in Commit 15; test every component |
| History file corruption | Low | Atomic JSON writes (existing pattern from fileWriter.js) |
| Keyboard shortcut conflicts with OS/Electron | Medium | Use `Ctrl+Shift+` prefix to avoid conflicts; make shortcuts configurable |
| Large textarea lag with toolbar insertions | Low | Use `requestAnimationFrame` for DOM updates after insertion |

---

## Post-v3.1 Ideas (v3.2+)

- **Monaco Editor** integration (replace textarea with full code editor — adds a dependency but transforms the experience)
- **Project templates** — pre-built instruction sets for common project types (Express API, React app, PHP CMS)
- **Diff view** — compare current extraction with previous run
- **Multi-file tabs** — edit multiple extracted files before saving
- **WebSocket live sync** — stream chat from a browser extension directly into the app
- **Plugin system** — custom extractors/classifiers loadable from `plugins/` directory
