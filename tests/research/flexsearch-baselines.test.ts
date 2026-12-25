import { describe, expect, it } from "vitest";

import {
  createFlexSearchBaselines,
  createFlexSearchEngine,
} from "../../research/benchmarks/baselines/flexsearch";

describe("FlexSearch benchmark adapters", () => {
  it("creates eight independent configurations", () => {
    const engines = createFlexSearchBaselines();

    expect(engines).toHaveLength(8);

    expect(new Set(engines.map((engine) => engine.name)).size).toBe(8);
  });

  it("returns no results before building", async () => {
    const engine = createFlexSearchEngine({
      name: "test",
    });

    expect(await engine.search("Moscow", 5)).toEqual([]);
  });

  it("finds exact Latin names", async () => {
    const engine = createFlexSearchEngine({
      name: "test",
    });

    await engine.build([
      { id: "1", text: "Yerevan" },
      { id: "2", text: "Moscow" },
    ]);

    const results = await engine.search("Yerevan", 5);

    expect(results[0]?.documentId).toBe("1");
  });

  it("finds Armenian names", async () => {
    const engine = createFlexSearchEngine({
      name: "test",
    });

    await engine.build([{ id: "1", text: "Երևան" }]);

    const results = await engine.search("Երևան", 5);

    expect(results[0]?.documentId).toBe("1");
  });

  it("finds Cyrillic names", async () => {
    const engine = createFlexSearchEngine({
      name: "test",
    });

    await engine.build([{ id: "1", text: "Москва" }]);

    const results = await engine.search("Москва", 5);

    expect(results[0]?.documentId).toBe("1");
  });

  it("supports built-in diacritic normalization", async () => {
    const engine = createFlexSearchEngine({
      name: "test",
      indexOptions: {
        tokenize: "strict",
      },
    });

    await engine.build([{ id: "1", text: "Córdoba" }]);

    const results = await engine.search("Cordoba", 5);

    expect(results[0]?.documentId).toBe("1");
  });

  it("supports forward prefix matching", async () => {
    const engine = createFlexSearchEngine({
      name: "test",
      indexOptions: {
        tokenize: "forward",
      },
    });

    await engine.build([{ id: "1", text: "Yerevan" }]);

    const results = await engine.search("Yere", 5);

    expect(results[0]?.documentId).toBe("1");
  });

  it("supports full substring matching", async () => {
    const engine = createFlexSearchEngine({
      name: "test",
      indexOptions: {
        tokenize: "full",
      },
    });

    await engine.build([{ id: "1", text: "Yerevan" }]);

    const results = await engine.search("reva", 5);

    expect(results[0]?.documentId).toBe("1");
  });

  it("does not return unrelated strict matches", async () => {
    const engine = createFlexSearchEngine({
      name: "test",
      indexOptions: {
        tokenize: "strict",
      },
    });

    await engine.build([{ id: "1", text: "Yerevan" }]);

    expect(await engine.search("Unknown", 5)).toEqual([]);
  });

  it("respects result limits", async () => {
    const engine = createFlexSearchEngine({
      name: "test",
    });

    await engine.build([
      { id: "1", text: "Yerevan" },
      { id: "2", text: "Yerevan" },
    ]);

    expect(await engine.search("Yerevan", 1)).toHaveLength(1);
    expect(await engine.search("Yerevan", 0)).toEqual([]);
  });

  it("rejects empty queries", async () => {
    const engine = createFlexSearchEngine({
      name: "test",
    });

    await engine.build([{ id: "1", text: "Yerevan" }]);

    expect(await engine.search("", 5)).toEqual([]);
    expect(await engine.search(" ", 5)).toEqual([]);
  });

  it("clears previous documents when rebuilding", async () => {
    const engine = createFlexSearchEngine({
      name: "test",
    });

    await engine.build([{ id: "1", text: "Moscow" }]);

    await engine.build([{ id: "2", text: "Yerevan" }]);

    expect(await engine.search("Moscow", 5)).toEqual([]);

    const results = await engine.search("Yerevan", 5);

    expect(results[0]?.documentId).toBe("2");
  });

  it("returns valid ranked results in every configuration", async () => {
    for (const engine of createFlexSearchBaselines()) {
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
