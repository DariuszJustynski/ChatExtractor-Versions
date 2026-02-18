// app/backend/orchestrator.js
const planner = require("./engine-planner");
const generator = require("./engine-generator");
const auditor = require("./engine-auditor");
const fixer = require("./engine-fixer");
const { cleanBuild } = require("./file-system");
const { appendBuildLog } = require("./log-core");

let isPaused = false;

function setPause(val) {
  isPaused = val;
}

async function runFullPipeline(documentation, logFn = () => {}) {
  logFn("[ORCH] Czyszczenie poprzedniego projektu...");
  cleanBuild();

  // --- PLAN ---
  logFn("[ORCH] Tworzenie planu modułów...");
  const plan = await planner.createPlan(documentation, logFn);
  appendBuildLog({ event: "plan", modules: plan.modules.length });

  // --- GENERATOR ---
  for (const mod of plan.modules) {
    if (isPaused) {
      logFn("[ORCH] Wstrzymano generowanie.");
      return;
    }

    await generator.generateModule(mod, documentation, logFn);
  }

  // --- AUDYT ---
  logFn("[ORCH] Audyt projektu...");
  await auditor.runAudit(logFn);

  // --- FIXER ---
  logFn("[ORCH] Auto-fix błędów...");
  await fixer.runFixes(logFn);

  logFn("[ORCH] Zakończono pełny pipeline.");
}

module.exports = {
  runFullPipeline,
  setPause,
};
