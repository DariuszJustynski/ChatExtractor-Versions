require("dotenv").config();

const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const path = require("path");

function createWindow() {
  const win = new BrowserWindow({
    width: 1000,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.js")
    }
  });

  win.loadFile("index.html");
}

app.whenReady().then(createWindow);

ipcMain.handle("select-folder", async () => {
  const result = await dialog.showOpenDialog({
    properties: ["openDirectory"]
  });

  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0];
  }
  return null;
});

ipcMain.handle("extract-chat", async (event, chatText, outputPath, options) => {
  const startTime = Date.now();

  try {
    const parser = require("./modules/parser");
    const extractor = require("./modules/extractor");
    const validator = require("./modules/validator");
    const fileWriter = require("./modules/fileWriter");
    const reporter = require("./modules/reporter");

    if (!chatText || typeof chatText !== "string" || chatText.trim().length === 0) {
      return {
        status: "error",
        error: "Paste some chat content first.",
        report: null,
      };
    }

    // 1. Parse
    const parsed = parser.parseChat(chatText);

    // 2. Extract
    const extracted = await extractor.process(parsed, options || {});

    // 3. Validate (filters out empty/null content)
    const validated = await validator.validate(extracted);

    // 4. Check if anything was found
    const fileCount = Object.keys(validated.files).length;
    if (fileCount === 0) {
      const report = reporter.generateReport({
        extractorReport: extracted.report,
        writerReport: { written: [], rejected: [], outputDir: outputPath || "./output_project" },
        inputText: chatText,
        startTime,
      });

      return {
        status: "error",
        error: report.summary,
        report,
        reportText: reporter.formatReport(report),
      };
    }

    // 5. Write files
    const writerReport = await fileWriter.writeProject(validated, outputPath);

    // 6. Report
    const report = reporter.generateReport({
      extractorReport: extracted.report,
      writerReport,
      inputText: chatText,
      startTime,
    });

    if (report.filesSaved === 0) {
      return {
        status: "error",
        error: report.summary,
        report,
        reportText: reporter.formatReport(report),
      };
    }

    return {
      status: "ok",
      files: writerReport.written,
      report,
      reportText: reporter.formatReport(report),
    };
  } catch (err) {
    return {
      status: "error",
      error: `Extraction failed: ${err.message}`,
      report: null,
    };
  }
});
