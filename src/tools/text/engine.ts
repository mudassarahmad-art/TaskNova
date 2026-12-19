export const MAX_TEXT_LENGTH = 250_000;

export interface WordStatistics {
  words: number;
  characters: number;
  charactersWithoutSpaces: number;
  sentences: number;
  paragraphs: number;
  readingSeconds: number;
}

export function measureText(
  value: string,
  wordsPerMinute = 225
): WordStatistics {
  if (
    !Number.isFinite(wordsPerMinute) ||
    wordsPerMinute <= 0
  ) {
    throw new Error("Reading speed must be positive.");
  }

  const trimmed = value.trim();

  let words = 0;
  let sentences = 0;
  let characters = 0;
  let charactersWithoutSpaces = 0;

  if (typeof Intl.Segmenter === "function") {
    const wordSegmenter = new Intl.Segmenter(undefined, {
      granularity: "word"
    });

    const sentenceSegmenter = new Intl.Segmenter(undefined, {
      granularity: "sentence"
    });

    const characterSegmenter = new Intl.Segmenter(undefined, {
      granularity: "grapheme"
    });

    for (const item of wordSegmenter.segment(value)) {
      if (item.isWordLike) words++;
    }

    for (const item of sentenceSegmenter.segment(trimmed)) {
      if (item.segment.trim()) sentences++;
    }

    for (const item of characterSegmenter.segment(value)) {
      characters++;

      if (item.segment.trim()) {
        charactersWithoutSpaces++;
      }
    }
  } else {
    words =
      value.match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu)
        ?.length ?? 0;

    sentences = trimmed
      ? trimmed
          .split(/[.!?。！？]+/u)
          .filter(sentence => sentence.trim()).length
      : 0;

    characters = Array.from(value).length;

    charactersWithoutSpaces = Array.from(
      value.replace(/\s/gu, "")
    ).length;
  }

  const paragraphs = trimmed
    ? trimmed.split(/\r?\n\s*\r?\n/u).length
    : 0;

  return {
    words,
    sentences,
    paragraphs,
    characters,
    charactersWithoutSpaces,
    readingSeconds:
      words === 0
        ? 0
        : Math.ceil((words / wordsPerMinute) * 60)
  };
}

export type LetterCase =
  | "preserve"
  | "upper"
  | "lower"
  | "title";

export interface CleanerOptions {
  trimLines: boolean;
  collapseSpaces: boolean;
  removeDuplicates: boolean;
  removeBlankLines: boolean;
  joinLines: boolean;
  letterCase: LetterCase;
}

export const defaultCleanerOptions: CleanerOptions = {
  trimLines: true,
  collapseSpaces: true,
  removeDuplicates: false,
  removeBlankLines: false,
  joinLines: false,
  letterCase: "preserve"
};

function changeCase(
  value: string,
  mode: LetterCase
): string {
  switch (mode) {
    case "upper":
      return value.toLocaleUpperCase();

    case "lower":
      return value.toLocaleLowerCase();

    case "title":
      return value
        .toLocaleLowerCase()
        .replace(
          /(^|[\s\p{P}])(\p{L})/gu,
          (_, boundary: string, letter: string) =>
            boundary + letter.toLocaleUpperCase()
        );

    default:
      return value;
  }
}

export function cleanText(
  value: string,
  options: CleanerOptions
): string {
  let lines = value
    .replace(/\r\n?/g, "\n")
    .split("\n");

  if (options.trimLines) {
    lines = lines.map(line => line.trim());
  }

  if (options.collapseSpaces) {
    lines = lines.map(line =>
      line.replace(/[^\S\r\n]+/gu, " ")
    );
  }

  lines = lines.map(line =>
    changeCase(line, options.letterCase)
  );

  if (options.removeBlankLines) {
    lines = lines.filter(line => line.trim().length > 0);
  }

  if (options.removeDuplicates) {
    lines = [...new Set(lines)];
  }

  if (options.joinLines) {
    return lines
      .map(line => line.trim())
      .filter(Boolean)
      .join(" ");
  }

  return lines.join("\n");
}

export type JsonMode = "pretty" | "minify";

export type JsonResult =
  | {
      valid: true;
      output: string;
      root: string;
    }
  | {
      valid: false;
      error: string;
    };

/*
 * Format validated JSON lexically rather than serializing
 * the parsed object. This preserves large numeric literals,
 * duplicate object keys and original string escapes.
 */
export function formatJson(
  value: string,
  mode: JsonMode,
  indentation: 2 | 4 = 2
): JsonResult {
  if (!value.trim()) {
    return {
      valid: false,
      error: "Enter a JSON value to begin."
    };
  }

  if (value.length > MAX_TEXT_LENGTH) {
    return {
      valid: false,
      error: "This JSON exceeds the current input limit."
    };
  }

  try {
    JSON.parse(value);
  } catch (error) {
    return {
      valid: false,
      error:
        error instanceof Error
          ? error.message
          : "Invalid JSON syntax."
    };
  }

  const compact: string[] = [];

  let inString = false;
  let escaped = false;

  for (const character of value) {
    if (inString) {
      compact.push(character);

      if (escaped) {
        escaped = false;
      } else if (character === "\\") {
        escaped = true;
      } else if (character === '"') {
        inString = false;
      }

      continue;
    }

    if (character === '"') {
      inString = true;
      compact.push(character);
    } else if (!/\s/u.test(character)) {
      compact.push(character);
    }
  }

  const source = compact.join("");

  const root =
    source.startsWith("{")
      ? "Object"
      : source.startsWith("[")
        ? "Array"
        : source.startsWith('"')
          ? "String"
          : source === "null"
            ? "Null"
            : source === "true" || source === "false"
              ? "Boolean"
              : "Number";

  if (mode === "minify") {
    return {
      valid: true,
      root,
      output: source
    };
  }

  const output: string[] = [];

  let depth = 0;
  let outputLength = 0;

  inString = false;
  escaped = false;

  const newline = () =>
    "\n" + " ".repeat(depth * indentation);

  function append(text: string) {
    outputLength += text.length;

    if (outputLength > 2_000_000) {
      throw new Error(
        "Formatted output is too large. Try minified mode."
      );
    }

    output.push(text);
  }

  try {
    for (let index = 0; index < source.length; index++) {
      const character = source[index];

      if (inString) {
        append(character);

        if (escaped) {
          escaped = false;
        } else if (character === "\\") {
          escaped = true;
        } else if (character === '"') {
          inString = false;
        }

        continue;
      }

      if (character === '"') {
        inString = true;
        append(character);
        continue;
      }

      if (character === "{" || character === "[") {
        append(character);
        depth++;

        if (depth > 200) {
          throw new Error(
            "This JSON is too deeply nested for preview."
          );
        }

        const next = source[index + 1];

        if (next !== "}" && next !== "]") {
          append(newline());
        }

        continue;
      }

      if (character === "}" || character === "]") {
        depth--;

        const previous = source[index - 1];

        if (previous !== "{" && previous !== "[") {
          append(newline());
        }

        append(character);
        continue;
      }

      if (character === ",") {
        append("," + newline());
        continue;
      }

      if (character === ":") {
        append(": ");
        continue;
      }

      append(character);
    }

    return {
      valid: true,
      root,
      output: output.join("")
    };
  } catch (error) {
    return {
      valid: false,
      error:
        error instanceof Error
          ? error.message
          : "Unable to format this JSON."
    };
  }
}