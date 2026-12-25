import { describe, expect, it } from "vitest";

import {
  createUFuzzyBaselines,
  createUFuzzyEngine,
} from "../../research/benchmarks/baselines/ufuzzy";

function baseline(name: string) {
  const engine = createUFuzzyBaselines().find((candidate) => candidate.name === name);

  if (!engine) {
    throw new Error(`Unknown baseline: ${name}`);
  }

  return engine;
}

describe("uFuzzy benchmark adapters", () => {
  it("creates six independent configurations", () => {
    const engines = createUFuzzyBaselines();

    expect(engines).toHaveLength(6);

    expect(new Set(engines.map((engine) => engine.name)).size).toBe(6);
  });

  it("returns no results before building", async () => {
    const engine = baseline("ufuzzy-default");

    expect(await engine.search("Yerevan", 5)).toEqual([]);
  });

  it("finds exact Latin names", async () => {
    const engine = baseline("ufuzzy-default");

    await engine.build([
      { id: "1", text: "Yerevan" },
      { id: "2", text: "Moscow" },
    ]);

    const results = await engine.search("Yerevan", 5);

    expect(results[0]?.documentId).toBe("1");
  });

  it("supports prefix matching", async () => {
    const engine = baseline("ufuzzy-default");

    await engine.build([{ id: "1", text: "Yerevan" }]);

    const results = await engine.search("Yere", 5);

    expect(results[0]?.documentId).toBe("1");
  });

  it("supports single-error matching", async () => {
    const engine = baseline("ufuzzy-single-error");

    await engine.build([{ id: "1", text: "Yerevan" }]);

    const results = await engine.search("Yervan", 5);

    expect(results[0]?.documentId).toBe("1");
  });

  it("preserves default Armenian limitations", async () => {
    const engine = baseline("ufuzzy-default");

    await engine.build([{ id: "1", text: "Երևան" }]);

    expect(await engine.search("Երևան", 5)).toEqual([]);
  });

  it("preserves default Cyrillic limitations", async () => {
    const engine = baseline("ufuzzy-default");

    await engine.build([{ id: "1", text: "Москва" }]);

    expect(await engine.search("Москва", 5)).toEqual([]);
  });

  it("finds Armenian names in Unicode mode", async () => {
    const engine = baseline("ufuzzy-unicode");

    await engine.build([{ id: "1", text: "Երևան" }]);

    const results = await engine.search("Երևան", 5);

    expect(results[0]?.documentId).toBe("1");
  });

  it("finds Cyrillic names in Unicode mode", async () => {
    const engine = baseline("ufuzzy-unicode");

    await engine.build([{ id: "1", text: "Москва" }]);

    const results = await engine.search("Москва", 5);

    expect(results[0]?.documentId).toBe("1");
  });

  it("supports normalized diacritic matching", async () => {
    const engine = baseline("ufuzzy-normalized");

    await engine.build([{ id: "1", text: "Córdoba" }]);

    const results = await engine.search("Cordoba", 5);

    expect(results[0]?.documentId).toBe("1");
  });

  it("does not automatically transliterate", async () => {
    const engine = baseline("ufuzzy-unicode-normalized");

    await engine.build([{ id: "1", text: "Երևան" }]);

    expect(await engine.search("Yerevan", 5)).toEqual([]);
  });

  it("respects result limits", async () => {
    const engine = baseline("ufuzzy-default");

    await engine.build([
      { id: "1", text: "Yerevan" },
      { id: "2", text: "Yerevan" },
    ]);

    expect(await engine.search("Yerevan", 1)).toHaveLength(1);
    expect(await engine.search("Yerevan", 0)).toEqual([]);
  });

  it("rejects empty queries", async () => {
    const engine = baseline("ufuzzy-default");

    await engine.build([{ id: "1", text: "Yerevan" }]);

    expect(await engine.search("", 5)).toEqual([]);
    expect(await engine.search(" ", 5)).toEqual([]);
  });

  it("clears previous documents when rebuilding", async () => {
    const engine = baseline("ufuzzy-default");

    await engine.build([{ id: "1", text: "Moscow" }]);

    await engine.build([{ id: "2", text: "Yerevan" }]);

    expect(await engine.search("Moscow", 5)).toEqual([]);

    const results = await engine.search("Yerevan", 5);

    expect(results[0]?.documentId).toBe("2");
  });

  it("preserves document IDs after skipping empty texts", async () => {
    const engine = createUFuzzyEngine({
      name: "test",
    });

    await engine.build([
      { id: "empty", text: " " },
      { id: "valid", text: "Yerevan" },
    ]);

    const results = await engine.search("Yerevan", 5);

    expect(results[0]?.documentId).toBe("valid");
  });

  it("returns valid ranked results in every configuration", async () => {
    for (const engine of createUFuzzyBaselines()) {
      await engine.build([
        { id: "1", text: "Yerevan" },
        { id: "2", text: "Yerevan" },
        { id: "3", text: "Երևան" },
        { id: "4", text: "Москва" },
      ]);

      const results = await engine.search("Yerevan", 5);

      expect(results.length).toBeGreaterThan(0);
      expect(results.length).toBeLessThanOrEqual(5);

      expect(new Set(results.map((result) => result.documentId)).size).toBe(results.length);

      for (const result of results) {
        expect(["1", "2", "3", "4"]).toContain(result.documentId);

        expect(Number.isFinite(result.score)).toBe(true);
      }
    }
  });
});
