// app/main.js
const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const { runFullPipeline, setPause } = require("./backend/orchestrator");
const { readJSON } = require("./backend/log-core");

let mainWindow = null;

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, "frontend", "index.html"));

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createMainWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

// IPC ----------------------------------------- 

ipcMain.handle("start-generation", async (event, documentation) => {
  const win = BrowserWindow.getFocusedWindow();
  if (!win) return { error: "No window" };

  (async () => {
    try {
      await runFullPipeline(documentation, (msg) => {
        win.webContents.send("log", msg);
      });
    } catch (e) {
      win.webContents.send("log", "[MAIN] Błąd: " + e.message);
    } finally {
      win.webContents.send("generation-finished");
    }
  })();

  return { ok: true };
});

ipcMain.handle("pause-generation", () => {
  setPause(true);
  return { paused: true };
});

ipcMain.handle("read-audit", () => {
  return readJSON("audit.json") || [];
});


// TODO: rozważ dodanie module.exports