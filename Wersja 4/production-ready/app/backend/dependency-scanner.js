// app/backend/dependency-scanner.js
const { listAllFiles, readFile } = require("./file-system");

function extractImports(js) {
  const requireRegex = /require\(["'`](.+?)["'`]\)/g;
  const importRegex = /from ["'`](.+?)["'`]/g;

  const deps = new Set();
  let m;

  while ((m = requireRegex.exec(js))) deps.add(m[1]);
  while ((m = importRegex.exec(js))) deps.add(m[1]);

  return [...deps];
}

function normalizePath(ref) {
  if (!ref.startsWith(".")) return null;
  return ref.replace(/^\.\//, "").replace(/\.js$/, "") + ".js";
}

function scanDependencies() {
  const files = listAllFiles();
  const fileSet = new Set(files);
  const issues = [];

  for (const file of files) {
    if (!file.endsWith(".js")) continue;

    const content = readFile(file);
    const deps = extractImports(content);

    for (const dep of deps) {
      const normalized = normalizePath(dep);
      if (!normalized) continue;

      if (!fileSet.has(normalized)) {
        issues.push({
          type: "missing_dependency",
          file,
          dependency: dep,
          normalized,
        });
      }
    }
  }

  return issues;
}

module.exports = {
  scanDependencies,
};
