// parser/parser.js

module.exports = {
    parseChat(chatText) {
        if (!chatText) return "";

        // usuwanie śmieciowych znaków
        let cleaned = chatText.replace(/\u0000/g, "");

        // normalizacja bloków kodu
        cleaned = cleaned.replace(/```[\s\S]*?```/g, match => {
            return "\n" + match + "\n";
        });

        return cleaned.trim();
    }
};