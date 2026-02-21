require("dotenv").config();

const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const path = require("path");

function createWindow() {
  const win = new BrowserWindow({
    width: 1100,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.js")
    }
  });

  win.loadFile("index.html");
}

app.whenReady().then(createWindow);

ipcMain.handle("select-folder", async () => {
  const result = await dialog.showOpenDialog({
    properties: ["openDirectory"]
  });

  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0];
  }

  return null;
});

ipcMain.handle("extract-chat", async (event, chatText, outputPath) => {
  const extractor = require("./modules/extractor");
  const parser = require("./modules/parser");
  const fileWriter = require("./modules/fileWriter");
  const validator = require("./modules/validator");

  const parsed = parser.parseChat(chatText);
  const extracted = await extractor.process(parsed);
  const validated = await validator.validate(extracted);

  await fileWriter.writeProject(validated, outputPath);

  return { status: "ok", files: Object.keys(validated.files) };
});
