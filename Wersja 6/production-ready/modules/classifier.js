/**
 * Content classifier — separates chat content into segments:
 *   - "code"        — fenced code blocks
 *   - "instruction" — LLM step-by-step instructions, command lists
 *   - "fulltext"    — article-style prose, FAQ, documentation
 *   - "text"        — general/other text (headings, short lines, etc.)
 *
 * Lightweight, heuristic, deterministic — no external model calls.
 */

// Signals for instructional content
const INSTRUCTION_PATTERNS = [
  /^\s*(?:step|krok)\s*\d+/i,                          // "Step 1:", "Krok 1:"
  /^\s*\d+\.\s+/,                                       // "1. Do something"
  /(?:do now|paste this|run the command|uruchom|wklej)/i, // action phrases
  /(?:next|dalej|następnie),?\s/i,                       // sequence words at start
  /^\s*[-*]\s+(?:run|install|create|mkdir|npm|yarn|pip|cargo|go)\s/i, // command checklists
  /^\s*(?:Requirements|Steps|Implementation|Setup|Installation|Prerequisites)\s*[:]/i,
  /^\s*```\s*(?:bash|sh|shell|powershell|cmd|terminal)/i, // shell code fence
  /^\s*\$\s+\w/,                                         // "$ command" shell prompt
];

// Signals for full-text / article content
const FULLTEXT_SIGNALS = {
  // Long paragraph: 3+ sentences or 150+ chars of continuous prose
  isLongParagraph: (text) => {
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 10);
    return sentences.length >= 2 && text.length >= 120;
  },
  // Article-style heading
  isHeading: (text) => /^#{1,3}\s+\S/.test(text.trim()),
  // FAQ patterns
  isFAQ: (text) => /(?:FAQ|Q&A|Question|Answer|Pytanie|Odpowiedź)/i.test(text),
  // Footnote/definition
  isFootnote: (text) => /^\s*\[\d+\]/.test(text) || /^\s*\*{1,2}[^*]/.test(text),
  // Horizontal rule (section separator)
  isHorizontalRule: (text) => /^\s*[-*_]{3,}\s*$/.test(text.trim()),
};

/**
 * Split lines into sub-paragraphs at double-newline boundaries.
 * This allows classifying each paragraph independently.
 */
function splitIntoParagraphs(lines, baseStartLine) {
  const paragraphs = [];
  let currentLines = [];
  let currentStart = baseStartLine;
  let emptyCount = 0;

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (trimmed.length === 0) {
      emptyCount++;
      if (emptyCount >= 1 && currentLines.length > 0) {
        // Paragraph boundary (single empty line)
        paragraphs.push({
          lines: [...currentLines],
          startLine: currentStart,
          endLine: baseStartLine + i - emptyCount,
        });
        currentLines = [];
        currentStart = baseStartLine + i + 1;
      }
    } else {
      if (currentLines.length === 0) {
        currentStart = baseStartLine + i;
      }
      emptyCount = 0;
      currentLines.push(lines[i]);
    }
  }

  if (currentLines.length > 0) {
    paragraphs.push({
      lines: currentLines,
      startLine: currentStart,
      endLine: baseStartLine + lines.length - 1,
    });
  }

  return paragraphs;
}

/**
 * Classify chat text into typed segments.
 *
 * @param {string} text - Raw chat text
 * @returns {Array<{ type: string, content: string, startLine: number, endLine: number }>}
 */
function classify(text) {
  if (!text || typeof text !== "string" || text.trim().length === 0) {
    return [];
  }

  const lines = text.split("\n");
  const rawSegments = []; // Intermediate: contiguous line groups

  // Phase 1: Split into raw segments (code blocks, paragraphs, etc.)
  let inCodeBlock = false;
  let currentLines = [];
  let currentStart = 0;
  let codeBlockLang = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!inCodeBlock && trimmed.startsWith("```")) {
      // Save preceding text lines as a segment
      if (currentLines.length > 0) {
        rawSegments.push({
          lines: [...currentLines],
          startLine: currentStart,
          endLine: i - 1,
          isCode: false,
        });
        currentLines = [];
      }
      inCodeBlock = true;
      codeBlockLang = trimmed.slice(3).trim().toLowerCase() || null;
      currentLines = [line];
      currentStart = i;
    } else if (inCodeBlock && (trimmed === "```" || /^`{3,}$/.test(trimmed))) {
      currentLines.push(line);
      rawSegments.push({
        lines: [...currentLines],
        startLine: currentStart,
        endLine: i,
        isCode: true,
        language: codeBlockLang,
      });
      currentLines = [];
      currentStart = i + 1;
      inCodeBlock = false;
      codeBlockLang = null;
    } else {
      currentLines.push(line);
    }
  }

  // Remaining lines
  if (currentLines.length > 0) {
    rawSegments.push({
      lines: [...currentLines],
      startLine: currentStart,
      endLine: lines.length - 1,
      isCode: inCodeBlock,
      language: inCodeBlock ? codeBlockLang : null,
    });
  }

  // Phase 2: Split non-code segments into paragraphs, then classify each
  const results = [];

  for (const seg of rawSegments) {
    const content = seg.lines.join("\n");

    if (seg.isCode) {
      results.push({
        type: "code",
        content,
        startLine: seg.startLine,
        endLine: seg.endLine,
        language: seg.language,
      });
      continue;
    }

    // Split text segment into sub-paragraphs at double-newline boundaries
    const subParagraphs = splitIntoParagraphs(seg.lines, seg.startLine);

    for (const sub of subParagraphs) {
      const subContent = sub.lines.join("\n");
      const trimmedContent = subContent.trim();
      if (trimmedContent.length === 0) continue;

      const instructionScore = calculateInstructionScore(sub.lines);
      const fulltextScore = calculateFulltextScore(sub.lines, trimmedContent);

      if (instructionScore > fulltextScore && instructionScore > 0) {
        results.push({
          type: "instruction",
          content: subContent,
          startLine: sub.startLine,
          endLine: sub.endLine,
        });
      } else if (fulltextScore > 0) {
        results.push({
          type: "fulltext",
          content: subContent,
          startLine: sub.startLine,
          endLine: sub.endLine,
        });
      } else {
        results.push({
          type: "text",
          content: subContent,
          startLine: sub.startLine,
          endLine: sub.endLine,
        });
      }
    }
  }

  return results;
}

/**
 * Score how "instructional" a set of lines is.
 */
function calculateInstructionScore(lines) {
  let score = 0;
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.length === 0) continue;
    for (const pattern of INSTRUCTION_PATTERNS) {
      if (pattern.test(trimmed)) {
        score += 2;
        break;
      }
    }
  }
  return score;
}

/**
 * Score how much a segment looks like full-text content (article, FAQ, docs).
 */
function calculateFulltextScore(lines, fullText) {
  let score = 0;

  // Check for long paragraphs (groups of non-empty lines)
  const paragraphs = fullText.split(/\n\s*\n/).filter(p => p.trim().length > 0);
  for (const para of paragraphs) {
    if (FULLTEXT_SIGNALS.isLongParagraph(para)) score += 3;
  }

  // Check for headings
  for (const line of lines) {
    if (FULLTEXT_SIGNALS.isHeading(line)) score += 1;
    if (FULLTEXT_SIGNALS.isFAQ(line)) score += 2;
    if (FULLTEXT_SIGNALS.isFootnote(line)) score += 1;
    if (FULLTEXT_SIGNALS.isHorizontalRule(line)) score += 1;
  }

  return score;
}

module.exports = { classify };
