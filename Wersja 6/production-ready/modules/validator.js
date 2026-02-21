/**
 * Validator — validates extracted file content before writing.
 *
 * Performs safety checks without modifying the actual code content.
 * Never appends comments, hints, or suggestions to extracted code.
 */
module.exports = {
  async validate(project) {
    if (!project.files) project.files = {};

    const validated = { files: {}, warnings: [] };

    for (const [filename, content] of Object.entries(project.files)) {
      // Skip files with empty/null content
      if (content === null || content === undefined) {
        validated.warnings.push(`Skipped "${filename}": no content`);
        continue;
      }

      const strContent = typeof content === "string" ? content : String(content);

      // Skip truly empty files
      if (strContent.trim().length === 0) {
        validated.warnings.push(`Skipped "${filename}": empty content`);
        continue;
      }

      validated.files[filename] = strContent;
    }

    return validated;
  }
};
