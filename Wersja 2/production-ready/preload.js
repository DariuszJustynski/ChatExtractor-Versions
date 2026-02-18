const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
    extractChat: (text) => ipcRenderer.invoke("extract-chat", text),
    sendChunk: (chunk) => ipcRenderer.send("extract-chat-chunk", chunk),
    finalize: () => ipcRenderer.invoke("extract-chat-finalize"),
});
