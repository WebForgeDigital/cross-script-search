import { describe, expect, it } from "vitest";
import { createSearch } from "../../src";

describe("Unicode edge cases", () => {
  const cases = [
    ["Córdoba", "Cordoba"],
    ["Cafe\u0301", "Café"],
    ["Ｍｏｓｋｖａ", "Moskva"],
    ["Москва", "МОСКВА"],
    ["Երևան", "ԵՐԵՎԱՆ"],
    ["Alpha\u00a0Beta", "Alpha Beta"],
    ["Alpha\tBeta", "Alpha Beta"],
    ["Alpha\nBeta", "Alpha Beta"],
    ["Alpha—Beta", "Alpha Beta"],
    ["Alpha\u200bBeta", "Alpha Beta"],
    ["O’Connor", "OConnor"],
  ] as const;

  for (const [text, query] of cases) {
    it(`normalizes ${JSON.stringify(text)}`, () => {
      for (const indexStrategy of ["exhaustive", "optimized"] as const) {
        const engine = createSearch({ indexStrategy });

        engine.add({ id: "a", text });

        expect(engine.search(query)[0]?.document.id).toBe("a");
      }
    });
  }

  it("handles unsupported scripts deterministically", () => {
    const engine = createSearch();

    engine.addAll([
      { id: "a", text: "東京" },
      { id: "b", text: "Αθήνα" },
      { id: "c", text: "თბილისი" },
      { id: "d", text: "القاهرة" },
    ]);

    for (const query of ["東京", "Αθήνα", "თბილისი", "القاهرة"]) {
      expect(engine.search(query)[0]?.match).toBe("original");
    }
  });

  it("handles punctuation-only queries", () => {
    const engine = createSearch();

    engine.add({ id: "a", text: "Alpha" });

    for (const query of ["", " ", "!!!", "😀", "\u200b", "\u0301"]) {
      expect(engine.search(query)).toEqual([]);
    }
  });
});
