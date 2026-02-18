// app/backend/engine-generator.js
const { askLLM } = require("./stable-openai");
const { writeFile } = require("./file-system");
const { appendBuildLog } = require("./log-core");

async function generateModule(moduleSpec, documentation, logFn = () => {}) {
  logFn(`[GEN] Generowanie modułu: ${moduleSpec.name}...`);

  const systemPrompt = `
Jesteś generatorem kodu modułów.
Masz wygenerować TYLKO JSON w formacie:

{
  "files": {
    "path/to/file.js": "kod źródłowy",
    "path/to/other.js": "kod źródłowy"
  }
}

Wytyczne:
- Kod musi być syntaktycznie poprawny.
- Pełne ścieżki plików zgodnie ze specyfikacją modułu.
- ŻADNYCH komentarzy poza JSON.
`;

  const userPrompt = `
Dokumentacja projektu:
${documentation}

Specyfikacja modułu:
${JSON.stringify(moduleSpec, null, 2)}

Wygeneruj kod.
`;

  const params = {
    model: "gpt-4.1-mini",
    temperature: 0.3,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ]
  };

  const json = await askLLM(params, `module-${moduleSpec.name}`);

  if (!json.files) {
    logFn(`[GEN] BŁĄD: moduł ${moduleSpec.name} zwrócił pusty files.`);
    appendBuildLog({ event: "module_empty", module: moduleSpec.name });
    return;
  }

  for (const [filePath, content] of Object.entries(json.files)) {
    writeFile(filePath, content);
    logFn(`[GEN] Plik zapisany: ${filePath}`);
    appendBuildLog({
      event: "file_generated",
      module: moduleSpec.name,
      file: filePath
    });
  }

  logFn(`[GEN] Zakończono moduł: ${moduleSpec.name}`);
}

module.exports = {
  generateModule
};
