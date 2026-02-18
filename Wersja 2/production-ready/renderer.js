document.getElementById("extractBtn").onclick = async () => {
    const text = document.getElementById("chatInput").value.trim();
    if (!text) return alert("Wklej treść czatu!");

    console.log("[RENDERER] Wywołuję extractChat()");
    const allFiles = await window.api.extractChat(text);

    const fileEntries = Object.entries(allFiles);
    const chunkSize = 5; // bezpieczne wartości dla Electron IPC

    let index = 0;

    while (index < fileEntries.length) {
        // pobieramy fragment tablicy — tablicę par [filename, content]
        const chunkArray = fileEntries.slice(index, index + chunkSize);

        console.log("[RENDERER] Wysyłam chunk:", chunkArray.length);

        // wysyłamy TABLICĘ, a nie obiekt!
        await window.api.sendChunk(chunkArray);

        index += chunkSize;
    }

    console.log("[RENDERER] Wszystkie chunki wysłane. Finalizuję…");

    const result = await window.api.finalize();

    alert("Wygenerowano pliki:\n" + result.files.join("\n"));
};
