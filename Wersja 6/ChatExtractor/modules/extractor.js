/**
 * Extractor — orchestrates the extraction pipeline.
 *
 * Two modes:
 *   1. Local (deterministic): parser.js extracts code blocks and files. No API needed.
 *   2. AI fallback: sends chat to OpenAI when local extraction finds nothing.
 *
 * Options:
 *   - useAI: boolean — enable OpenAI fallback (default: false)
 *   - metalanguage: boolean — enable create: instructions (default: false)
 */
const parser = require("./parser");
const metalanguage = require("./metalanguage");

let openaiClient = null;

function getOpenAIClient() {
  if (!openaiClient) {
    try {
      const OpenAI = require("openai");
      if (process.env.OPENAI_API_KEY) {
        openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      }
    } catch (_) {}
  }
  return openaiClient;
}

/**
 * Extract files from parsed chat.
 *
 * @param {Object} parsedChat - Output from parser.parseChat()
 * @param {Object} options
 * @param {boolean} options.useAI - Enable OpenAI fallback
 * @param {boolean} options.metalanguage - Enable create: instructions
 * @returns {{ files: Object, todo: string[], report: Object }}
 */
async function process(parsedChat, options = {}) {
  const {
    useAI = false,
    metalanguage: enableMetalanguage = false,
  } = options;

  const rawText = parsedChat.raw || (typeof parsedChat === "string" ? parsedChat : "");
  const result = {
    files: {},
    todo: [],
    report: {
      mode: "local",
      codeBlocksFound: 0,
      codeBlocksWithFilename: 0,
      codeBlocksWithoutFilename: 0,
      detectedFilesFound: 0,
      metalanguageInstructions: 0,
      aiUsed: false,
    },
  };

  // Step 1: Get parsed data
  const parsed = parsedChat.codeBlocks ? parsedChat : parser.parseChat(rawText);

  result.report.codeBlocksFound = parsed.codeBlocks.length;

  // Step 2: Fenced code blocks → files
  let unnamedCount = 0;
  for (const block of parsed.codeBlocks) {
    if (block.filename) {
      result.files[block.filename] = block.content;
      result.report.codeBlocksWithFilename++;
    } else {
      unnamedCount++;
      result.report.codeBlocksWithoutFilename++;
      const ext = parser.languageToExtension(block.language) || ".txt";
      const name = `unnamed_block_${unnamedCount}${ext}`;
      result.files[name] = block.content;
    }
  }

  // Step 3: Detected files (document-as-file, unfenced code)
  if (parsed.detectedFiles && parsed.detectedFiles.length > 0) {
    result.report.detectedFilesFound = parsed.detectedFiles.length;
    for (const detected of parsed.detectedFiles) {
      if (detected.filename && detected.content && !(detected.filename in result.files)) {
        result.files[detected.filename] = detected.content;
      }
    }
  }

  // Step 4: Metalanguage create: instructions
  if (enableMetalanguage) {
    const metaResult = metalanguage.parseInstructions(rawText);

    result.report.metalanguageInstructions = metaResult.instructions.length;

    let directoryPrefix = "";

    for (const instr of metaResult.instructions) {
      if (instr.command === "create") {
        if (instr.content !== null) {
          // File with inline content
          result.files[instr.path] = instr.content;
        } else if (instr.path.endsWith("/")) {
          // Directory-only: use as prefix for all extracted files
          directoryPrefix = instr.path;
        }
      }
    }

    // Apply directory prefix to all files
    if (directoryPrefix) {
      const prefixed = {};
      for (const [name, content] of Object.entries(result.files)) {
        // Only prefix if the file isn't already under that directory
        if (name.startsWith(directoryPrefix)) {
          prefixed[name] = content;
        } else {
          prefixed[directoryPrefix + name] = content;
        }
      }
      result.files = prefixed;
    }
  }

  // Step 5: AI fallback (only when local found nothing)
  if (useAI && Object.keys(result.files).length === 0) {
    const client = getOpenAIClient();
    if (client) {
      try {
        const aiResult = await extractWithAI(client, rawText);
        if (aiResult && aiResult.files) {
          Object.assign(result.files, aiResult.files);
          result.report.mode = "ai";
          result.report.aiUsed = true;
        }
        if (aiResult && aiResult.todo) {
          result.todo.push(...aiResult.todo);
        }
      } catch (err) {
        result.todo.push(`AI extraction failed: ${err.message}`);
      }
    } else {
      result.todo.push("AI fallback requested but OPENAI_API_KEY not set. Add it to .env file.");
    }
  }

  return result;
}

async function extractWithAI(client, rawText) {
  const MAX_CHARS = 100000;
  const text = rawText.length > MAX_CHARS
    ? rawText.substring(0, MAX_CHARS) + "\n\n[...truncated...]"
    : rawText;

  const prompt = `Extract all code blocks and files from the following chat conversation.
For each piece of code, determine the correct filename based on context clues (mentions of filenames, file paths, or the code's purpose).

Return JSON in this exact format:
{
  "files": {
    "path/to/filename.ext": "file content here"
  },
  "todo": ["any notes about files that couldn't be extracted"]
}

Chat content:
${text}`;

  const response = await client.chat.completions.create({
    model: "gpt-4.1",
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
  });

  try {
    return JSON.parse(response.choices[0].message.content);
  } catch {
    return { files: {}, todo: ["AI response was not valid JSON"] };
  }
}

module.exports = { process };
