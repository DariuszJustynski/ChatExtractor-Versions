/**
 * Tests for modules/fileWriter.js
 * Step 1: Bug-reproducing tests for file writing, directory creation, path safety.
 */
const fileWriter = require("../modules/fileWriter");
const fs = require("fs");
const path = require("path");
const { createTempDir, removeTempDir, listFilesRecursive } = require("./helpers");

describe("fileWriter.writeProject", () => {
  let tempDir;

  beforeEach(() => {
    tempDir = createTempDir();
  });

  afterEach(() => {
    removeTempDir(tempDir);
  });

  test("creates files in flat directory", async () => {
    const project = {
      files: {
        "index.js": 'console.log("hello");',
        "utils.js": "module.exports = {};",
      },
    };

    const result = await fileWriter.writeProject(project, tempDir);
    expect(fs.existsSync(path.join(tempDir, "index.js"))).toBe(true);
    expect(fs.existsSync(path.join(tempDir, "utils.js"))).toBe(true);

    const content = fs.readFileSync(path.join(tempDir, "index.js"), "utf8");
    expect(content).toBe('console.log("hello");');
  });

  test("creates nested directories recursively", async () => {
    const project = {
      files: {
        "folderA/folderB/file.js": "const x = 1;",
        "src/deep/nested/path/to/component.ts": "export default {};",
      },
    };

    await fileWriter.writeProject(project, tempDir);
    expect(fs.existsSync(path.join(tempDir, "folderA", "folderB", "file.js"))).toBe(true);
    expect(fs.existsSync(path.join(tempDir, "src", "deep", "nested", "path", "to", "component.ts"))).toBe(true);
  });

  test("creates .md files correctly", async () => {
    const project = {
      files: {
        "README.md": "# Hello\n\nThis is a readme.",
        "docs/FAQ.md": "# FAQ\n\n## Q1\nAnswer.",
      },
    };

    await fileWriter.writeProject(project, tempDir);
    expect(fs.existsSync(path.join(tempDir, "README.md"))).toBe(true);
    expect(fs.existsSync(path.join(tempDir, "docs", "FAQ.md"))).toBe(true);

    const readme = fs.readFileSync(path.join(tempDir, "README.md"), "utf8");
    expect(readme).toBe("# Hello\n\nThis is a readme.");
  });

  test("handles paths with dots and hyphens", async () => {
    const project = {
      files: {
        "my-project.v2/src/utils-helper/math.js": "const x = 1;",
        ".config/settings.json": '{"key": "value"}',
      },
    };

    await fileWriter.writeProject(project, tempDir);
    expect(fs.existsSync(path.join(tempDir, "my-project.v2", "src", "utils-helper", "math.js"))).toBe(true);
    expect(fs.existsSync(path.join(tempDir, ".config", "settings.json"))).toBe(true);
  });

  test("rejects path traversal attempts", async () => {
    const project = {
      files: {
        "../../../etc/passwd": "malicious",
        "src/../../outside.js": "malicious",
      },
    };

    const result = await fileWriter.writeProject(project, tempDir);
    // Files outside the output dir must NOT be created
    expect(result.rejected.length).toBe(2);
    expect(result.written.length).toBe(0);
  });

  test("sanitizes forbidden characters in filenames on Windows", async () => {
    const project = {
      files: {
        'src/file<1>.js': "const x = 1;",
        'src/file:2.js': "const y = 2;",
      },
    };

    const result = await fileWriter.writeProject(project, tempDir);
    // Should either sanitize or reject, but not crash
    expect(result).toBeDefined();
    if (process.platform === "win32") {
      // On Windows, forbidden chars are sanitized → files are written + warnings issued
      expect(result.written.length).toBe(2);
      const warnings = result.rejected.filter(r => r.severity === "warning");
      expect(warnings.length).toBe(2);
    }
  });

  test("handles large number of files (200+)", async () => {
    const files = {};
    for (let i = 0; i < 250; i++) {
      const dir = ["src", "lib", "tests", "docs"][i % 4];
      files[`${dir}/file${i}.js`] = `// File ${i}\nconst x${i} = ${i};`;
    }

    const project = { files };
    const result = await fileWriter.writeProject(project, tempDir);

    expect(result.written.length).toBe(250);
    const allFiles = listFilesRecursive(tempDir);
    expect(allFiles.length).toBe(250);
  });

  test("writes UTF-8 content correctly", async () => {
    const project = {
      files: {
        "i18n.js": 'const msg = "Cześć świecie! 日本語 한국어";',
      },
    };

    await fileWriter.writeProject(project, tempDir);
    const content = fs.readFileSync(path.join(tempDir, "i18n.js"), "utf8");
    expect(content).toContain("Cześć świecie!");
    expect(content).toContain("日本語");
  });

  test("returns report with written and rejected files", async () => {
    const project = {
      files: {
        "valid.js": "const x = 1;",
        "../escape.js": "bad",
      },
    };

    const result = await fileWriter.writeProject(project, tempDir);
    expect(result).toBeDefined();
    expect(result.written).toContain("valid.js");
    expect(result.rejected.length).toBe(1);
    expect(result.rejected[0].filename).toBe("../escape.js");
    expect(result.rejected[0].reason).toBeDefined();
  });

  test("handles empty files object", async () => {
    const project = { files: {} };
    const result = await fileWriter.writeProject(project, tempDir);
    expect(result.written.length).toBe(0);
    expect(result.rejected.length).toBe(0);
  });
});
