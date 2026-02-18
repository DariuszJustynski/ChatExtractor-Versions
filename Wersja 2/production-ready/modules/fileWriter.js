const fs = require("fs");
const path = require("path");

module.exports = {
    writeFiles(files, baseDir) {
        for (const [filePath, fileContent] of Object.entries(files)) {

            const fullPath = path.join(baseDir, filePath);
            const dir = path.dirname(fullPath);

            // foldery
            fs.mkdirSync(dir, { recursive: true });

            // zapis pliku
            fs.writeFileSync(fullPath, fileContent || "", "utf8");
        }
    }
};
