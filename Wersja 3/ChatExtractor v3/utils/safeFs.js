// utils/safeFs.js

const fs = require("fs");
const path = require("path");

module.exports = {
    ensureDir(dirPath) {
        fs.mkdirSync(dirPath, { recursive: true });
    },

    writeAtomic(filePath, content) {
        const dir = path.dirname(filePath);
        this.ensureDir(dir);

        const temp = filePath + ".tmp";
        fs.writeFileSync(temp, content, "utf8");
        fs.renameSync(temp, filePath);
    }
};