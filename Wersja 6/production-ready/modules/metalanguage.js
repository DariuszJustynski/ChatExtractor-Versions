/**
 * Metalanguage parser — interprets "create:" instructions from chat content.
 *
 * When enabled, looks for create: instructions in ANY of these locations:
 *   1. Marked blocks: [CHATEXTRACTOR_INSTRUCTIONS]...[/CHATEXTRACTOR_INSTRUCTIONS]
 *   2. Fenced blocks: ```chatextractor ... ```
 *   3. Standalone create: lines anywhere in the text
 *
 * Syntax:
 *   create: path/to/file.ext              — declare a file (no inline content)
 *   create: path/to/file.ext <<EOF        — inline content until EOF marker
 *   ...content...
 *   EOF
 */

/**
 * Parse all create: instructions from chat text.
 * No options needed — when called, it finds everything.
 *
 * @param {string} text - Full chat text
 * @returns {{ instructions: Array<{ command: string, path: string, content: string|null }> }}
 */
function parseInstructions(text) {
  if (!text || typeof text !== "string") {
    return { instructions: [] };
  }

  const instructions = [];
  const processedRanges = [];

  // 1. Marked blocks [CHATEXTRACTOR_INSTRUCTIONS]...[/CHATEXTRACTOR_INSTRUCTIONS]
  const markedBlockRegex = /\[CHATEXTRACTOR_INSTRUCTIONS\]([\s\S]*?)\[\/CHATEXTRACTOR_INSTRUCTIONS\]/g;
  let match;
  while ((match = markedBlockRegex.exec(text)) !== null) {
    instructions.push(...parseCreateLines(match[1]));
    processedRanges.push([match.index, match.index + match[0].length]);
  }

  // 2. Fenced blocks ```chatextractor ... ```
  const fencedBlockRegex = /```chatextractor\s*\n([\s\S]*?)```/g;
  while ((match = fencedBlockRegex.exec(text)) !== null) {
    instructions.push(...parseCreateLines(match[1]));
    processedRanges.push([match.index, match.index + match[0].length]);
  }

  // 3. Standalone create: lines (outside already-processed blocks)
  const remaining = removeProcessedRanges(text, processedRanges);
  instructions.push(...parseCreateLines(remaining));

  return { instructions };
}

/**
 * Remove already-processed text ranges to avoid duplicate detection.
 */
function removeProcessedRanges(text, ranges) {
  if (ranges.length === 0) return text;

  let result = "";
  let lastEnd = 0;
  // Sort ranges by start position
  const sorted = [...ranges].sort((a, b) => a[0] - b[0]);
  for (const [start, end] of sorted) {
    result += text.substring(lastEnd, start);
    result += " ".repeat(end - start); // preserve character positions
    lastEnd = end;
  }
  result += text.substring(lastEnd);
  return result;
}

/**
 * Parse "create:" lines from a text block.
 */
function parseCreateLines(blockText) {
  const lines = blockText.split("\n");
  const results = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    const createMatch = line.match(/^create:\s+(\S+)(?:\s+<<(\w+))?$/);

    if (createMatch) {
      const filePath = createMatch[1];
      const delimiter = createMatch[2];

      if (delimiter) {
        const contentLines = [];
        i++;
        while (i < lines.length) {
          if (lines[i].trim() === delimiter) break;
          contentLines.push(lines[i]);
          i++;
        }
        results.push({
          command: "create",
          path: filePath,
          content: contentLines.join("\n"),
        });
      } else {
        results.push({
          command: "create",
          path: filePath,
          content: null,
        });
      }
    }

    i++;
  }

  return results;
}

module.exports = { parseInstructions };
