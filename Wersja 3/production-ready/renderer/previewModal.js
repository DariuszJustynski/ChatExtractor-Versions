// renderer/previewModal.js

class PreviewModal {

    constructor() {
        this.modal = document.getElementById("modal");
        this.codeBox = document.getElementById("modal-code");
        this.closeBtn = document.getElementById("modal-close");

        this.closeBtn.onclick = () => this.close();
        this.modal.onclick = (e) => {
            if (e.target === this.modal) this.close();
        };
    }

    open(filename, content) {
        this.codeBox.textContent = content;
        this.modal.classList.remove("hidden");
    }

    close() {
        this.modal.classList.add("hidden");
    }
}


// TODO: rozważ dodanie module.exports