// utils/chunker.js

module.exports = {
    chunk(array, size = 5) {
        let chunks = [];
        for (let i = 0; i < array.length; i += size) {
            chunks.push(array.slice(i, i + size));
        }
        return chunks;
    }
};