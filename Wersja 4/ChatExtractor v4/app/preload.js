// app/preload.js
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
  startGeneration: (documentation) =>
    ipcRenderer.invoke("start-generation", documentation),

  pause: () => ipcRenderer.invoke("pause-generation"),

  readAudit: () => ipcRenderer.invoke("read-audit"),

  onLog: (cb) =>
    ipcRenderer.on("log", (_, msg) => cb(msg)),

  onFinish: (cb) =>
    ipcRenderer.on("generation-finished", () => cb())
});


// TODO: rozważ dodanie module.exports