/**
 * Tests for modules/classifier.js
 * Step 4: LLM instruction vs full-text classification.
 */
const classifier = require("../modules/classifier");
const { generateMixedContent } = require("./helpers");

describe("classifier.classify", () => {
  test("identifies code blocks", () => {
    const input = [
      "Here is the code:",
      "```javascript",
      "const x = 1;",
      "```",
    ].join("\n");

    const segments = classifier.classify(input);
    const codeSegments = segments.filter(s => s.type === "code");
    expect(codeSegments.length).toBe(1);
  });

  test("identifies instructional content", () => {
    const input = [
      "Step 1: Install the dependencies.",
      "Step 2: Run the command npm install.",
      "Step 3: Paste this into the terminal.",
      "Next, run the tests.",
    ].join("\n");

    const segments = classifier.classify(input);
    const instructional = segments.filter(s => s.type === "instruction");
    expect(instructional.length).toBeGreaterThan(0);
  });

  test("identifies full-text / article content", () => {
    const input = [
      "# Understanding JavaScript Closures",
      "",
      "JavaScript closures are a fundamental concept in the language. A closure is created",
      "when a function retains access to variables from its outer (enclosing) scope, even",
      "after the outer function has returned. This behavior is what makes closures so",
      "powerful and versatile in JavaScript programming.",
      "",
      "Closures enable powerful patterns such as data privacy, factory functions, and",
      "functional programming techniques. They are extensively used in modern frameworks",
      "like React, Vue, and Angular for state management and event handling.",
    ].join("\n");

    const segments = classifier.classify(input);
    const fullText = segments.filter(s => s.type === "fulltext");
    expect(fullText.length).toBeGreaterThan(0);
  });

  test("classifies mixed content correctly", () => {
    const input = generateMixedContent();
    const segments = classifier.classify(input);

    const types = segments.map(s => s.type);
    expect(types).toContain("code");
    expect(types).toContain("fulltext");
    expect(types).toContain("instruction");
  });

  test("handles empty input", () => {
    const segments = classifier.classify("");
    expect(segments.length).toBe(0);
  });
});
