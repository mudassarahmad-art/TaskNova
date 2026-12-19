import {
  describe,
  expect,
  it
} from "vitest";

import {
  cleanText,
  defaultCleanerOptions,
  formatJson,
  MAX_TEXT_LENGTH,
  measureText
} from "../../src/tools/text/engine";

describe("Word and character counter", () => {
  it("handles empty input", () => {
    expect(measureText("")).toEqual({
      words: 0,
      characters: 0,
      charactersWithoutSpaces: 0,
      sentences: 0,
      paragraphs: 0,
      readingSeconds: 0
    });
  });

  it("counts an ordinary English sentence", () => {
    const stats = measureText("Hello world.");

    expect(stats.words).toBe(2);
    expect(stats.sentences).toBe(1);
    expect(stats.characters).toBe(12);
    expect(stats.charactersWithoutSpaces).toBe(11);
  });

  it("recognizes paragraphs separated by blank lines", () => {
    const stats = measureText(
      "First paragraph.\n\nSecond paragraph."
    );

    expect(stats.paragraphs).toBe(2);
  });

  it("handles whitespace-only text", () => {
    const stats = measureText(" \n\t  ");

    expect(stats.words).toBe(0);
    expect(stats.paragraphs).toBe(0);
    expect(stats.charactersWithoutSpaces).toBe(0);
  });

  it("estimates reading time using the chosen speed", () => {
    const input = Array(120).fill("word").join(" ");

    expect(measureText(input, 120).readingSeconds)
      .toBe(60);
  });

  it("rejects invalid reading speeds", () => {
    expect(() => measureText("Example", 0)).toThrow();

    expect(() => measureText("Example", -1)).toThrow();
  });

  it("supports international text", () => {
    expect(measureText("مرحبا بالعالم").words)
      .toBeGreaterThan(0);
  });

  it("counts a simple emoji as one character", () => {
    expect(measureText("🚀").characters).toBe(1);
  });
});

describe("Text cleaner", () => {
  it("removes extra spaces", () => {
    expect(
      cleanText(
        "  Hello    world  ",
        defaultCleanerOptions
      )
    ).toBe("Hello world");
  });

  it("preserves intentional paragraphs by default", () => {
    expect(
      cleanText("A\n\nB", defaultCleanerOptions)
    ).toBe("A\n\nB");
  });

  it("removes repeated lines when enabled", () => {
    expect(
      cleanText("A\nB\nA", {
        ...defaultCleanerOptions,
        removeDuplicates: true
      })
    ).toBe("A\nB");
  });

  it("normalizes Windows line endings", () => {
    expect(
      cleanText("A\r\nB", defaultCleanerOptions)
    ).toBe("A\nB");
  });

  it("joins unnecessary line breaks", () => {
    expect(
      cleanText("A\n\nB\nC", {
        ...defaultCleanerOptions,
        joinLines: true
      })
    ).toBe("A B C");
  });

  it("converts text to uppercase", () => {
    expect(
      cleanText("TaskNova", {
        ...defaultCleanerOptions,
        letterCase: "upper"
      })
    ).toBe("TASKNOVA");
  });

  it("converts basic title case", () => {
    expect(
      cleanText("hello world", {
        ...defaultCleanerOptions,
        letterCase: "title"
      })
    ).toBe("Hello World");
  });

  it("handles empty input", () => {
    expect(
      cleanText("", defaultCleanerOptions)
    ).toBe("");
  });

  it("handles large repeated input", () => {
    const input = "A\n".repeat(50000);

    expect(
      cleanText(input, {
        ...defaultCleanerOptions,
        removeDuplicates: true,
        removeBlankLines: true
      })
    ).toBe("A");
  });
});

describe("JSON formatter", () => {
  it("formats a valid object", () => {
    const result = formatJson(
      '{"name":"Nova","age":2}',
      "pretty"
    );

    expect(result.valid).toBe(true);

    if (result.valid) {
      expect(result.output).toBe(
        '{\n  "name": "Nova",\n  "age": 2\n}'
      );
    }
  });

  it("minifies valid JSON", () => {
    const result = formatJson(
      '{ "a" : [ 1, 2 ] }',
      "minify"
    );

    expect(result).toEqual({
      valid: true,
      root: "Object",
      output: '{"a":[1,2]}'
    });
  });

  it("does not remove whitespace from strings", () => {
    const result = formatJson(
      '{"message":"hello   world"}',
      "minify"
    );

    if (!result.valid) {
      throw new Error(result.error);
    }

    expect(result.output).toBe(
      '{"message":"hello   world"}'
    );
  });

  it("rejects malformed input", () => {
    expect(
      formatJson('{"a":}', "pretty").valid
    ).toBe(false);
  });

  it("rejects trailing commas", () => {
    expect(
      formatJson("[1,2,]", "pretty").valid
    ).toBe(false);
  });

  it("rejects empty input", () => {
    expect(
      formatJson("   ", "pretty").valid
    ).toBe(false);
  });

  it("supports null as a valid JSON root", () => {
    expect(formatJson("null", "pretty")).toEqual({
      valid: true,
      root: "Null",
      output: "null"
    });
  });

  it("preserves large numeric literals", () => {
    const source = '{"id":900719925474099312345}';

    const result = formatJson(source, "minify");

    if (!result.valid) {
      throw new Error(result.error);
    }

    expect(result.output).toBe(source);
  });

  it("preserves duplicate object members", () => {
    const source = '{"a":1,"a":2}';

    const result = formatJson(source, "minify");

    if (!result.valid) {
      throw new Error(result.error);
    }

    expect(result.output).toBe(source);
  });

  it("preserves escaped strings", () => {
    const source = JSON.stringify({
      value: 'A "quoted" value with \\ and commas,'
    });

    const result = formatJson(source, "pretty");

    if (!result.valid) {
      throw new Error(result.error);
    }

    expect(JSON.parse(result.output)).toEqual(
      JSON.parse(source)
    );
  });

  it("rejects oversized input", () => {
    const source = "1".repeat(MAX_TEXT_LENGTH + 1);

    expect(
      formatJson(source, "pretty").valid
    ).toBe(false);
  });

  it("limits excessively nested formatted output", () => {
    const source =
      "[".repeat(201) + "0" + "]".repeat(201);

    expect(
      formatJson(source, "pretty").valid
    ).toBe(false);
  });
});