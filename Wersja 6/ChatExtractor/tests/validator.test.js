/**
 * Tests for modules/validator.js
 */
const validator = require("../modules/validator");

describe("validator.validate", () => {
  test("passes through all files without modification", async () => {
    const project = {
      files: {
        "README.md": "# Hello World",
        "docs/FAQ.md": "# FAQ\n\nQ1: Answer",
        "app.js": "const x = 1;",
      },
    };

    const result = await validator.validate(project);
    expect(result.files["README.md"]).toBe("# Hello World");
    expect(result.files["docs/FAQ.md"]).toBe("# FAQ\n\nQ1: Answer");
    expect(result.files["app.js"]).toBe("const x = 1;");
  });

  test("does NOT add module.exports hints to .js files", async () => {
    const project = {
      files: {
        "a.js": "const x = 1;",
        "b.js": "module.exports = { x: 1 };",
      },
    };

    const result = await validator.validate(project);
    // a.js must NOT be modified — no hints appended
    expect(result.files["a.js"]).toBe("const x = 1;");
    expect(result.files["b.js"]).toBe("module.exports = { x: 1 };");
  });

  test("skips files with null or empty content", async () => {
    const project = {
      files: {
        "valid.js": "const x = 1;",
        "empty.js": "",
        "whitespace.js": "   \n\n  ",
      },
    };

    const result = await validator.validate(project);
    expect(Object.keys(result.files).length).toBe(1);
    expect(result.files["valid.js"]).toBe("const x = 1;");
    expect(result.warnings.length).toBe(2);
  });

  test("handles empty files object", async () => {
    const project = { files: {} };
    const result = await validator.validate(project);
    expect(Object.keys(result.files).length).toBe(0);
  });

  test("initializes files if missing", async () => {
    const project = {};
    const result = await validator.validate(project);
    expect(result.files).toBeDefined();
    expect(Object.keys(result.files).length).toBe(0);
  });
});
