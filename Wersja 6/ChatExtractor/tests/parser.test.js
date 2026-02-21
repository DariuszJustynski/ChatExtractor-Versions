/**
 * Tests for modules/parser.js
 * Step 1: Bug-reproducing tests for code block extraction.
 */
const parser = require("../modules/parser");
const {
  generateLargeChat,
  generateChatWithMarkdown,
  generateChatWithNestedPaths,
  generateEmptyChat,
} = require("./helpers");

describe("parser.parseChat", () => {
  test("extracts code blocks with filenames from chat", () => {
    const input = [
      "User: Create a hello world app.",
      "",
      "Assistant: Here is `src/index.js`:",
      "",
      "```javascript",
      'console.log("hello world");',
      "```",
    ].join("\n");

    const result = parser.parseChat(input);
    expect(result.codeBlocks).toBeDefined();
    expect(result.codeBlocks.length).toBe(1);
    expect(result.codeBlocks[0].filename).toBe("src/index.js");
    expect(result.codeBlocks[0].content).toContain('console.log("hello world")');
  });

  test("extracts multiple code blocks", () => {
    const input = [
      "Assistant: Here are the files:",
      "",
      "`server.js`:",
      "```javascript",
      "const http = require('http');",
      "```",
      "",
      "`utils.js`:",
      "```javascript",
      "module.exports = {};",
      "```",
    ].join("\n");

    const result = parser.parseChat(input);
    expect(result.codeBlocks.length).toBe(2);
    expect(result.codeBlocks[0].filename).toBe("server.js");
    expect(result.codeBlocks[1].filename).toBe("utils.js");
  });

  test("handles .md files in code blocks", () => {
    const input = generateChatWithMarkdown();
    const result = parser.parseChat(input);

    const mdBlocks = result.codeBlocks.filter(b => b.filename && b.filename.endsWith(".md"));
    expect(mdBlocks.length).toBeGreaterThanOrEqual(2);

    const readmeBlock = mdBlocks.find(b => b.filename === "README.md");
    expect(readmeBlock).toBeDefined();
    expect(readmeBlock.content).toContain("# My Project");

    const faqBlock = mdBlocks.find(b => b.filename === "docs/FAQ.md");
    expect(faqBlock).toBeDefined();
    expect(faqBlock.content).toContain("# FAQ");
  });

  test("handles nested directory paths", () => {
    const input = generateChatWithNestedPaths();
    const result = parser.parseChat(input);

    expect(result.codeBlocks.length).toBe(3);
    const filenames = result.codeBlocks.map(b => b.filename);
    expect(filenames).toContain("folderA/folderB/file.js");
    expect(filenames).toContain("src/deep/nested/path/to/component.ts");
    expect(filenames).toContain("my-project.v2/src/utils-helper/math.js");
  });

  test("handles large chat with 200+ code blocks", () => {
    const input = generateLargeChat(250);
    const result = parser.parseChat(input);

    expect(result.codeBlocks.length).toBe(250);
    // Check that all blocks have filenames and content
    for (const block of result.codeBlocks) {
      expect(block.filename).toBeTruthy();
      expect(block.content.length).toBeGreaterThan(0);
    }
  });

  test("returns empty codeBlocks for chat without code", () => {
    const input = generateEmptyChat();
    const result = parser.parseChat(input);

    expect(result.codeBlocks).toBeDefined();
    expect(result.codeBlocks.length).toBe(0);
  });

  test("preserves raw text", () => {
    const input = "Hello world\nLine 2";
    const result = parser.parseChat(input);
    expect(result.raw).toBe(input);
  });

  test("extracts code blocks without filename as unnamed", () => {
    const input = [
      "Here is some code:",
      "```",
      "const x = 1;",
      "```",
    ].join("\n");

    const result = parser.parseChat(input);
    expect(result.codeBlocks.length).toBe(1);
    expect(result.codeBlocks[0].filename).toBeNull();
    expect(result.codeBlocks[0].content).toContain("const x = 1;");
  });

  test("handles code blocks with language specifier but no filename", () => {
    const input = [
      "Example:",
      "```javascript",
      "const x = 1;",
      "```",
    ].join("\n");

    const result = parser.parseChat(input);
    expect(result.codeBlocks.length).toBe(1);
    expect(result.codeBlocks[0].language).toBe("javascript");
  });

  test("handles Windows backslash paths in filenames", () => {
    const input = [
      'Here is `src\\utils\\helper.js`:',
      "```javascript",
      "module.exports = {};",
      "```",
    ].join("\n");

    const result = parser.parseChat(input);
    expect(result.codeBlocks.length).toBe(1);
    // Parser should normalize to forward slashes
    expect(result.codeBlocks[0].filename).toBe("src/utils/helper.js");
  });
});
