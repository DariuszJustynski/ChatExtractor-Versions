module.exports = {
  parseChat(text) {
    return {
      raw: text,
      messages: text.split("\n").map(line => ({
        type: line.includes("```") ? "code" : "text",
        content: line
      }))
    };
  }
};
