/**
 * Reporter — generates human-readable extraction reports.
 */

function generateReport({ extractorReport, writerReport, inputText, startTime }) {
  const endTime = Date.now();
  const inputSizeBytes = Buffer.byteLength(inputText || "", "utf8");

  const report = {
    status: "UNKNOWN",
    summary: "",

    inputSizeHuman: formatBytes(inputSizeBytes),
    inputLineCount: (inputText || "").split("\n").length,

    codeBlocksFound: extractorReport?.codeBlocksFound || 0,
    codeBlocksWithFilename: extractorReport?.codeBlocksWithFilename || 0,
    codeBlocksWithoutFilename: extractorReport?.codeBlocksWithoutFilename || 0,
    detectedFilesFound: extractorReport?.detectedFilesFound || 0,
    metalanguageInstructions: extractorReport?.metalanguageInstructions || 0,
    extractionMode: extractorReport?.mode || "local",
    aiUsed: extractorReport?.aiUsed || false,

    filesSaved: writerReport?.written?.length || 0,
    filesRejected: writerReport?.rejected?.length || 0,
    savedPaths: writerReport?.written || [],
    rejectedDetails: writerReport?.rejected || [],
    outputDir: writerReport?.outputDir || "",

    totalDurationMs: endTime - startTime,

    warnings: [],
    suggestions: [],
  };

  if (report.filesSaved > 0) {
    report.status = "SUCCESS";
    report.summary = `Saved ${report.filesSaved} file(s) to ${report.outputDir}`;
  } else if (report.codeBlocksFound === 0 && report.detectedFilesFound === 0 && report.metalanguageInstructions === 0) {
    report.status = "FAILED";
    report.summary = "No files found in the input text.";
    report.suggestions.push(
      "Make sure your chat contains code blocks with ``` fences.",
      "Or reference filenames like `src/file.js` before code snippets.",
      "Or start the text with a filename (e.g., CLAUDE.md) to save it as a document.",
      "Enable 'Metalanguage' if using create: instructions.",
      "Enable 'AI Mode' to let OpenAI extract files automatically.",
    );
  } else {
    report.status = "FAILED";
    report.summary = "Files were detected but could not be saved.";
    for (const r of report.rejectedDetails) {
      report.warnings.push(`Rejected: ${r.filename} — ${r.reason}`);
    }
  }

  return report;
}

function formatReport(report) {
  const lines = [];
  lines.push("═══════════════════════════════════");
  lines.push(`  ChatExtractor — ${report.status}`);
  lines.push("═══════════════════════════════════");
  lines.push("");
  lines.push(`  ${report.summary}`);
  lines.push("");

  lines.push(`  Input: ${report.inputSizeHuman}, ${report.inputLineCount} lines`);
  lines.push(`  Mode: ${report.extractionMode}${report.aiUsed ? " (AI)" : " (local)"}`);
  lines.push(`  Time: ${report.totalDurationMs}ms`);
  lines.push("");

  if (report.codeBlocksFound > 0) {
    lines.push(`  Code blocks: ${report.codeBlocksFound} (${report.codeBlocksWithFilename} named, ${report.codeBlocksWithoutFilename} unnamed)`);
  }
  if (report.detectedFilesFound > 0) {
    lines.push(`  Detected files: ${report.detectedFilesFound}`);
  }
  if (report.metalanguageInstructions > 0) {
    lines.push(`  Metalanguage instructions: ${report.metalanguageInstructions}`);
  }

  if (report.savedPaths.length > 0) {
    lines.push("");
    lines.push("  Saved:");
    for (const p of report.savedPaths) {
      lines.push(`    + ${p}`);
    }
  }

  if (report.warnings.length > 0) {
    lines.push("");
    lines.push("  Warnings:");
    for (const w of report.warnings) {
      lines.push(`    ! ${w}`);
    }
  }

  if (report.suggestions.length > 0) {
    lines.push("");
    lines.push("  Tips:");
    for (const s of report.suggestions) {
      lines.push(`    → ${s}`);
    }
  }

  lines.push("");
  lines.push("═══════════════════════════════════");

  return lines.join("\n");
}

function formatBytes(bytes) {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const size = (bytes / Math.pow(1024, i)).toFixed(i > 0 ? 1 : 0);
  return `${size} ${units[i]}`;
}

module.exports = { generateReport, formatReport };
