const OpenAI = require("openai");
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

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
