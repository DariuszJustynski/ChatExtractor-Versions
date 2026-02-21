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
  if (!text) return alert("Wklej treść czatu!");

  const result = await window.api.extractChat(text, selectedFolderPath);
  const outputLocation = selectedFolderPath || "./output_project";
  alert("Wygenerowano pliki w: " + outputLocation + "\n\n" + result.files.join("\n"));
};
