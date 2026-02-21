let selectedFolderPath = null;

document.getElementById("selectFolderBtn").onclick = async () => {
  const folderPath = await window.api.selectFolder();
  if (folderPath) {
    selectedFolderPath = folderPath;
    document.getElementById("folderPath").textContent = folderPath;
  }
};

document.getElementById("extractBtn").onclick = async () => {
  const text = document.getElementById("chatInput").value.trim();
  if (!text) return alert("Paste some chat content first!");

  const extractBtn = document.getElementById("extractBtn");
  const spinner = document.getElementById("spinner");
  const reportSection = document.getElementById("reportSection");
  const reportBox = document.getElementById("reportBox");

  const options = {
    metalanguage: document.getElementById("optMetalanguage").checked,
    useAI: document.getElementById("optUseAI").checked,
  };

  extractBtn.disabled = true;
  spinner.classList.add("active");
  reportSection.classList.remove("visible");
  reportBox.className = "report-box";

  try {
    const result = await window.api.extractChat(text, selectedFolderPath, options);

    if (result.status === "ok") {
      reportBox.className = "report-box success";
      reportBox.textContent = result.reportText || `Saved ${result.files.length} file(s).`;
    } else {
      reportBox.className = "report-box error";
      reportBox.textContent = result.reportText || result.error || "Unknown error.";
    }
  } catch (err) {
    reportBox.className = "report-box error";
    reportBox.textContent = `Error: ${err.message || err}`;
  }

  reportSection.classList.add("visible");
  spinner.classList.remove("active");
  extractBtn.disabled = false;
};
