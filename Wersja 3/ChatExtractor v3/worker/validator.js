// worker/validator.js

module.exports = {
    async validate(project) {
        if (!project.files) return { files: {} };

        for (const [file, content] of Object.entries(project.files)) {
            if (file.endsWith(".js") && !content.includes("module.exports")) {
                project.files[file] =
                    content + "\n\n// TODO: module.exports może być potrzebny";
            }
            if (!content.trim()) {
                project.files[file] = "// pusty plik wygenerowany przez AI";
            }
        }

        return project;
    }
};