// main/fileWriter.js
const fs = require("fs");
const path = require("path");

module.exports = {
    writeFiles(files, baseDir) {
        for (const [filePath, content] of Object.entries(files)) {
            const fullPath = path.join(baseDir, filePath);
            const dir = path.dirname(fullPath);

            fs.mkdirSync(dir, { recursive: true });
            fs.writeFileSync(fullPath, content, "utf8");
        }
    }
};
