const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
  extractChat: (text, outputPath) => ipcRenderer.invoke("extract-chat", text, outputPath),
  selectFolder: () => ipcRenderer.invoke("select-folder")
});
