// preload.js
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
    extractChat: (text) => ipcRenderer.invoke("extract-chat", text),

    sendChunk: (chunkArray) => {
        const json = JSON.stringify(chunkArray);
        ipcRenderer.send("extract-chat-chunk", json);
    },

    finalize: () => ipcRenderer.invoke("extract-chat-finalize"),
});


// TODO: rozważ dodanie module.exports