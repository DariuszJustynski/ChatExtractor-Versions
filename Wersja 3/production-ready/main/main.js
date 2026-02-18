// main/main.js
const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs");

const parser = require("../parser/parser");
const extractor = require("../worker/extractor");
const validator = require("../worker/validator");
const fileWriter = require("./fileWriter");
const appState = require("./appState");

function createWindow() {
    const win = new BrowserWindow({
        width: 1300,
        height: 900,
        webPreferences: {
            preload: path.join(__dirname, "..", "preload.js"),
        }
    });

    win.loadFile(path.join(__dirname, "..", "renderer", "index.html"));
}

app.whenReady().then(createWindow);

// ==========================
// ODBIÓR CHUNKÓW IPC
// ==========================

ipcMain.on("extract-chat-chunk", (event, jsonString) => {
    try {
        const chunkArray = JSON.parse(jsonString);
        console.log("[MAIN] Otrzymano poprawny chunk:", chunkArray.length);
        appState.addChunk(chunkArray);
    } catch (err) {
        console.error("[MAIN] Błąd parsowania chunku:", err);
    }
});

// ==========================
// FINALIZACJA
// ==========================

ipcMain.handle("extract-chat-finalize", async () => {
    console.log("[MAIN] Finalizacja — scalanie...");

    const files = appState.mergeChunks();
    const total = Object.keys(files).length;

    console.log("[MAIN] Łączna liczba plików:", total);

    const outputDir = path.join(__dirname, "..", "output_project");
    fileWriter.writeFiles(files, outputDir);

    appState.reset();

    return {
        status: "ok",
        files: Object.keys(files),
    };
});

// ==========================
// EKSTRAKCJA LLM
// ==========================

ipcMain.handle("extract-chat", async (event, chatText) => {
    console.log("[MAIN] Start ekstrakcji...");

    const parsed = parser.parseChat(chatText);
    const extracted = await extractor.process(parsed);
    const validated = await validator.validate(extracted);

    console.log("[MAIN] Extracted:", Object.keys(extracted.files));
    console.log("[MAIN] Validated:", Object.keys(validated.files));

    return validated.files; // wraca jako obiekt filetName → content
});


// TODO: rozważ dodanie module.exports