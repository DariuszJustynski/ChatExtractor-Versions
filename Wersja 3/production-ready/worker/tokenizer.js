// worker/tokenizer.js

module.exports = {
    estimateTokens(text) {
        // prosty, szybki estimator — wystarczający
        return Math.floor(text.length / 4);
    },

    isSafe(text, max = 220000) {
        return this.estimateTokens(text) < max; // ~220k tokenów
    }
};