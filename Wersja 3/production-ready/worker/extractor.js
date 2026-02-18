// worker/extractor.js

const OpenAI = require("openai");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

module.exports = {
    async process(parsedChat) {
        const prompt = `
Oto czat użytkownika. Na podstawie treści wygeneruj strukturę projektu programistycznego.

Zwróć dane wyłącznie w formacie JSON:
{
  "files": {
      "ścieżka/pliku": "treść pliku"
  }
}

CHAT:
${parsedChat}
`;

        try {
            const res = await client.chat.completions.create({
                model: "gpt-4.1-mini",
                messages: [
                    { role: "user", content: prompt }
                ],
                temperature: 0.2,
                max_tokens: 5000
            });

            const content = res.choices[0].message.content.trim();

            return JSON.parse(content);

        } catch (err) {
            console.error("[EXTRACTOR] Błąd AI:", err);
            return { files: {} };
        }
    }
};