document.getElementById("extractBtn").onclick = async () => {
  const text = document.getElementById("chatInput").value.trim();
  if (!text) return alert("Wklej treść czatu!");

  const result = await window.api.extractChat(text);
  alert("Wygenerowano pliki:\n" + result.files.join("\n"));
};
