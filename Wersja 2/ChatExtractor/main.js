const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");

const parser = require("./modules/parser");
const extractor = require("./modules/extractor");
const validator = require("./modules/validator");
const fileWriter = require("./modules/fileWriter");

let chunkBuffer = []; // gromadzi pliki z renderer

function createWindow() {
    const win = new BrowserWindow({
        width: 1200,
        height: 900,
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
        }
    });

    win.loadFile("index.html");
}

app.whenReady().then(createWindow);

// ==========================
// ODBIÓR CHUNKÓW Z RENDERERA
// ==========================

ipcMain.on("extract-chat-chunk", (event, partialFiles) => {
    console.log("[MAIN] Otrzymano chunk:", partialFiles.length, "plików");

    // partialFiles to TABLICA: [ ["main.js","kod"], ["renderer.js","kod"], ... ]
    chunkBuffer.push(...partialFiles);
});

// ==========================
// FINALIZACJA SCALANIA
// ==========================

ipcMain.handle("extract-chat-finalize", async () => {
    console.log("[MAIN] Finalizacja — łączę wszystkie chunki…");

    let finalFiles = {};

    // partialFiles → [filePath, content]
    chunkBuffer.forEach(([filePath, content]) => {
        finalFiles[filePath] = content;
    });

    console.log("[MAIN] Łączna liczba plików:", Object.keys(finalFiles).length);

    const outputDir = path.join(__dirname, "output_project");
    fileWriter.writeFiles(finalFiles, outputDir);

    chunkBuffer = []; // reset bufora

    return {
        status: "ok",
        files: Object.keys(finalFiles),
    };
});

// ==========================
// EKSTRAKCJA — WYWOŁANIE LLM
// ==========================

ipcMain.handle("extract-chat", async (event, chatText) => {
    console.log("[MAIN] Rozpoczynam ekstrakcję…");

    const parsed = parser.parseChat(chatText);
    const extracted = await extractor.process(parsed);
    const validated = await validator.validate(extracted);

    // Debug — widzimy co generator naprawdę zwrócił
    console.log("[MAIN] Extracted files:", Object.keys(extracted.files));
    console.log("[MAIN] Validated files:", Object.keys(validated.files));

    console.log("[MAIN] Walidacja zakończona, wysyłam strukturę do renderera.");

    // renderer odbiera i chunkuje
    return validated.files;
});
