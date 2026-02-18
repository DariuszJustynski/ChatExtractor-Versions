const fs = require("fs");
const path = require("path");

// Tworzenie struktury folderów i plików + nadpisanie kodu (jak CLI)

module.exports = {
    buildFromJson(basePath, fileStructureJson, mode = "overwrite") {
        const files = fileStructureJson.files || {};

        // KROK 1 — tworzenie folderów i pustych plików
        for (const filePath of Object.keys(files)) {
            const fullPath = path.join(basePath, filePath);
            const dir = path.dirname(fullPath);

            // tworzenie folderów rekurencyjnie
            fs.mkdirSync(dir, { recursive: true });

            // tryb append pomija istniejące pliki
            if (mode === "append" && fs.existsSync(fullPath)) continue;

            // utworzenie pustego pliku jak w CLI
            fs.writeFileSync(fullPath, "");
        }

        // KROK 2 — nadpisanie plików zawartością z JSON
        for (const [filePath, content] of Object.entries(files)) {
            const fullPath = path.join(basePath, filePath);

            try {
                fs.writeFileSync(fullPath, content || "", "utf8");
            } catch (err) {
                console.error("❌ Błąd zapisu:", fullPath, err);
            }
        }

        return true;
    }
};
