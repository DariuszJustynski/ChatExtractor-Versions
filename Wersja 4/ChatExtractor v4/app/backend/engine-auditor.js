// app/backend/engine-auditor.js
const { listAllFiles, readFile } = require("./file-system");
const { appendAuditLog } = require("./log-core");

function validateSyntaxJS(content, filename) {
  try {
    new Function(content);
    return null;
  } catch (err) {
    return `Syntax error in ${filename}: ${err.message}`;
  }
}

function validateSyntaxJSON(content, filename) {
  try {
    JSON.parse(content);
    return null;
  } catch (err) {
    return `JSON parse error in ${filename}: ${err.message}`;
  }
}

async function runAudit(logFn = () => {}) {
  logFn("[AUDIT] Rozpoczynam audyt projektu...");

  const files = listAllFiles();
  const issues = [];

  for (const file of files) {
    const content = readFile(file);

    // Audyt składni
    if (file.endsWith(".js")) {
      const err = validateSyntaxJS(content, file);
      if (err) issues.push({ type: "syntax", file, message: err });
    }

    if (file.endsWith(".json")) {
      const err = validateSyntaxJSON(content, file);
      if (err) issues.push({ type: "json_syntax", file, message: err });
    }

    // TODO: analiza importów (wykona dependency-scanner)
  }

  if (issues.length === 0) {
    logFn("[AUDIT] Brak błędów.");
  } else {
    logFn(`[AUDIT] Znaleziono ${issues.length} błędów.`);
  }

  // zapis logu audytu
  appendAuditLog({ event: "audit_report", issues });

  return issues;
}

module.exports = {
  runAudit,
};
