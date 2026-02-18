const path = require("path");

// jawne wskazanie ścieżki do .env
require("dotenv").config({
    path: path.join(__dirname, "..", ".env")
});

// DEBUG:
console.log("[ENV DEBUG] __dirname:", __dirname);
console.log("[ENV DEBUG] próba wczytania ENV z:", path.join(__dirname, "..", ".env"));
console.log("[ENV DEBUG] OPENAI_API_KEY:", process.env.OPENAI_API_KEY ? "OK" : "BRAK");

const OpenAI = require("openai");

// dopiero teraz ładujemy klucz:
const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});


module.exports = {
  async process(parsedChat) {
    const prompt = `
Wyciągnij z poniższej treści wszystkie bloki kodu i przypisz je do plików.
Zwróć JSON w formacie:
{
 "files": {
   "nazwa_pliku": "kod"
 },
 "todo": []
}
Treść:
${parsedChat.raw}
    `;

    const response = await client.chat.completions.create({
      model: "gpt-4.1",
      messages: [{ role: "user", content: prompt }]
    });

    try {
      return JSON.parse(response.choices[0].message.content);
    } catch {
      return { files: {}, todo: [], error: "JSON parse fail" };
    }
  }
};
