/**
 * Test helpers and fixture generators for ChatExtractor tests.
 */
const fs = require("fs");
const path = require("path");
const os = require("os");

/**
 * Creates a temporary directory for test output.
 * Returns the path. Caller is responsible for cleanup.
 */
function createTempDir(prefix = "chatextractor-test-") {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

/**
 * Recursively removes a directory and its contents.
 */
function removeTempDir(dirPath) {
  if (dirPath && fs.existsSync(dirPath)) {
    fs.rmSync(dirPath, { recursive: true, force: true });
  }
}

/**
 * Lists all files in a directory recursively, returning relative paths.
 */
function listFilesRecursive(dirPath, basePath = dirPath) {
  const results = [];
  if (!fs.existsSync(dirPath)) return results;
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...listFilesRecursive(fullPath, basePath));
    } else {
      results.push(path.relative(basePath, fullPath));
    }
  }
  return results;
}

/**
 * Generates a chat fixture string with N code blocks.
 * Each code block is assigned a unique filename path.
 */
function generateLargeChat(numBlocks, avgBlockSizeBytes = 500) {
  const lines = [];
  lines.push("User: Please create a large project with many files.\n");
  lines.push("Assistant: Sure! Here are the files:\n");

  const dirs = [
    "src/components", "src/utils", "src/services", "lib/helpers",
    "tests/unit", "tests/integration", "docs", "config",
    "src/models", "src/controllers", "src/middleware", "public/assets"
  ];

  for (let i = 0; i < numBlocks; i++) {
    const dir = dirs[i % dirs.length];
    const ext = [".js", ".ts", ".md", ".json", ".css"][i % 5];
    const filename = `${dir}/file${i}${ext}`;

    lines.push(`\nHere is \`${filename}\`:\n`);
    lines.push("```" + (ext === ".js" ? "javascript" : ext === ".ts" ? "typescript" : ext === ".md" ? "markdown" : ext === ".json" ? "json" : "css"));

    // Generate content of approximately avgBlockSizeBytes
    const contentLines = [];
    let totalSize = 0;
    const lineContent = `// File ${i}: ${filename} - line `;
    let lineNum = 0;
    while (totalSize < avgBlockSizeBytes) {
      const line = lineContent + lineNum++;
      contentLines.push(line);
      totalSize += line.length + 1;
    }
    lines.push(contentLines.join("\n"));
    lines.push("```\n");
  }

  return lines.join("\n");
}

/**
 * Generates a chat fixture with markdown files (.md).
 */
function generateChatWithMarkdown() {
  return [
    "User: Create a README and documentation files.",
    "",
    "Assistant: Here are the documentation files:",
    "",
    "First, `README.md`:",
    "",
    "```markdown",
    "# My Project",
    "",
    "This is a sample project.",
    "",
    "## Installation",
    "",
    "Run `npm install` to get started.",
    "",
    "## Usage",
    "",
    "```",
    "npm start",
    "```",
    "```",
    "",
    "Next, `docs/FAQ.md`:",
    "",
    "```markdown",
    "# FAQ",
    "",
    "## Question 1: How do I install?",
    "",
    "Run npm install.",
    "",
    "## Question 2: Supported platforms?",
    "",
    "Windows, macOS, and Linux.",
    "```",
    "",
    "And a config file `config/default.json`:",
    "",
    "```json",
    '{',
    '  "port": 3000,',
    '  "debug": true',
    '}',
    "```",
  ].join("\n");
}

/**
 * Generates a chat with nested directory paths.
 */
function generateChatWithNestedPaths() {
  return [
    "User: Create files with nested paths.",
    "",
    "Assistant: Here are the files:",
    "",
    "`folderA/folderB/file.js`:",
    "```javascript",
    "const x = 1;",
    "module.exports = x;",
    "```",
    "",
    "`src/deep/nested/path/to/component.ts`:",
    "```typescript",
    'export const Component = () => "hello";',
    "```",
    "",
    "`my-project.v2/src/utils-helper/math.js`:",
    "```javascript",
    "const add = (a, b) => a + b;",
    "module.exports = { add };",
    "```",
  ].join("\n");
}

/**
 * Generates a chat with the create: metalanguage.
 */
function generateChatWithCreateInstructions() {
  return [
    "User: Create a project with explicit instructions.",
    "",
    "Assistant: Here is the project setup:",
    "",
    "[CHATEXTRACTOR_INSTRUCTIONS]",
    "create: src/index.js",
    "create: src/utils/helpers.js",
    "create: docs/README.md",
    "[/CHATEXTRACTOR_INSTRUCTIONS]",
    "",
    "`src/index.js`:",
    "```javascript",
    'console.log("hello");',
    "```",
    "",
    "`src/utils/helpers.js`:",
    "```javascript",
    "module.exports = { greet: () => 'hi' };",
    "```",
    "",
    "`docs/README.md`:",
    "```markdown",
    "# Documentation",
    "",
    "This is the docs.",
    "```",
  ].join("\n");
}

/**
 * Generates a chat with create: instructions using EOF content blocks.
 */
function generateChatWithCreateEOF() {
  return [
    "User: Create files with inline content.",
    "",
    "Assistant:",
    "",
    "[CHATEXTRACTOR_INSTRUCTIONS]",
    "create: config/app.json <<EOF",
    '{',
    '  "name": "myapp",',
    '  "version": "1.0.0"',
    '}',
    "EOF",
    "create: scripts/setup.sh <<EOF",
    "#!/bin/bash",
    'echo "Setting up..."',
    "npm install",
    "EOF",
    "[/CHATEXTRACTOR_INSTRUCTIONS]",
  ].join("\n");
}

/**
 * Generates a chat with markdown code-fence variant of create instructions.
 */
function generateChatWithFencedInstructions() {
  return [
    "User: Create a project.",
    "",
    "Assistant:",
    "",
    "```chatextractor",
    "create: src/app.js",
    "create: tests/app.test.js",
    "```",
    "",
    "`src/app.js`:",
    "```javascript",
    'module.exports = { run: () => "running" };',
    "```",
    "",
    "`tests/app.test.js`:",
    "```javascript",
    'const app = require("../src/app");',
    'test("runs", () => expect(app.run()).toBe("running"));',
    "```",
  ].join("\n");
}

/**
 * Generates a chat with mixed instructional and full-text content.
 */
function generateMixedContent() {
  return [
    "User: Write me an article about JavaScript and also create some utility code.",
    "",
    "Assistant: Here is the article and the code.",
    "",
    "# Understanding JavaScript Closures",
    "",
    "JavaScript closures are a fundamental concept in the language. A closure is created",
    "when a function retains access to variables from its outer (enclosing) scope, even",
    "after the outer function has returned. This behavior is what makes closures so",
    "powerful and versatile in JavaScript programming.",
    "",
    "Closures enable powerful patterns such as data privacy, factory functions, and",
    "functional programming techniques. They are extensively used in modern frameworks",
    "like React, Vue, and Angular for state management and event handling.",
    "",
    "## How Closures Work",
    "",
    "When a function is defined inside another function, the inner function has access",
    "to the outer function's variables. This is the essence of a closure. The inner",
    "function 'closes over' the variables from the outer scope.",
    "",
    "## Practical Applications",
    "",
    "Closures are used for module patterns, callbacks, event handlers, and iterators.",
    "They form the backbone of asynchronous JavaScript programming.",
    "",
    "---",
    "",
    "Now here is the utility code:",
    "",
    "Step 1: Create the closure utility.",
    "Step 2: Run the tests.",
    "Step 3: Paste this into the terminal: npm test",
    "",
    "`src/closure-utils.js`:",
    "```javascript",
    "function createCounter() {",
    "  let count = 0;",
    "  return {",
    "    increment: () => ++count,",
    "    decrement: () => --count,",
    "    getCount: () => count",
    "  };",
    "}",
    "module.exports = { createCounter };",
    "```",
  ].join("\n");
}

/**
 * Generates a chat that would result in empty extraction (no code blocks).
 */
function generateEmptyChat() {
  return [
    "User: Tell me about Node.js",
    "",
    "Assistant: Node.js is a JavaScript runtime built on Chrome's V8 engine.",
    "It allows you to run JavaScript on the server side.",
    "It uses an event-driven, non-blocking I/O model.",
  ].join("\n");
}

module.exports = {
  createTempDir,
  removeTempDir,
  listFilesRecursive,
  generateLargeChat,
  generateChatWithMarkdown,
  generateChatWithNestedPaths,
  generateChatWithCreateInstructions,
  generateChatWithCreateEOF,
  generateChatWithFencedInstructions,
  generateMixedContent,
  generateEmptyChat,
};
