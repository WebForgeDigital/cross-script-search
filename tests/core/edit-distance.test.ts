import { describe, expect, it } from "vitest";

import { editDistance } from "../../src/matching/edit-distance";

import { editDistance as reference } from "../../research/benchmarks/baselines/edit-distance";

describe("Production edit distance", () => {
  it.each([
    ["", ""],
    ["", "abc"],
    ["abc", ""],
    ["kitten", "sitting"],
    ["alpha", "alpha"],
    ["ab", "ba"],
    ["Երևան", "Երեվան"],
    ["Москва", "Мосвка"],
    ["😀a", "a😀"],
  ])("matches reference: %s / %s", (a, b) => {
    expect(editDistance(a, b, false)).toBe(reference(a, b, false));

    expect(editDistance(a, b, true)).toBe(reference(a, b, true));
  });
});
