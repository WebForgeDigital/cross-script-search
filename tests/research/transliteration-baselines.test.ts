import { describe, expect, it } from "vitest";

import {
  createTransliterationBaselines,
  createTransliterationNormalizers,
} from "../../research/benchmarks/baselines/transliteration";

const normalizers = createTransliterationNormalizers();

describe("Transliteration normalizers", () => {
  it("creates three independent normalizers", () => {
    expect(normalizers).toHaveLength(3);

    expect(new Set(normalizers.map((item) => item.name)).size).toBe(3);
  });

  it.each(normalizers)("$name transliterates Cyrillic", ({ normalize }) => {
    expect(normalize("Москва")).toBe("moskva");
  });

  it.each(normalizers)("$name folds Latin diacritics", ({ normalize }) => {
    expect(normalize("Córdoba")).toBe("cordoba");
  });

  it.each(normalizers)("$name produces Latin Armenian representations", ({ normalize }) => {
    const result = normalize("Երևան");

    expect(result).not.toBe("");
    expect(result).toMatch(/^[a-z]+$/);
  });

  it.each(normalizers)("$name normalizes empty input", ({ normalize }) => {
    expect(normalize("")).toBe("");
    expect(normalize("   ")).toBe("");
  });

  it.each(normalizers)("$name is deterministic", ({ normalize }) => {
    const input = "Երևան Москва Córdoba";

    expect(normalize(input)).toBe(normalize(input));
  });

  it.each(normalizers)("$name normalizes Latin case", ({ normalize }) => {
    expect(normalize("MOSKVA")).toBe("moskva");
  });
});

describe("Transliteration benchmark combinations", () => {
  it("creates eighteen unique configurations", () => {
    const engines = createTransliterationBaselines();

    expect(engines).toHaveLength(18);

    expect(new Set(engines.map((engine) => engine.name)).size).toBe(18);
  });

  it("finds transliterated Cyrillic across all engines", async () => {
    for (const engine of createTransliterationBaselines()) {
      await engine.build([
        { id: "1", text: "Москва" },
        { id: "2", text: "Yerevan" },
      ]);

      const results = await engine.search("Moskva", 5);

      expect(
        results.some((result) => result.documentId === "1"),
        engine.name,
      ).toBe(true);
    }
  });

  it("preserves original Cyrillic queries", async () => {
    for (const engine of createTransliterationBaselines()) {
      await engine.build([{ id: "1", text: "Москва" }]);

      const results = await engine.search("Москва", 5);

      expect(
        results.some((result) => result.documentId === "1"),
        engine.name,
      ).toBe(true);
    }
  });

  it("preserves original Armenian queries", async () => {
    for (const engine of createTransliterationBaselines()) {
      await engine.build([{ id: "1", text: "Երևան" }]);

      const results = await engine.search("Երևան", 5);

      expect(
        results.some((result) => result.documentId === "1"),
        engine.name,
      ).toBe(true);
    }
  });

  it("supports Latin diacritic folding", async () => {
    for (const engine of createTransliterationBaselines()) {
      await engine.build([{ id: "1", text: "Córdoba" }]);

      const results = await engine.search("Cordoba", 5);

      expect(
        results.some((result) => result.documentId === "1"),
        engine.name,
      ).toBe(true);
    }
  });

  it("rejects empty queries", async () => {
    for (const engine of createTransliterationBaselines()) {
      await engine.build([{ id: "1", text: "Москва" }]);

      expect(await engine.search("", 5)).toEqual([]);
      expect(await engine.search("   ", 5)).toEqual([]);
    }
  });

  it("respects result limits", async () => {
    for (const engine of createTransliterationBaselines()) {
      await engine.build([
        { id: "1", text: "Москва" },
        { id: "2", text: "Moskva" },
      ]);

      expect((await engine.search("Moskva", 1)).length).toBeLessThanOrEqual(1);
    }
  });

  it("returns only valid document IDs and scores", async () => {
    for (const engine of createTransliterationBaselines()) {
      await engine.build([
        { id: "1", text: "Москва" },
        { id: "2", text: "Երևան" },
        { id: "3", text: "Córdoba" },
      ]);

      for (const query of ["Moskva", "Yerevan", "Cordoba", "Unknown"]) {
        const results = await engine.search(query, 5);

        for (const result of results) {
          expect(["1", "2", "3"]).toContain(result.documentId);

          expect(Number.isFinite(result.score)).toBe(true);
        }

        expect(new Set(results.map((result) => result.documentId)).size).toBe(results.length);
      }
    }
  });
});
