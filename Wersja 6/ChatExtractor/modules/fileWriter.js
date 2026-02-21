/**
 * File writer — saves extracted files to disk with safety checks.
 *
 * Features:
 *   - Recursive directory creation
 *   - Path traversal protection
 *   - Forbidden character sanitization (Windows)
 *   - Atomic writes (temp + rename)
 *   - UTF-8 encoding
 *   - Detailed report of written/rejected files
 */
const fs = require("fs");
const path = require("path");
const os = require("os");
const crypto = require("crypto");

// Characters forbidden in Windows file/directory names
const WINDOWS_FORBIDDEN_CHARS = /[<>:"|?*]/g;
// Control characters (0x00-0x1F)
const CONTROL_CHARS = /[\x00-\x1f]/g;

/**
 * Sanitize a filename component for the current platform.
 * Returns { sanitized, changed } where changed is true if sanitization altered the name.
 */
function sanitizeFilename(filename) {
  let sanitized = filename;
  let changed = false;

  // Remove control characters
  const afterControl = sanitized.replace(CONTROL_CHARS, "");
  if (afterControl !== sanitized) {
    sanitized = afterControl;
    changed = true;
  }

  // On Windows, replace forbidden characters with underscores
  if (process.platform === "win32") {
    const afterForbidden = sanitized.replace(WINDOWS_FORBIDDEN_CHARS, "_");
    if (afterForbidden !== sanitized) {
      sanitized = afterForbidden;
      changed = true;
    }
  }

  // Remove trailing dots and spaces (forbidden on Windows)
  if (process.platform === "win32") {
    const parts = sanitized.split("/");
    const cleanedParts = parts.map(part => {
      const cleaned = part.replace(/[. ]+$/, "");
      if (cleaned !== part) changed = true;
      return cleaned || part; // Don't empty out names
    });
    sanitized = cleanedParts.join("/");
  }

  return { sanitized, changed };
}

/**
 * Check if a resolved file path is safely within the output directory.
 * Prevents path traversal attacks (../ etc.)
 */
function isPathSafe(resolvedPath, outputDir) {
  const normalizedOutput = path.resolve(outputDir) + path.sep;
  const normalizedTarget = path.resolve(resolvedPath);
  // The target must start with the output directory path
  return normalizedTarget.startsWith(normalizedOutput) ||
         normalizedTarget === path.resolve(outputDir);
}

/**
 * Write content to a file atomically: write to a temp file, then rename.
 * This prevents partial writes on crash/power loss.
 */
async function atomicWrite(filePath, content) {
  const dir = path.dirname(filePath);
  const tempName = `.tmp_${crypto.randomBytes(8).toString("hex")}_${path.basename(filePath)}`;
  const tempPath = path.join(dir, tempName);

  try {
    fs.writeFileSync(tempPath, content, "utf8");
    fs.renameSync(tempPath, filePath);
  } catch (err) {
    // Clean up temp file if rename failed
    try { fs.unlinkSync(tempPath); } catch (_) { /* ignore cleanup errors */ }
    throw err;
  }
}

/**
 * Write a project's files to disk.
 *
 * @param {Object} project - Project object with { files: { "path": "content" } }
 * @param {string|null} customPath - Output directory path, or null for default
 * @returns {Object} Report: { written: string[], rejected: Array<{filename, reason}>, outputDir: string }
 */
async function writeProject(project, customPath = null) {
  const outputDir = customPath || path.join(__dirname, "..", "output_project");
  const report = {
    written: [],
    rejected: [],
    outputDir,
    startTime: Date.now(),
  };

  // Ensure output directory exists
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const files = (project && project.files) || {};
  const entries = Object.entries(files);

  for (const [filename, content] of entries) {
    // Normalize forward slashes
    const normalizedFilename = filename.replace(/\\/g, "/");

    // Sanitize filename
    const { sanitized, changed } = sanitizeFilename(normalizedFilename);
    if (!sanitized || sanitized.length === 0) {
      report.rejected.push({ filename, reason: "Empty filename after sanitization" });
      continue;
    }

    // Resolve the full path
    const filePath = path.resolve(outputDir, sanitized);

    // Path traversal check
    if (!isPathSafe(filePath, outputDir)) {
      report.rejected.push({
        filename,
        reason: `Path traversal detected: resolved path "${filePath}" escapes output directory "${outputDir}"`,
      });
      continue;
    }

    // Create parent directories
    const dir = path.dirname(filePath);
    try {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    } catch (err) {
      report.rejected.push({
        filename,
        reason: `Failed to create directory "${dir}": ${err.message}`,
      });
      continue;
    }

    // Write the file atomically
    try {
      await atomicWrite(filePath, content);
      report.written.push(changed ? sanitized : filename);
      if (changed) {
        report.rejected.push({
          filename,
          reason: `Sanitized to "${sanitized}" (forbidden characters replaced)`,
          sanitizedAs: sanitized,
          severity: "warning",
        });
      }
    } catch (err) {
      report.rejected.push({
        filename,
        reason: `Write failed: ${err.message}`,
      });
    }
  }

  report.endTime = Date.now();
  report.durationMs = report.endTime - report.startTime;

  return report;
}

module.exports = { writeProject, sanitizeFilename, isPathSafe };
