/**
 * Integration tests with real-world input patterns.
 * Full pipeline: parse → extract → validate → write.
 */
const fs = require("fs");
const path = require("path");
const parser = require("../modules/parser");
const extractor = require("../modules/extractor");
const validator = require("../modules/validator");
const fileWriter = require("../modules/fileWriter");
const reporter = require("../modules/reporter");
const { createTempDir, removeTempDir } = require("./helpers");

describe("Real-world pipeline tests", () => {
  let tempDir;

  beforeEach(() => { tempDir = createTempDir(); });
  afterEach(() => { removeTempDir(tempDir); });

  test("CLAUDE.md as first line → saves entire content as CLAUDE.md", async () => {
    const input = [
      "CLAUDE.md",
      "# Project Overview",
      "",
      "This repository contains a pure PHP CMS.",
      "The goal is to implement CMS v3.",
    ].join("\n");

    const parsed = parser.parseChat(input);
    const extracted = await extractor.process(parsed);
    const validated = await validator.validate(extracted);
    const writerReport = await fileWriter.writeProject(validated, tempDir);

    expect(writerReport.written).toContain("CLAUDE.md");
    expect(fs.existsSync(path.join(tempDir, "CLAUDE.md"))).toBe(true);

    const savedContent = fs.readFileSync(path.join(tempDir, "CLAUDE.md"), "utf8");
    expect(savedContent).toContain("# Project Overview");
    expect(savedContent).toContain("CMS v3");
  });

  test("full real-world fixture produces CLAUDE.md", async () => {
    const fixturePath = path.join(__dirname, "fixtures", "real-world-chat.txt");
    if (!fs.existsSync(fixturePath)) return;

    const input = fs.readFileSync(fixturePath, "utf8");
    const parsed = parser.parseChat(input);
    const extracted = await extractor.process(parsed);
    const validated = await validator.validate(extracted);
    const writerReport = await fileWriter.writeProject(validated, tempDir);

    expect(writerReport.written).toContain("CLAUDE.md");
    const savedContent = fs.readFileSync(path.join(tempDir, "CLAUDE.md"), "utf8");
    expect(savedContent).toContain("PHP CMS");
  });

  test("report shows SUCCESS for document extraction", async () => {
    const input = "CLAUDE.md\n# Project Overview\nThis is a project description.";
    const startTime = Date.now();

    const parsed = parser.parseChat(input);
    const extracted = await extractor.process(parsed);
    const validated = await validator.validate(extracted);
    const writerReport = await fileWriter.writeProject(validated, tempDir);

    const report = reporter.generateReport({
      extractorReport: extracted.report,
      writerReport,
      inputText: input,
      startTime,
    });

    expect(report.status).toBe("SUCCESS");
    expect(report.filesSaved).toBe(1);
    expect(report.savedPaths).toContain("CLAUDE.md");
  });

  test("chat with fenced code blocks works (regression)", async () => {
    const input = [
      "Here is `src/index.js`:",
      "```javascript",
      'console.log("hello");',
      "```",
      "",
      "And `src/utils.js`:",
      "```javascript",
      "module.exports = {};",
      "```",
    ].join("\n");

    const parsed = parser.parseChat(input);
    const extracted = await extractor.process(parsed);
    const validated = await validator.validate(extracted);
    const writerReport = await fileWriter.writeProject(validated, tempDir);

    expect(writerReport.written.length).toBe(2);
    expect(writerReport.written).toContain("src/index.js");
    expect(writerReport.written).toContain("src/utils.js");
  });

  test("no false positives for plain text without filenames", async () => {
    const input = [
      "This is a project description with no filenames or code.",
      "It just talks about concepts and ideas.",
      "Node.js is a JavaScript runtime.",
    ].join("\n");

    const parsed = parser.parseChat(input);
    const extracted = await extractor.process(parsed);
    expect(Object.keys(extracted.files).length).toBe(0);
  });

  test("section-based extraction: multi-file project spec", async () => {
    const input = [
      "Project files:",
      "1) package.json",
      '{ "name": "myapp" }',
      "2) src/index.js",
      "const http = require('http');",
      "const server = http.createServer((req, res) => {",
      "  res.end('OK');",
      "});",
      "server.listen(3000);",
    ].join("\n");

    const parsed = parser.parseChat(input);
    const extracted = await extractor.process(parsed);
    const validated = await validator.validate(extracted);
    const writerReport = await fileWriter.writeProject(validated, tempDir);

    expect(writerReport.written).toContain("package.json");
    expect(writerReport.written).toContain("src/index.js");
    const content = fs.readFileSync(path.join(tempDir, "src", "index.js"), "utf8");
    expect(content).toContain("http.createServer");
  });

  test("validator does not corrupt extracted JS code", async () => {
    const input = [
      "Here is `app.js`:",
      "```javascript",
      "const x = 1;",
      "const y = 2;",
      "```",
    ].join("\n");

    const parsed = parser.parseChat(input);
    const extracted = await extractor.process(parsed);
    const validated = await validator.validate(extracted);

    // Must NOT have any added comments or hints
    expect(validated.files["app.js"]).toBe("const x = 1;\nconst y = 2;");
  });
});
