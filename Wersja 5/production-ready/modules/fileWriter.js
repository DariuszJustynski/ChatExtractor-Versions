const fs = require("fs");
const path = require("path");

module.exports = {
  async writeProject(project, customPath = null) {
    const outputDir = customPath || path.join(__dirname, "..", "output_project");
    if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

    for (const [filename, code] of Object.entries(project.files)) {
      const filePath = path.join(outputDir, filename);
      const dir = path.dirname(filePath);

      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(filePath, code, "utf8");
    }
  }
};
