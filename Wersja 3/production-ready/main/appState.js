// main/appState.js
module.exports = {
    chunks: [],

    addChunk(chunkArr) {
        this.chunks.push(...chunkArr);
    },

    mergeChunks() {
        const out = {};
        this.chunks.forEach(([filePath, content]) => {
            out[filePath] = content;
        });
        return out;
    },

    reset() {
        this.chunks = [];
    }
};
