/**
 * Chat text parser — extracts code blocks and files from LLM chat content.
 *
 * Deterministic, no API calls. Three strategies:
 *   1. Fenced code blocks (``` ... ```) — highest confidence
 *   2. Document-as-file: first line is a filename → save whole text as that file
 *   3. Numbered/labeled file sections: "N) filename.ext" or "filename.ext:" followed by content
 */
const path = require("path");

// ─── Known extensions ────────────────────────────────────────────────────────
const KNOWN_EXTENSIONS = new Set([
  "php", "js", "ts", "jsx", "tsx", "py", "rb", "java", "c", "cpp", "h",
  "cs", "go", "rs", "swift", "kt", "scala", "lua", "pl", "ex", "exs",
  "erl", "hs", "clj", "dart", "r", "m", "mm",
  "html", "htm", "css", "scss", "less", "sass", "vue", "svelte", "astro",
  "json", "yaml", "yml", "xml", "toml", "ini", "conf", "cfg", "env",
  "md", "markdown", "txt", "rst", "adoc",
  "sql", "graphql", "gql",
  "sh", "bash", "zsh", "fish", "ps1", "bat", "cmd",
  "dockerfile", "makefile", "gitignore", "gitattributes",
  "lock", "log", "csv", "tsv",
]);

// Patterns to detect filenames referenced BEFORE a code block (fenced context)
const FENCE_CONTEXT_PATTERNS = [
  /`([^`]+\.[a-zA-Z0-9]+)`/,            // `src/file.js`
  /\*\*([^*]+\.[a-zA-Z0-9]+)\*\*/,      // **src/file.js**
  /"([^"]+\.[a-zA-Z0-9]+)"/,            // "src/file.js"
  /(?:^|\s)([\w./-]+\.[a-zA-Z0-9]+)\s*:/,// src/file.js:
];

// Known code-fence languages
const KNOWN_LANGUAGES = new Set([
  "javascript", "js", "typescript", "ts", "python", "py", "java", "c", "cpp",
  "csharp", "cs", "go", "rust", "ruby", "rb", "php", "html", "css", "scss",
  "less", "json", "yaml", "yml", "xml", "sql", "bash", "sh", "shell",
  "powershell", "ps1", "dockerfile", "makefile", "markdown", "md", "text",
  "txt", "toml", "ini", "conf", "graphql", "swift", "kotlin", "r", "lua",
  "perl", "elixir", "erlang", "haskell", "scala", "clojure", "dart",
  "jsx", "tsx", "vue", "svelte", "astro",
]);

// ─── Utility functions ───────────────────────────────────────────────────────

function normalizeFilename(filename) {
  if (!filename) return null;
  return filename.trim().replace(/\\/g, "/").replace(/^\/+/, "");
}

function looksLikeFilePath(str) {
  if (!str) return false;
  const normalized = normalizeFilename(str);
  if (!normalized || normalized.length === 0) return false;
  if (/\s/.test(normalized)) return false;

  // Handle dotfiles like .gitignore, .env
  if (/^\.\w+$/.test(normalized)) {
    const ext = normalized.substring(1).toLowerCase();
    return KNOWN_EXTENSIONS.has(ext);
  }

  const dotIndex = normalized.lastIndexOf(".");
  if (dotIndex < 0) return false;
  const ext = normalized.substring(dotIndex + 1).toLowerCase();
  return ext.length >= 1 && ext.length <= 12 && KNOWN_EXTENSIONS.has(ext);
}

function isStandaloneFilename(line) {
  const trimmed = line.trim();
  if (!trimmed) return false;
  if (trimmed.length > 80) return false;
  if (/[,;!?]/.test(trimmed)) return false;
  if (/^(The|This|A|An|It|We|You|I|In|On|At|For|With|And|But|Or|If|When|How|What|Where|Why)\s/i.test(trimmed)) return false;
  return looksLikeFilePath(trimmed);
}

/**
 * Try to extract a filename from context lines (before a fenced code block).
 */
function extractFilename(contextLines) {
  for (let i = contextLines.length - 1; i >= 0; i--) {
    const line = contextLines[i];
    for (const pattern of FENCE_CONTEXT_PATTERNS) {
      const match = line.match(pattern);
      if (match && match[1] && looksLikeFilePath(match[1])) {
        return normalizeFilename(match[1]);
      }
    }
  }
  return null;
}

/**
 * Detect if a line is a "file header" — a line that introduces a new file.
 *
 * Matches patterns like:
 *   "1) package.json"
 *   "2) .gitignore"
 *   "3) config/app.config.json"
 *   "`src/index.js`:"
 *   "**src/index.js**:"
 *   "src/core/config.js"  (standalone filename on its own line)
 *   "N) filename (some description)"
 *
 * Does NOT match:
 *   "    serve.js"   — indented lines (directory tree listing)
 *   "      util.js"  — indented lines (directory tree listing)
 *
 * Returns the filename if this is a file header, or null.
 */
function detectFileHeader(line) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.length > 120) return null;

  // Check if line is indented (2+ leading spaces) — used to skip tree listings
  const leadingSpaces = line.match(/^(\s*)/)[1].length;
  const isIndented = leadingSpaces >= 2;

  // Pattern 1: "N) path/to/file.ext" or "N) .gitignore" or "N) file (desc)"
  // Numbered patterns are never tree listings, so don't check indentation
  const numberedMatch = trimmed.match(/^\d+\)\s+([\w./-]+\.\w+)/);
  if (numberedMatch && looksLikeFilePath(numberedMatch[1])) {
    return normalizeFilename(numberedMatch[1]);
  }
  // Pattern 1b: "N) .dotfile" (e.g., "2) .gitignore", "2) .env")
  const numberedDotfileMatch = trimmed.match(/^\d+\)\s+(\.\w+)/);
  if (numberedDotfileMatch) {
    const candidate = numberedDotfileMatch[1];
    const ext = candidate.substring(1).toLowerCase();
    if (KNOWN_EXTENSIONS.has(ext)) {
      return normalizeFilename(candidate);
    }
  }

  // Pattern 2: "`path/to/file.ext`:" or "`path/to/file.ext`"
  const backtickMatch = trimmed.match(/^`([^`]+\.[a-zA-Z0-9]+)`\s*:?\s*$/);
  if (backtickMatch && looksLikeFilePath(backtickMatch[1])) {
    return normalizeFilename(backtickMatch[1]);
  }

  // Pattern 2b: "Here is `path/to/file.ext`:" or "And `file.js`:" (short phrase + backtick)
  const midLineBacktickMatch = trimmed.match(/^.{1,30}`([^`]+\.[a-zA-Z0-9]+)`\s*:?\s*$/);
  if (midLineBacktickMatch && looksLikeFilePath(midLineBacktickMatch[1])) {
    return normalizeFilename(midLineBacktickMatch[1]);
  }

  // Pattern 3: "**path/to/file.ext**:" or "**path/to/file.ext**"
  const boldMatch = trimmed.match(/^\*\*([^*]+\.[a-zA-Z0-9]+)\*\*\s*:?\s*$/);
  if (boldMatch && looksLikeFilePath(boldMatch[1])) {
    return normalizeFilename(boldMatch[1]);
  }

  // For patterns 4-6, skip indented lines (directory tree listings)
  if (isIndented) return null;

  // Pattern 4: "path/to/file.ext:" (must have a path separator to avoid matching random words)
  const colonMatch = trimmed.match(/^([\w.-]+\/[\w./-]+\.\w+)\s*:?\s*$/);
  if (colonMatch && looksLikeFilePath(colonMatch[1])) {
    return normalizeFilename(colonMatch[1]);
  }

  // Pattern 5: Standalone filename (entire line is just a filename)
  if (isStandaloneFilename(trimmed)) {
    return normalizeFilename(trimmed);
  }

  // Pattern 6: Standalone filename with path but no colon requirement
  // "src/core/config.js" alone on a line
  const standalonePathMatch = trimmed.match(/^([\w.-]+\/[\w./-]+\.\w+)$/);
  if (standalonePathMatch && looksLikeFilePath(standalonePathMatch[1])) {
    return normalizeFilename(standalonePathMatch[1]);
  }

  return null;
}

/**
 * Detect if a line is a "section group header" — a descriptive numbered line
 * that groups related files (e.g., "6) Kod: core", "9) CLI: archiwizacja (downloader + md + index)").
 * Also detects parenthesized commentary (e.g., "(Ten plik jest importowany wyzej...)").
 *
 * These lines should be stripped from file content.
 */
function isNonContentLine(line) {
  const trimmed = line.trim();
  if (!trimmed) return false;

  // Numbered group header: "N) some text" where text is NOT a valid filename
  if (/^\d+\)\s+/.test(trimmed)) {
    // If detectFileHeader would match this as a file, it's NOT a non-content line
    // But if it has no extension, it's a group header like "6) Kod: core"
    const afterNumber = trimmed.replace(/^\d+\)\s+/, "");
    if (!looksLikeFilePath(afterNumber.split(/\s/)[0]) && !looksLikeFilePath(afterNumber)) {
      return true;
    }
  }

  // Parenthesized commentary: "(Ten plik jest importowany...)"
  if (/^\(.*\)\.?$/.test(trimmed) && trimmed.length > 10) {
    return true;
  }

  return false;
}

function parseFenceLanguage(fenceLine) {
  const trimmed = fenceLine.trim();
  const match = trimmed.match(/^`{3,}(\S*)/);
  if (match && match[1]) {
    return match[1].toLowerCase() || null;
  }
  return null;
}

function languageToExtension(lang) {
  if (!lang) return null;
  const map = {
    javascript: ".js", js: ".js", typescript: ".ts", ts: ".ts",
    python: ".py", py: ".py", java: ".java",
    c: ".c", cpp: ".cpp", csharp: ".cs", cs: ".cs",
    go: ".go", rust: ".rs", ruby: ".rb", rb: ".rb",
    php: ".php", html: ".html", css: ".css", scss: ".scss",
    json: ".json", yaml: ".yml", yml: ".yml", xml: ".xml",
    sql: ".sql", bash: ".sh", sh: ".sh", shell: ".sh",
    powershell: ".ps1", ps1: ".ps1",
    markdown: ".md", md: ".md",
    dockerfile: ".dockerfile", makefile: ".makefile",
    text: ".txt", txt: ".txt",
    toml: ".toml", ini: ".ini",
    jsx: ".jsx", tsx: ".tsx", vue: ".vue", svelte: ".svelte",
  };
  return map[lang] || null;
}

// ─── Strategy 1: Fenced code blocks ─────────────────────────────────────────

function extractFencedCodeBlocks(lines) {
  const codeBlocks = [];

  let inCodeBlock = false;
  let currentBlockLines = [];
  let currentBlockLanguage = null;
  let currentBlockStartLine = 0;
  let contextLines = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!inCodeBlock) {
      if (trimmed.startsWith("```")) {
        inCodeBlock = true;
        currentBlockLines = [];
        currentBlockLanguage = parseFenceLanguage(trimmed);
        currentBlockStartLine = i;
      } else {
        if (trimmed.length > 0) {
          contextLines.push(line);
          if (contextLines.length > 3) contextLines.shift();
        }
      }
    } else {
      if (trimmed === "```" || /^`{3,}$/.test(trimmed)) {
        const filename = extractFilename(contextLines);
        codeBlocks.push({
          filename,
          language: currentBlockLanguage,
          content: currentBlockLines.join("\n"),
          startLine: currentBlockStartLine,
          endLine: i,
          source: "fenced",
        });
        inCodeBlock = false;
        currentBlockLines = [];
        contextLines = [];
      } else {
        currentBlockLines.push(line);
      }
    }
  }

  // Handle unclosed code block
  if (inCodeBlock && currentBlockLines.length > 0) {
    const filename = extractFilename(contextLines);
    codeBlocks.push({
      filename,
      language: currentBlockLanguage,
      content: currentBlockLines.join("\n"),
      startLine: currentBlockStartLine,
      endLine: lines.length - 1,
      source: "fenced",
    });
  }

  return { codeBlocks };
}

// ─── Strategy 2: Document-as-file ───────────────────────────────────────────

function detectDocumentAsFile(lines) {
  for (let i = 0; i < lines.length && i < 5; i++) {
    const trimmed = lines[i].trim();
    if (trimmed.length === 0) continue;

    if (isStandaloneFilename(trimmed)) {
      const contentLines = lines.slice(i + 1);
      return {
        filename: normalizeFilename(trimmed),
        content: contentLines.join("\n").trim(),
        startLine: i,
        endLine: lines.length - 1,
        source: "document-as-file",
      };
    }
    break;
  }
  return null;
}

// ─── Strategy 3: Section-based file extraction ──────────────────────────────

/**
 * Scan for file headers (lines that introduce a new file) and capture
 * everything between consecutive file headers as that file's content.
 *
 * This handles project specs where files are listed sequentially:
 *   "1) package.json"
 *   {   "name": "myapp" ... }
 *   "2) .gitignore"
 *   node_modules/ ...
 *   "src/core/config.js"
 *   import fs from "node:fs"; ...
 */
function extractFileSections(lines, alreadyCapturedRanges) {
  const results = [];

  function isInCapturedRange(lineNum) {
    for (const [start, end] of alreadyCapturedRanges) {
      if (lineNum >= start && lineNum <= end) return true;
    }
    return false;
  }

  // First pass: find all file header lines
  const headers = [];
  for (let i = 0; i < lines.length; i++) {
    if (isInCapturedRange(i)) continue;
    const filename = detectFileHeader(lines[i]);
    if (filename) {
      headers.push({ lineNum: i, filename });
    }
  }

  // If we found fewer than 2 file headers, this isn't a multi-file document
  // (Single file header is handled by document-as-file strategy)
  if (headers.length < 2) return results;

  // Second pass: for each file header, content is everything from header+1
  // until the next file header (or end of text)
  for (let h = 0; h < headers.length; h++) {
    const startLine = headers[h].lineNum + 1;
    const endLine = (h + 1 < headers.length) ? headers[h + 1].lineNum - 1 : lines.length - 1;

    if (startLine > endLine) continue;

    // Collect content lines (skip captured ranges and non-content lines)
    const contentLines = [];
    for (let i = startLine; i <= endLine; i++) {
      if (isInCapturedRange(i)) continue;
      // Skip group headers and commentary that bleed into file content
      if (isNonContentLine(lines[i])) continue;
      contentLines.push(lines[i]);
    }

    // Trim leading and trailing blank lines
    while (contentLines.length > 0 && contentLines[0].trim().length === 0) contentLines.shift();
    while (contentLines.length > 0 && contentLines[contentLines.length - 1].trim().length === 0) contentLines.pop();

    if (contentLines.length === 0) continue;

    const content = contentLines.join("\n");

    results.push({
      filename: headers[h].filename,
      content,
      startLine: headers[h].lineNum,
      endLine,
      source: "section",
    });
  }

  return results;
}

// ─── Main parser ─────────────────────────────────────────────────────────────

/**
 * Parse chat text and extract all files.
 *
 * Returns:
 *   {
 *     raw: string,
 *     codeBlocks: [{ filename, language, content, startLine, endLine, source }],
 *     detectedFiles: [{ filename, content, startLine, endLine, source }],
 *   }
 */
function parseChat(text) {
  if (!text || typeof text !== "string") {
    return { raw: text || "", codeBlocks: [], detectedFiles: [] };
  }

  const lines = text.split("\n");

  // Strategy 1: Fenced code blocks (highest confidence)
  const { codeBlocks } = extractFencedCodeBlocks(lines);

  const detectedFiles = [];
  const seenFilenames = new Set();

  // Track which lines are captured by fenced blocks
  const capturedRanges = codeBlocks.map(b => [b.startLine, b.endLine]);

  for (const block of codeBlocks) {
    if (block.filename) seenFilenames.add(block.filename);
  }

  // Strategy 2: Document-as-file (first line is a filename)
  const docFile = detectDocumentAsFile(lines);
  if (docFile && !seenFilenames.has(docFile.filename)) {
    // Only use document-as-file if we didn't find section headers
    // (We check for sections first to see if it's a multi-file document)
    const sections = extractFileSections(lines, capturedRanges);
    if (sections.length >= 2) {
      // Multi-file document — use sections instead of document-as-file
      for (const section of sections) {
        if (!seenFilenames.has(section.filename)) {
          detectedFiles.push(section);
          seenFilenames.add(section.filename);
        }
      }
    } else {
      // Single file document
      detectedFiles.push(docFile);
      seenFilenames.add(docFile.filename);
    }
  } else if (codeBlocks.length === 0) {
    // No fenced blocks and no document-as-file — try section extraction
    const sections = extractFileSections(lines, capturedRanges);
    for (const section of sections) {
      if (!seenFilenames.has(section.filename)) {
        detectedFiles.push(section);
        seenFilenames.add(section.filename);
      }
    }
  }

  return { raw: text, codeBlocks, detectedFiles };
}

module.exports = { parseChat, looksLikeFilePath, normalizeFilename, languageToExtension };
