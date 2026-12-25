import { describe, expect, it } from "vitest";

import { createFuseBaselines, createFuseEngine } from "../../research/benchmarks/baselines/fuse";

import { foldDiacritics } from "../../research/benchmarks/baselines/exact";

describe("Fuse.js benchmark adapters", () => {
  it("creates three independent configurations", () => {
    const engines = createFuseBaselines();

    expect(engines).toHaveLength(3);

    expect(new Set(engines.map((engine) => engine.name)).size).toBe(3);
  });

  it("returns no results before building an index", async () => {
    const engine = createFuseEngine({
      name: "test",
    });

    expect(await engine.search("Moscow", 5)).toEqual([]);
  });

  it("finds exact Latin names", async () => {
    const engine = createFuseEngine({
      name: "test",
    });

    await engine.build([
      { id: "1", text: "Yerevan" },
      { id: "2", text: "Moscow" },
    ]);

    const results = await engine.search("Yerevan", 5);

    expect(results[0]?.documentId).toBe("1");
  });

  it("finds typographical errors", async () => {
    const engine = createFuseEngine({
      name: "test",
      threshold: 0.3,
    });

    await engine.build([
      { id: "1", text: "Yerevan" },
      { id: "2", text: "Moscow" },
    ]);

    const results = await engine.search("Yervan", 5);

    expect(results[0]?.documentId).toBe("1");
  });

  it("finds Armenian original-script names", async () => {
    const engine = createFuseEngine({
      name: "test",
    });

    await engine.build([
      { id: "1", text: "Երևան" },
      { id: "2", text: "Գյումրի" },
    ]);

    const results = await engine.search("Երևան", 5);

    expect(results[0]?.documentId).toBe("1");
  });

  it("finds Cyrillic original-script names", async () => {
    const engine = createFuseEngine({
      name: "test",
    });

    await engine.build([
      { id: "1", text: "Москва" },
      { id: "2", text: "Казань" },
    ]);

    const results = await engine.search("Москва", 5);

    expect(results[0]?.documentId).toBe("1");
  });

  it("does not provide automatic transliteration", async () => {
    const engine = createFuseEngine({
      name: "test",
      threshold: 0.3,
    });

    await engine.build([{ id: "1", text: "Երևան" }]);

    expect(await engine.search("Yerevan", 5)).toEqual([]);
  });

  it("supports normalized diacritic matching", async () => {
    const engine = createFuseEngine({
      name: "test",
      threshold: 0.3,
      normalize: foldDiacritics,
    });

    await engine.build([{ id: "1", text: "Córdoba" }]);

    const results = await engine.search("Cordoba", 5);

    expect(results[0]?.documentId).toBe("1");
    expect(results[0]?.score).toBeGreaterThan(0.99);
  });

  it("returns finite similarity scores", async () => {
    const engine = createFuseEngine({
      name: "test",
    });

    await engine.build([{ id: "1", text: "Yerevan" }]);

    const results = await engine.search("Yervan", 5);

    expect(results.length).toBeGreaterThan(0);

    for (const result of results) {
      expect(Number.isFinite(result.score)).toBe(true);
      expect(result.score).toBeGreaterThanOrEqual(0);
      expect(result.score).toBeLessThanOrEqual(1);
    }
  });

  it("respects result limits", async () => {
    const engine = createFuseEngine({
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
    const engine = createFuseEngine({
      name: "test",
    });

    await engine.build([{ id: "1", text: "Yerevan" }]);

    expect(await engine.search("", 5)).toEqual([]);
    expect(await engine.search(" ", 5)).toEqual([]);
  });

  it("clears the index when rebuilding", async () => {
    const engine = createFuseEngine({
      name: "test",
      threshold: 0.3,
    });

    await engine.build([{ id: "1", text: "Moscow" }]);

    await engine.build([{ id: "2", text: "Yerevan" }]);

    expect(await engine.search("Moscow", 5)).toEqual([]);

    const results = await engine.search("Yerevan", 5);

    expect(results[0]?.documentId).toBe("2");
  });
});
