/**
 * Integration tests for the full extraction pipeline.
 * Tests: parse → extract → validate → write.
 */
const fs = require("fs");
const path = require("path");
const parser = require("../modules/parser");
const extractor = require("../modules/extractor");
const validator = require("../modules/validator");
const fileWriter = require("../modules/fileWriter");
const {
  createTempDir,
  removeTempDir,
  listFilesRecursive,
  generateLargeChat,
  generateChatWithMarkdown,
  generateChatWithNestedPaths,
  generateEmptyChat,
} = require("./helpers");

describe("Pipeline integration tests", () => {
  let tempDir;

  beforeEach(() => { tempDir = createTempDir(); });
  afterEach(() => { removeTempDir(tempDir); });

  test("full pipeline: nested paths", async () => {
    const input = generateChatWithNestedPaths();
    const parsed = parser.parseChat(input);
    const extracted = await extractor.process(parsed);
    const validated = await validator.validate(extracted);
    const report = await fileWriter.writeProject(validated, tempDir);

    expect(report.written.length).toBe(3);
    expect(fs.existsSync(path.join(tempDir, "folderA", "folderB", "file.js"))).toBe(true);
    expect(fs.existsSync(path.join(tempDir, "src", "deep", "nested", "path", "to", "component.ts"))).toBe(true);
    expect(fs.existsSync(path.join(tempDir, "my-project.v2", "src", "utils-helper", "math.js"))).toBe(true);
  });

  test("full pipeline: .md files saved correctly", async () => {
    const input = generateChatWithMarkdown();
    const parsed = parser.parseChat(input);
    const extracted = await extractor.process(parsed);
    const validated = await validator.validate(extracted);
    const report = await fileWriter.writeProject(validated, tempDir);

    const mdFiles = report.written.filter(f => f.endsWith(".md"));
    expect(mdFiles.length).toBeGreaterThanOrEqual(2);

    const readme = fs.readFileSync(path.join(tempDir, "README.md"), "utf8");
    expect(readme).toContain("# My Project");
  });

  test("full pipeline: large chat (250 blocks)", async () => {
    const input = generateLargeChat(250);
    const parsed = parser.parseChat(input);
    const extracted = await extractor.process(parsed);
    const validated = await validator.validate(extracted);
    const report = await fileWriter.writeProject(validated, tempDir);

    expect(report.written.length).toBe(250);
    const allFiles = listFilesRecursive(tempDir);
    expect(allFiles.length).toBe(250);
  });

  test("empty chat: no files written", async () => {
    const input = generateEmptyChat();
    const parsed = parser.parseChat(input);
    const extracted = await extractor.process(parsed);
    const validated = await validator.validate(extracted);
    const report = await fileWriter.writeProject(validated, tempDir);

    expect(report.written.length).toBe(0);
  });
});
