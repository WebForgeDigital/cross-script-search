import { describe, expect, it } from "vitest";

import type { BenchmarkEngine, SearchResult } from "../../research/benchmarks/types";

import {
  createEnsembleBaselines,
  createEnsembleEngine,
} from "../../research/benchmarks/baselines/ensemble";

function mockEngine(name: string, results: readonly SearchResult[]): BenchmarkEngine {
  return {
    name,
    build() {},
    search() {
      return results;
    },
  };
}

describe("Ensemble rank fusion", () => {
  it("rejects an empty ensemble", () => {
    expect(() => createEnsembleEngine("empty", [])).toThrow();
  });

  it("returns no results before build", async () => {
    const engine = createEnsembleEngine("test", [mockEngine("a", [{ documentId: "1", score: 1 }])]);

    expect(await engine.search("query", 5)).toEqual([]);
  });

  it("combines repeated document IDs", async () => {
    const engine = createEnsembleEngine("test", [
      mockEngine("a", [
        { documentId: "1", score: 1 },
        { documentId: "2", score: 0.5 },
      ]),
      mockEngine("b", [{ documentId: "2", score: 100 }]),
    ]);

    await engine.build([]);

    const results = await engine.search("query", 5);

    expect(results.map((item) => item.documentId)).toEqual(["2", "1"]);
  });

  it("does not compare incompatible raw scores", async () => {
    const engine = createEnsembleEngine("test", [
      mockEngine("a", [{ documentId: "1", score: 0.001 }]),
      mockEngine("b", [{ documentId: "2", score: 999 }]),
    ]);

    await engine.build([]);

    const results = await engine.search("query", 5);

    expect(results[0]?.score).toBe(results[1]?.score);
  });

  it("ignores duplicate votes within one engine", async () => {
    const engine = createEnsembleEngine("test", [
      mockEngine("a", [
        { documentId: "1", score: 1 },
        { documentId: "1", score: 0.9 },
      ]),
    ]);

    await engine.build([]);

    expect(await engine.search("query", 5)).toEqual([{ documentId: "1", score: 1 / 61 }]);
  });
});

describe("Advanced competitive baselines", () => {
  it("creates ten unique configurations", () => {
    const engines = createEnsembleBaselines();

    expect(engines).toHaveLength(10);

    expect(new Set(engines.map((item) => item.name)).size).toBe(10);
  });

  it("supports cross-script and original queries", async () => {
    for (const engine of createEnsembleBaselines()) {
      await engine.build([
        { id: "1", text: "Москва" },
        { id: "2", text: "Երևան" },
        { id: "3", text: "Córdoba" },
      ]);

      for (const [query, expected] of [
        ["Moskva", "1"],
        ["Москва", "1"],
        ["Երևան", "2"],
        ["Cordoba", "3"],
      ]) {
        const results = await engine.search(query!, 5);

        expect(
          results.some((item) => item.documentId === expected),
          engine.name,
        ).toBe(true);
      }
    }
  });

  it("rejects empty queries and zero limits", async () => {
    for (const engine of createEnsembleBaselines()) {
      await engine.build([{ id: "1", text: "Москва" }]);

      expect(await engine.search("", 5)).toEqual([]);
      expect(await engine.search("   ", 5)).toEqual([]);
      expect(await engine.search("Moskva", 0)).toEqual([]);
    }
  });

  it("returns unique results with finite scores", async () => {
    for (const engine of createEnsembleBaselines()) {
      await engine.build([
        { id: "1", text: "Москва" },
        { id: "2", text: "Moskva" },
        { id: "3", text: "Երևան" },
      ]);

      const results = await engine.search("Moskva", 2);

      expect(results.length).toBeLessThanOrEqual(2);

      expect(new Set(results.map((item) => item.documentId)).size).toBe(results.length);

      for (const result of results) {
        expect(["1", "2", "3"]).toContain(result.documentId);

        expect(Number.isFinite(result.score)).toBe(true);
      }
    }
  });

  it("replaces previous indexes on rebuild", async () => {
    for (const engine of createEnsembleBaselines()) {
      await engine.build([{ id: "old", text: "Москва" }]);

      await engine.build([{ id: "new", text: "Córdoba" }]);

      const results = await engine.search("Cordoba", 5);

      expect(results.some((item) => item.documentId === "new")).toBe(true);

      expect(results.some((item) => item.documentId === "old")).toBe(false);
    }
  });
});
