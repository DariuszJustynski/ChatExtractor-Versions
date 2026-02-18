module.exports = {
  async validate(project) {
    if (!project.files) project.files = {};

    for (const [filename, content] of Object.entries(project.files)) {
      if (!content.includes("module.exports") && filename.endsWith(".js")) {
        project.files[filename] =
          content + "\n\n// TODO: rozważ dodanie module.exports";
      }
    }

    return project;
  }
};
