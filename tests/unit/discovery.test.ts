import {
  describe,
  expect,
  it
} from "vitest";

import {
  getTool,
  searchTools,
  tools
} from "../../src/data/tools";

describe("Tool discovery", () => {
  it("returns all registered tools for an empty query", () => {
    expect(searchTools("")).toHaveLength(tools.length);
  });

  it("finds a tool by its name", () => {
    expect(searchTools("word counter")[0]?.id)
      .toBe("word-counter");
  });

  it("finds a tool by an everyday problem", () => {
    expect(searchTools("remove duplicate lines")[0]?.id)
      .toBe("text-cleaner");
  });

  it("finds JSON formatting through keywords", () => {
    expect(searchTools("minify json")[0]?.id)
      .toBe("json-formatter");
  });

  it("supports mixed-case searches", () => {
    expect(searchTools("JsOn")[0]?.id)
      .toBe("json-formatter");
  });

  it("returns no results for unknown requirements", () => {
    expect(
      searchTools("nonexistentsearchphrase")
    ).toHaveLength(0);
  });

  it("uses unique tool identifiers", () => {
    const identifiers = tools.map(tool => tool.id);

    expect(new Set(identifiers).size)
      .toBe(identifiers.length);
  });

  it("does not expose unregistered tools", () => {
    expect(getTool("unregistered")).toBeUndefined();
  });
});