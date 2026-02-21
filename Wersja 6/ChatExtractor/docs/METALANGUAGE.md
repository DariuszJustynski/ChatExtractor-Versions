# ChatExtractor Metalanguage

## Overview

ChatExtractor supports a **metalanguage** that allows you to explicitly declare which files should be created from your chat. This is more reliable than heuristic code-block extraction and gives you full control over the output structure.

## How to Write Instructions

### Method 1: Marked Instruction Block (Recommended)

Wrap your instructions in `[CHATEXTRACTOR_INSTRUCTIONS]` markers:

```
[CHATEXTRACTOR_INSTRUCTIONS]
create: src/index.js
create: src/utils/helpers.js
create: docs/README.md
[/CHATEXTRACTOR_INSTRUCTIONS]
```

These markers are unambiguous and will never be confused with regular text content.

### Method 2: Fenced Code Block

Use a code fence with the `chatextractor` language identifier:

    ```chatextractor
    create: src/index.js
    create: tests/index.test.js
    ```

This integrates well with markdown-based chats and is also unambiguous.

### Method 3: Inline create: (Optional, Less Safe)

Standalone `create:` lines outside of any markers:

```
create: src/index.js
create: src/utils.js
```

**Warning:** This mode must be explicitly enabled via two settings:
1. "Interpret create: instructions" must be ON
2. "Require block markers" must be OFF
3. "Allow inline create:" must be ON

Without all three, inline lines are ignored to prevent false positives.

## Syntax

### Simple Declaration

```
create: path/to/file.ext
```

Declares that a file should be created. The content is taken from the nearest matching code block in the chat (matched by filename).

### Inline Content (EOF)

```
create: path/to/file.ext <<EOF
...file content here...
EOF
```

Embeds the file content directly within the instruction block. Everything between `<<EOF` and the closing `EOF` line becomes the file content.

## Examples

### Creating a Project Structure

```
[CHATEXTRACTOR_INSTRUCTIONS]
create: src/index.js
create: src/components/App.jsx
create: src/utils/api.js
create: package.json
create: README.md
[/CHATEXTRACTOR_INSTRUCTIONS]
```

Then provide the corresponding code blocks in the chat:

    `src/index.js`:
    ```javascript
    import { App } from './components/App';
    // ...
    ```

### Creating README and Documentation

```
[CHATEXTRACTOR_INSTRUCTIONS]
create: README.md <<EOF
# My Project

A description of the project.

## Installation

Run `npm install` to get started.
EOF
create: docs/FAQ.md <<EOF
# FAQ

## How do I install?

Run `npm install`.
EOF
[/CHATEXTRACTOR_INSTRUCTIONS]
```

### Creating Multiple Files with Content

```
[CHATEXTRACTOR_INSTRUCTIONS]
create: config/app.json <<EOF
{
  "name": "myapp",
  "port": 3000
}
EOF
create: scripts/setup.sh <<EOF
#!/bin/bash
echo "Setting up..."
npm install
npm run build
EOF
[/CHATEXTRACTOR_INSTRUCTIONS]
```

## UI Checkbox Behavior

| Checkbox | Effect |
|---|---|
| **Interpret create: instructions** | Master switch. When OFF, all `create:` lines are treated as plain text. |
| **Require block markers** | When ON, only `create:` inside `[CHATEXTRACTOR_INSTRUCTIONS]` or `` ```chatextractor `` blocks are processed. |
| **Allow inline create:** | When ON (and markers not required), standalone `create:` lines are also processed. |

### Priority Order

1. **Marked blocks** (`[CHATEXTRACTOR_INSTRUCTIONS]` or `` ```chatextractor ``) — highest priority, always reliable
2. **Inline `create:` lines** — only when checkbox is enabled AND "require markers" is OFF AND "allow inline" is ON
3. **Code block heuristics** — lowest priority, always active

### Side Effects

- When metalanguage is enabled and a `create:` instruction has inline content (EOF), that content **overrides** any code block with the same filename.
- When a `create:` instruction has no content and no matching code block exists, it is logged as a TODO item in the report.
- Metalanguage instructions do not automatically overwrite existing files on disk — the standard overwrite behavior applies (files are written fresh each extraction).

## Security

### Path Traversal Protection

ChatExtractor validates all file paths to ensure they stay within the output directory:

- Paths like `../../../etc/passwd` are **rejected**
- Paths like `src/../../outside.js` that resolve outside the output dir are **rejected**
- Rejected files appear in the execution report with a clear reason

### Forbidden Character Sanitization

On Windows, characters like `< > : " | ? *` are automatically replaced with underscores. A warning is included in the report when sanitization occurs.

### Recommendations

1. Always use marked instruction blocks for maximum reliability
2. Review the execution report after each run
3. Use the "Require block markers" option (enabled by default) to prevent accidental interpretation of tutorial text as instructions
