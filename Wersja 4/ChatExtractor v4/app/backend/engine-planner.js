// app/backend/engine-planner.js
const { askLLM } = require("./stable-openai");
const { appendBuildLog } = require("./log-core");

function normalizeModuleName(name) {
  return name
    .toLowerCase()
    .replace(/[^\w]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

async function createPlan(documentation, logFn = () => {}) {
  logFn("[PLANNER] Analiza dokumentacji...");

  const systemPrompt = `
Jesteś planerem projektu programistycznego.
Masz wygenerować **TYLKO JSON** w formacie:

{
  "modules": [
    {
      "name": "nazwa_modulu",
      "description": "opis",
      "files": ["path/to/file.js", "..."],
      "dependsOn": []
    }
  ]
}

Wytyczne:
- "name" → małe litery, snake_case
- "files" → pełne ścieżki projektowe
- "dependsOn" → lista nazw modułów
- ŻADNYCH komentarzy, ŻADNEGO dodatkowego tekstu.
`;

  const userPrompt = `Dokumentacja projektu:\n${documentation}\n\nWygeneruj plan modułów.`;

  const params = {
    model: "gpt-4.1-mini",
    temperature: 0.2,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ]
  };

  const parsed = await askLLM(params, "planner");

  if (!parsed.modules || !Array.isArray(parsed.modules)) {
    appendBuildLog({
      event: "planner_error",
      details: parsed
    });
    return { modules: [] };
  }

  // NORMALIZACJA
  parsed.modules = parsed.modules.map(m => ({
    name: normalizeModuleName(m.name || "module"),
    description: m.description || "",
    files: Array.isArray(m.files) ? m.files : [],
    dependsOn: Array.isArray(m.dependsOn) ? m.dependsOn : []
  }));

  logFn(`[PLANNER] Modułów: ${parsed.modules.length}`);
  appendBuildLog({ event: "plan_complete", modules: parsed.modules.length });

  return parsed;
}

module.exports = {
  createPlan
};
