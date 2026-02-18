const logWindow = document.getElementById("logWindow");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const analyzeBtn = document.getElementById("analyzeBtn");

function log(msg) {
  logWindow.textContent += msg + "\n";
  logWindow.scrollTop = logWindow.scrollHeight;
}

// odbiór logów
window.api.onLog((msg) => {
  log(msg);
});

window.api.onFinish(() => {
  log("[UI] Generowanie zakończone.");
});

startBtn.onclick = () => {
  const docs = document.getElementById("documentation").value;
  if (!docs.trim()) return alert("Wprowadź dokumentację!");

  log("[UI] Start generowania projektu...");
  window.api.startGeneration(docs);
};

pauseBtn.onclick = () => {
  window.api.pause();
  log("[UI] Wstrzymano generowanie.");
};

analyzeBtn.onclick = async () => {
  const audit = await window.api.readAudit();
  log("[AUDYT]\n" + JSON.stringify(audit, null, 2));
};


// TODO: rozważ dodanie module.exports