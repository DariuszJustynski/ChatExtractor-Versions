// app/backend/engine-fixer.js
const { askLLM } = require("./stable-openai");
const { listAllFiles, readFile, writeFile } = require("./file-system");
const { appendFixLog } = require("./log-core");

async function runFixes(logFn = () => {}) {
  logFn("[FIX] Analiza błędów do naprawy...");

  const files = listAllFiles();
  const snapshot = {};

  for (const f of files) {
    snapshot[f] = readFile(f);
  }

  const systemPrompt = `
Jesteś generatorem poprawek projektu.
Masz wykryć i poprawić błędy na podstawie projektu.

Zwracasz TYLKO JSON:
{
  "patches": {
    "file.js": "poprawiona zawartość",
    "file2.js": "uzupełnienia"
  }
}
`;

  const userPrompt = `
AKTUALNY PROJEKT:
${JSON.stringify(snapshot, null, 2)}
`;

  const params = {
    model: "gpt-4.1",
    temperature: 0,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ]
  };

  const result = await askLLM(params, "fixer");

  if (!result.patches) {
    logFn("[FIX] Brak poprawek.");
    return;
  }

  logFn("[FIX] Nakładanie poprawek...");

  for (const [filePath, content] of Object.entries(result.patches)) {
    writeFile(filePath, content);
    logFn(`[FIX] Poprawiono: ${filePath}`);
    appendFixLog({ event: "fixed", file: filePath });
  }

  logFn("[FIX] Zakończono.");
}

module.exports = {
  runFixes,
};
