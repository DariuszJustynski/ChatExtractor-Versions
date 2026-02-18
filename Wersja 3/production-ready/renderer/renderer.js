// renderer/renderer.js

const progress = new ProgressBar();
const modal = new PreviewModal();

document.getElementById("extractBtn").onclick = async () => {
    const text = document.getElementById("chatInput").value.trim();
    if (!text) return alert("Wklej treść czatu!");

    console.log("[RENDERER] extractChat → start");

    progress.show();
    progress.update(0);

    const allFiles = await window.api.extractChat(text);

    const fileEntries = Object.entries(allFiles);
    const chunkSize = 5;
    const totalChunks = Math.ceil(fileEntries.length / chunkSize);
    let sentChunks = 0;

    let index = 0;

    while (index < fileEntries.length) {
        const chunkArray = fileEntries.slice(index, index + chunkSize);

        await window.api.sendChunk(JSON.stringify(chunkArray));
        index += chunkSize;

        sentChunks++;
        progress.update((sentChunks / totalChunks) * 100);
    }

    console.log("[RENDERER] Finalizuję…");
    const result = await window.api.finalize();

    progress.update(100);

    showFileList(result.files, allFiles);
};

// LISTA PLIKÓW

function showFileList(keys, contentObj) {
    const container = document.getElementById("files-container");
    const list = document.getElementById("filesList");
    list.innerHTML = "";

    keys.forEach(filename => {
        const li = document.createElement("li");
        li.textContent = filename;
        li.onclick = () => modal.open(filename, contentObj[filename]);
        list.appendChild(li);
    });

    container.classList.remove("hidden");
}


// TODO: rozważ dodanie module.exports