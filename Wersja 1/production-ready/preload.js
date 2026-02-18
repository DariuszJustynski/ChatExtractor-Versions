const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
  extractChat: (text) => ipcRenderer.invoke("extract-chat", text)
});
