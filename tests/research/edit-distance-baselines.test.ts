import { describe, expect, it } from "vitest";

import {
  editDistance,
  createEditDistanceBaselines,
} from "../../research/benchmarks/baselines/edit-distance";

describe("Edit distance", () => {
  it("recognizes identical strings", () => {
    expect(editDistance("moskva", "moskva")).toBe(0);
  });

  it("handles empty strings", () => {
    expect(editDistance("", "")).toBe(0);
    expect(editDistance("", "abc")).toBe(3);
    expect(editDistance("abc", "")).toBe(3);
  });

  it("handles insertion", () => {
    expect(editDistance("omk", "omsk")).toBe(1);
  });

  it("handles deletion", () => {
    expect(editDistance("omsk", "omk")).toBe(1);
  });

  it("handles substitution", () => {
    expect(editDistance("sohi", "sochi")).toBe(1);
  });

  it("computes standard Levenshtein distance", () => {
    expect(editDistance("kitten", "sitting")).toBe(3);
  });

  it("does not count transposition as one standard edit", () => {
    expect(editDistance("ab", "ba")).toBe(2);
  });

  it("supports adjacent transpositions in OSA mode", () => {
    expect(editDistance("ab", "ba", true)).toBe(1);
  });

  it("distinguishes OSA from unrestricted Damerau-Levenshtein", () => {
    expect(editDistance("CA", "ABC", true)).toBe(3);
  });

  it("supports Cyrillic and Armenian", () => {
    expect(editDistance("Москва", "Моска")).toBe(1);
    expect(editDistance("Երևան", "Երևան")).toBe(0);
  });

  it("counts Unicode code points", () => {
    expect(editDistance("😀", "")).toBe(1);
  });

  it("is symmetric", () => {
    expect(editDistance("abc", "ac", true)).toBe(editDistance("ac", "abc", true));
  });
});

describe("Edit distance baselines", () => {
  it("creates sixteen unique configurations", () => {
    const engines = createEditDistanceBaselines();

    expect(engines).toHaveLength(16);

    expect(new Set(engines.map((engine) => engine.name)).size).toBe(16);
  });

  it("finds original names", async () => {
    for (const engine of createEditDistanceBaselines()) {
      await engine.build([{ id: "1", text: "Москва" }]);

      const results = await engine.search("Москва", 5);

      expect(results[0]?.documentId, engine.name).toBe("1");
    }
  });

  it("finds transliterated names", async () => {
    const engines = createEditDistanceBaselines().filter(
      (engine) => !engine.name.startsWith("original+"),
    );

    for (const engine of engines) {
      await engine.build([{ id: "1", text: "Москва" }]);

      const results = await engine.search("Moskva", 5);

      expect(results[0]?.documentId, engine.name).toBe("1");
    }
  });

  it("supports a one-character typo", async () => {
    for (const engine of createEditDistanceBaselines()) {
      await engine.build([{ id: "1", text: "Omsk" }]);

      const results = await engine.search("Omk", 5);

      expect(results[0]?.documentId, engine.name).toBe("1");
    }
  });

  it("rejects unrelated queries", async () => {
    for (const engine of createEditDistanceBaselines()) {
      await engine.build([{ id: "1", text: "Москва" }]);

      expect(await engine.search("zzzzzzzz", 5)).toEqual([]);
    }
  });

  it("rejects empty queries and zero limits", async () => {
    for (const engine of createEditDistanceBaselines()) {
      await engine.build([{ id: "1", text: "Moskva" }]);

      expect(await engine.search("", 5)).toEqual([]);
      expect(await engine.search("   ", 5)).toEqual([]);
      expect(await engine.search("Moskva", 0)).toEqual([]);
    }
  });

  it("prioritizes exact matches", async () => {
    for (const engine of createEditDistanceBaselines()) {
      await engine.build([
        { id: "1", text: "Moskva" },
        { id: "2", text: "Mosk" },
      ]);

      const results = await engine.search("Moskva", 1);

      expect(results).toEqual([{ documentId: "1", score: 1 }]);
    }
  });

  it("replaces previous documents on rebuild", async () => {
    for (const engine of createEditDistanceBaselines()) {
      await engine.build([{ id: "old", text: "Moskva" }]);

      await engine.build([{ id: "new", text: "Cordoba" }]);

      expect(await engine.search("Moskva", 5)).toEqual([]);

      const results = await engine.search("Cordoba", 5);

      expect(results[0]?.documentId).toBe("new");
    }
  });
});
