import { describe, expect, it } from "vitest";

import { detectScript, detectScripts } from "../../src/core/scripts";

describe("Script detection", () => {
  it.each([
    ["Երևան", "Armenian"],
    ["Москва", "Cyrillic"],
    ["Córdoba", "Latin"],
    ["Mосква", "Mixed"],
    ["Երևան Moscow", "Mixed"],
    ["თბილისი", "Other"],
    ["123-456", "Common"],
    ["", "Common"],
    ["Cafe 123", "Latin"],
  ])("detects %s", (input, expected) => {
    expect(detectScript(input)).toBe(expected);
  });

  it("preserves script encounter order", () => {
    expect(detectScripts("Москва Երևան London")).toEqual(["Cyrillic", "Armenian", "Latin"]);
  });
});
