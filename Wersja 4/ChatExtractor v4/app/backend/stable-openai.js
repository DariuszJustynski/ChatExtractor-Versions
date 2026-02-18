// app/backend/stable-openai.js
const OpenAI = require("openai");
require("dotenv").config();
const fs = require("fs");
const path = require("path");

// --- INIT CLIENT ---
if (!process.env.OPENAI_API_KEY) {
  console.warn("[OPENAI] Brak OPENAI_API_KEY w .env");
}

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// --- RAW LOGGER (do debugowania odp. modeli) ---
function rawLog(type, content) {
  try {
    const dir = path.join(
      __dirname,
      "..",
      "..",
      "project-output",
      "logs",
      "raw"
    );
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const file = `${type}-${Date.now()}.txt`;
    fs.writeFileSync(path.join(dir, file), content, "utf8");
  } catch (e) {
    console.error("[RAW LOG ERROR]", e.message);
  }
}

// --- CLEANER: usuwa code fences, BOM, unicode glitch ---
function sanitize(raw) {
  if (!raw) return "";

  return raw
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .replace(/^\uFEFF/, "") // BOM
    .replace(/[^\x00-\x7F]+/g, ""); // usuń glitche BESTII
}

// --- JSON EXTRACTOR: największy blok od { do } ---
function extractJSON(raw) {
  const txt = sanitize(raw);
  const start = txt.indexOf("{");
  const end = txt.lastIndexOf("}");
  if (start === -1 || end === -1 || end < start) {
    return "{}";
  }
  return txt.substring(start, end + 1).trim();
}

// --- AI REPAIR JSON ---
async function repairJSON(bad) {
  const system = `
Jesteś naprawiaczem JSON.
Zwracasz tylko poprawny JSON.
Bez komentarzy, bez tekstu, bez codeblocków.
  `;

  const user = `Popraw ten JSON:\n${bad}`;

  const res = await client.chat.completions.create({
    model: "gpt-4.1-mini",
    temperature: 0,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
  });

  const raw = res.choices[0]?.message?.content?.trim() || "{}";
  rawLog("json-repair", raw);
  return extractJSON(raw);
}

// --- SAFE PARSER with retry + repair ---
async function safeParse(raw) {
  rawLog("raw", raw);

  let candidate = extractJSON(raw);
  try {
    return JSON.parse(candidate);
  } catch (err) {
    console.warn("[SAFE-PARSE] Standard JSON parse failed. Repairing...");
  }

  const repaired = await repairJSON(candidate);
  return JSON.parse(repaired);
}

// --- askLLM WITH RETRY (3 próby) ---
async function askLLM(params, tag = "generic") {
  let lastError = null;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await client.chat.completions.create(params);
      const raw = res.choices[0]?.message?.content?.trim() || "{}";

      rawLog(tag, raw);

      return await safeParse(raw);
    } catch (err) {
      lastError = err;
      console.warn(`[OPENAI] Próba ${attempt}/3 (${tag}) nieudana:`, err.message);
    }
  }

  throw new Error(
    `[OPENAI] Wszystkie próby (${tag}) zakończone błędem: ${lastError.message}`
  );
}

module.exports = {
  askLLM,
};
