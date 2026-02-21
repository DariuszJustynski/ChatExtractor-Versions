/**
 * Tests for modules/extractor.js
 * Simplified: options are { metalanguage, useAI }
 */
const extractor = require("../modules/extractor");
const {
  generateChatWithMarkdown,
  generateChatWithNestedPaths,
  generateChatWithCreateInstructions,
  generateLargeChat,
  generateEmptyChat,
} = require("./helpers");

describe("extractor.process (local mode)", () => {
  test("extracts fenced code blocks into files", async () => {
    const parsed = { raw: generateChatWithNestedPaths() };
    const result = await extractor.process(parsed);

    expect(Object.keys(result.files).length).toBe(3);
    expect(result.files["folderA/folderB/file.js"]).toContain("const x = 1");
    expect(result.report.codeBlocksFound).toBe(3);
    expect(result.report.mode).toBe("local");
  });

  test("extracts .md files from fenced blocks", async () => {
    const parsed = { raw: generateChatWithMarkdown() };
    const result = await extractor.process(parsed);

    expect(result.files["README.md"]).toContain("# My Project");
    expect(result.files["docs/FAQ.md"]).toContain("# FAQ");
  });

  test("handles large input with 200+ blocks", async () => {
    const parsed = { raw: generateLargeChat(250) };
    const result = await extractor.process(parsed);

    expect(Object.keys(result.files).length).toBe(250);
    expect(result.report.codeBlocksFound).toBe(250);
  });

  test("returns empty files for empty chat", async () => {
    const parsed = { raw: generateEmptyChat() };
    const result = await extractor.process(parsed);

    expect(Object.keys(result.files).length).toBe(0);
    expect(result.report.codeBlocksFound).toBe(0);
  });

  test("processes metalanguage when enabled", async () => {
    const parsed = { raw: generateChatWithCreateInstructions() };
    const result = await extractor.process(parsed, { metalanguage: true });

    expect(result.files["src/index.js"]).toBeDefined();
    expect(result.files["src/utils/helpers.js"]).toBeDefined();
    expect(result.files["docs/README.md"]).toBeDefined();
    expect(result.report.metalanguageInstructions).toBeGreaterThanOrEqual(3);
  });

  test("ignores metalanguage when disabled (default)", async () => {
    const parsed = { raw: generateChatWithCreateInstructions() };
    const result = await extractor.process(parsed);

    // Code blocks are still extracted, but metalanguage is ignored
    expect(result.report.metalanguageInstructions).toBe(0);
  });

  test("extracts document-as-file when first line is a filename", async () => {
    const input = "CLAUDE.md\n# Project\nThis is a project.";
    const parsed = { raw: input };
    const result = await extractor.process(parsed);

    expect(result.files["CLAUDE.md"]).toContain("# Project");
    expect(result.report.detectedFilesFound).toBeGreaterThan(0);
  });

  test("assigns unnamed blocks a generated name with extension", async () => {
    const input = [
      "Here is some code:",
      "```javascript",
      "const x = 1;",
      "```",
    ].join("\n");

    const parsed = { raw: input };
    const result = await extractor.process(parsed);

    const keys = Object.keys(result.files);
    expect(keys.length).toBe(1);
    expect(keys[0]).toMatch(/unnamed_block_1\.js/);
  });

  test("metalanguage create: dir/ prefixes all files", async () => {
    const input = [
      "create: myproject/",
      "",
      "1) package.json",
      '{ "name": "myproject" }',
      "2) src/index.js",
      "const x = 1;",
    ].join("\n");

    const parsed = { raw: input };
    const result = await extractor.process(parsed, { metalanguage: true });

    expect(result.report.metalanguageInstructions).toBe(1);
    const keys = Object.keys(result.files);
    // All files should be prefixed with myproject/
    for (const key of keys) {
      expect(key).toMatch(/^myproject\//);
    }
    expect(result.files["myproject/package.json"]).toContain('"name": "myproject"');
    expect(result.files["myproject/src/index.js"]).toContain("const x = 1");
  });
});
