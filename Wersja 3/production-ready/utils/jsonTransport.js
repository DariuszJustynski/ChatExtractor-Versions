// utils/jsonTransport.js

module.exports = {
    encode(data) {
        return JSON.stringify(data);
    },

    decode(jsonString) {
        try {
            return JSON.parse(jsonString);
        } catch (err) {
            console.error("[JSONTransport] Błąd dekodowania:", err);
            return null;
        }
    }
};