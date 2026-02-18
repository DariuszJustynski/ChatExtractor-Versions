// app/backend/engine-refiner.js
const { askLLM } = require("./stable-openai");
const { listAllFiles, readFile, writeFile } = require("./file-system");
const { appendBuildLog } = require("./log-core");

async function refineProject(plan, documentation, logFn = () => {}) {
  logFn("[REFINER] Analiza projektu...");

  const files = listAllFiles();
  const projectSnapshot = {};

  for (const f of files) {
    projectSnapshot[f] = readFile(f);
  }

  const systemPrompt = `
Jesteś analizatorem spójności projektu.
Masz porównać plan modułów z aktualnym projektem i wykryć braki.

ZWRÓĆ TYLKO JSON:

{
  "patches": {
    "path/to/file.js": "uzupełniony kod",
    "path/to/newFile.js": "zawartość"
  }
}

Wytyczne:
- Wypełnij brakujące funkcje.
- Popraw importy.
- Dodaj brakujące elementy modeli.
- Upewnij się, że zależności modułów są spójne.
- ŻADNYCH komentarzy poza JSON.
`;

  const userPrompt = `
PLAN MODUŁÓW:
${JSON.stringify(plan, null, 2)}

AKTUALNY PROJEKT:
${JSON.stringify(projectSnapshot, null, 2)}

DOKUMENTACJA:
${documentation}
`;

  const params = {
    model: "gpt-4.1",
    temperature: 0.1,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ]
  };

  const result = await askLLM(params, "refiner");

  if (!result.patches) {
    logFn("[REFINER] Brak poprawek.");
    return;
  }

  logFn("[REFINER] Zastosowanie poprawek...");

  for (const [filePath, content] of Object.entries(result.patches)) {
    writeFile(filePath, content);
    logFn(`[REFINER] Patch zapisany: ${filePath}`);

    appendBuildLog({
      event: "patch_applied",
      file: filePath
    });
  }

  logFn("[REFINER] Refinement zakończony.");
}

module.exports = {
  refineProject
};
