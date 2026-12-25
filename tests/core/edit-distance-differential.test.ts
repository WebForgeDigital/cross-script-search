import { describe, expect, it } from "vitest";

import { editDistance } from "../../src/matching/edit-distance";

import { editDistance as reference } from "../../research/benchmarks/baselines/edit-distance";

function generator(seed: number) {
  let state = seed >>> 0;

  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;

    return state;
  };
}

describe("Optimized edit distance", () => {
  it("matches reference for 10000 Unicode pairs", () => {
    const next = generator(20261225);

    const alphabet = Array.from("abcxyzաբգдежёéñ😀");

    function word(): string {
      const length = next() % 25;

      return Array.from({ length }, () => alphabet[next() % alphabet.length]!).join("");
    }

    for (let i = 0; i < 10000; i++) {
      const a = word();
      const b = word();

      for (const transpositions of [false, true]) {
        expect(editDistance(a, b, transpositions), JSON.stringify({ a, b, transpositions })).toBe(
          reference(a, b, transpositions),
        );
      }
    }
  });

  it("preserves adjacent transpositions", () => {
    expect(editDistance("ab", "ba", true)).toBe(1);
    expect(editDistance("ab", "ba", false)).toBe(2);
  });

  it("supports supplementary Unicode characters", () => {
    expect(editDistance("😀a", "a😀", true)).toBe(1);
  });

  it("handles asymmetric lengths", () => {
    const a = "a".repeat(1024);
    const b = "a";

    expect(editDistance(a, b, true)).toBe(1023);
    expect(editDistance(b, a, true)).toBe(1023);
  });

  it("preserves empty input behavior", () => {
    expect(editDistance("", "")).toBe(0);
    expect(editDistance("", "abc")).toBe(3);
    expect(editDistance("abc", "")).toBe(3);
  });

  it("preserves OSA rather than unrestricted Damerau behavior", () => {
    expect(editDistance("CA", "ABC", true)).toBe(reference("CA", "ABC", true));
  });
});
