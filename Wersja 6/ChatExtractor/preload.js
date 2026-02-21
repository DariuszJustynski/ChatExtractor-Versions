const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
  extractChat: (text, outputPath, options) =>
    ipcRenderer.invoke("extract-chat", text, outputPath, options),
  selectFolder: () => ipcRenderer.invoke("select-folder")
});
