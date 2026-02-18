// renderer/progressBar.js

class ProgressBar {

    constructor() {
        this.container = document.getElementById("progress-container");
        this.label = document.getElementById("progress-label");
        this.fill = document.getElementById("progress-fill");
    }

    show() {
        this.container.classList.remove("hidden");
        this.update(0);
    }

    update(percent) {
        this.fill.style.width = percent + "%";
        this.label.textContent = "Przetworzono: " + percent.toFixed(0) + "%";
    }
}


// TODO: rozważ dodanie module.exports