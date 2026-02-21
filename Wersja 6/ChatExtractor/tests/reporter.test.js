/**
 * Tests for modules/reporter.js
 */
const reporter = require("../modules/reporter");

describe("reporter.generateReport", () => {
  test("returns SUCCESS when files were saved", () => {
    const report = reporter.generateReport({
      extractorReport: { codeBlocksFound: 3, codeBlocksWithFilename: 3, mode: "local" },
      writerReport: { written: ["a.js", "b.js", "c.js"], rejected: [], outputDir: "/tmp/out", durationMs: 50 },
      inputText: "some chat text here",
      startTime: Date.now() - 100,
    });

    expect(report.status).toBe("SUCCESS");
    expect(report.filesSaved).toBe(3);
    expect(report.filesRejected).toBe(0);
  });

  test("returns FAILED when nothing found", () => {
    const report = reporter.generateReport({
      extractorReport: { codeBlocksFound: 0, mode: "local" },
      writerReport: { written: [], rejected: [], outputDir: "/tmp/out" },
      inputText: "no code here",
      startTime: Date.now() - 50,
    });

    expect(report.status).toBe("FAILED");
    expect(report.summary).toContain("No files found");
    expect(report.suggestions.length).toBeGreaterThan(0);
  });

  test("returns FAILED when files detected but none saved", () => {
    const report = reporter.generateReport({
      extractorReport: { codeBlocksFound: 2, mode: "local" },
      writerReport: {
        written: [],
        rejected: [
          { filename: "../bad.js", reason: "Path traversal" },
          { filename: "../worse.js", reason: "Path traversal" },
        ],
        outputDir: "/tmp/out",
      },
      inputText: "chat with code",
      startTime: Date.now() - 50,
    });

    expect(report.status).toBe("FAILED");
    expect(report.filesRejected).toBe(2);
    expect(report.warnings.length).toBeGreaterThan(0);
  });

  test("includes input size in report", () => {
    const longText = "x".repeat(10000);
    const report = reporter.generateReport({
      extractorReport: { codeBlocksFound: 1, mode: "local" },
      writerReport: { written: ["file.js"], rejected: [], outputDir: "/tmp" },
      inputText: longText,
      startTime: Date.now() - 100,
    });

    expect(report.inputSizeHuman).toContain("KB");
    expect(report.inputLineCount).toBe(1);
  });
});

describe("reporter.formatReport", () => {
  test("formats a SUCCESS report as readable text", () => {
    const report = {
      status: "SUCCESS",
      summary: "Saved 2 file(s)",
      inputSizeHuman: "1.5 KB",
      inputLineCount: 50,
      codeBlocksFound: 2,
      codeBlocksWithFilename: 2,
      codeBlocksWithoutFilename: 0,
      detectedFilesFound: 0,
      metalanguageInstructions: 0,
      extractionMode: "local",
      aiUsed: false,
      filesSaved: 2,
      filesRejected: 0,
      savedPaths: ["src/a.js", "src/b.js"],
      rejectedDetails: [],
      outputDir: "/tmp/out",
      totalDurationMs: 150,
      warnings: [],
      suggestions: [],
    };

    const text = reporter.formatReport(report);
    expect(text).toContain("SUCCESS");
    expect(text).toContain("src/a.js");
    expect(text).toContain("src/b.js");
    expect(text).toContain("Code blocks: 2");
  });

  test("formats a FAILED report with suggestions", () => {
    const report = {
      status: "FAILED",
      summary: "No files found",
      inputSizeHuman: "500 B",
      inputLineCount: 10,
      codeBlocksFound: 0,
      codeBlocksWithFilename: 0,
      codeBlocksWithoutFilename: 0,
      detectedFilesFound: 0,
      metalanguageInstructions: 0,
      extractionMode: "local",
      aiUsed: false,
      filesSaved: 0,
      filesRejected: 0,
      savedPaths: [],
      rejectedDetails: [],
      outputDir: "/tmp/out",
      totalDurationMs: 50,
      warnings: [],
      suggestions: ["Check code blocks.", "Enable metalanguage."],
    };

    const text = reporter.formatReport(report);
    expect(text).toContain("FAILED");
    expect(text).toContain("Check code blocks.");
  });
});
