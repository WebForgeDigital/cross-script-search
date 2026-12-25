import { describe, expect, it } from "vitest";

import {
  evaluateEngine,
  mean,
  percentile,
  validateResults,
} from "../../research/benchmarks/evaluate";

import type { BenchmarkEngine, SearchResult } from "../../research/benchmarks/types";

import type { BenchmarkDataset } from "../../research/datasets/types";

const dataset: BenchmarkDataset = {
  version: "0.1.0",
  sources: [
    {
      id: "synthetic",
      description: "Manually authored evaluation fixture",
      license: "CC0-1.0",
    },
  ],
  documents: [
    {
      id: "doc-1",
      entityGroup: "yerevan",
      text: "Երևան",
      language: "hy",
      script: "Armenian",
      category: "city",
      split: "development",
      sourceId: "synthetic",
    },
    {
      id: "doc-2",
      entityGroup: "gyumri",
      text: "Գյումրի",
      language: "hy",
      script: "Armenian",
      category: "city",
      split: "development",
      sourceId: "synthetic",
    },
  ],
  queries: [
    {
      id: "q-1",
      text: "Yerevan",
      language: "en",
      category: "cross-script",
      split: "development",
      relevantDocumentIds: ["doc-1"],
      sourceId: "synthetic",
    },
    {
      id: "q-2",
      text: "Unknown",
      language: "en",
      category: "no-match",
      split: "development",
      relevantDocumentIds: [],
      sourceId: "synthetic",
    },
  ],
};

function mockEngine(
  positive: readonly SearchResult[],
  negative: readonly SearchResult[] = [],
): BenchmarkEngine {
  return {
    name: "mock",
    build() {},
    search(query) {
      const results = query === "Yerevan" ? positive : negative;

      return results.map((result) => ({
        ...result,
        documentId: result.documentId.replace(/^doc-/, "item-"),
      }));
    },
  };
}

describe("benchmark statistics", () => {
  it("calculates arithmetic mean", () => {
    expect(mean([1, 2, 3])).toBe(2);
  });

  it("handles empty mean", () => {
    expect(mean([])).toBe(0);
  });

  it("calculates nearest-rank percentile", () => {
    expect(percentile([5, 1, 3, 2, 4], 0.95)).toBe(5);
  });

  it("rejects invalid percentile", () => {
    expect(() => percentile([1], 1.5)).toThrow();
  });
});

describe("benchmark evaluation", () => {
  it("measures correct first result", async () => {
    const metrics = await evaluateEngine(
      mockEngine([{ documentId: "doc-1", score: 1 }]),
      dataset,
      "development",
    );

    expect(metrics.recallAt1).toBe(1);
    expect(metrics.recallAt5).toBe(1);
    expect(metrics.precisionAt5).toBe(0.2);
    expect(metrics.meanReciprocalRank).toBe(1);
    expect(metrics.falsePositiveRate).toBe(0);
  });

  it("measures a correct second result", async () => {
    const metrics = await evaluateEngine(
      mockEngine([
        { documentId: "doc-2", score: 1 },
        { documentId: "doc-1", score: 0.9 },
      ]),
      dataset,
      "development",
    );

    expect(metrics.recallAt1).toBe(0);
    expect(metrics.recallAt5).toBe(1);
    expect(metrics.meanReciprocalRank).toBe(0.5);
  });

  it("measures missed results", async () => {
    const metrics = await evaluateEngine(mockEngine([]), dataset, "development");

    expect(metrics.recallAt1).toBe(0);
    expect(metrics.recallAt5).toBe(0);
    expect(metrics.meanReciprocalRank).toBe(0);
  });

  it("measures false positives", async () => {
    const metrics = await evaluateEngine(
      mockEngine([{ documentId: "doc-1", score: 1 }], [{ documentId: "doc-2", score: 0.2 }]),
      dataset,
      "development",
    );

    expect(metrics.falsePositiveRate).toBe(1);
  });

  it("records non-negative timing metrics", async () => {
    const metrics = await evaluateEngine(mockEngine([]), dataset, "development");

    expect(metrics.averageLatencyMs).toBeGreaterThanOrEqual(0);
    expect(metrics.p95LatencyMs).toBeGreaterThanOrEqual(0);
    expect(metrics.indexBuildTimeMs).toBeGreaterThanOrEqual(0);
  });

  it("rejects empty evaluation splits", async () => {
    await expect(evaluateEngine(mockEngine([]), dataset, "held-out")).rejects.toThrow(
      "Empty evaluation split",
    );
  });

  it("rejects evaluation without negative queries", async () => {
    await expect(
      evaluateEngine(
        mockEngine([]),
        {
          ...dataset,
          queries: [dataset.queries[0]!],
        },
        "development",
      ),
    ).rejects.toThrow("positive and negative queries");
  });

  it("rejects unknown result documents", () => {
    expect(() =>
      validateResults([{ documentId: "missing", score: 1 }], new Set(["doc-1"]), 5),
    ).toThrow("Unknown result document");
  });

  it("rejects duplicate results", () => {
    expect(() =>
      validateResults(
        [
          { documentId: "doc-1", score: 1 },
          { documentId: "doc-1", score: 0.5 },
        ],
        new Set(["doc-1"]),
        5,
      ),
    ).toThrow("Duplicate result");
  });

  it("rejects non-finite scores", () => {
    expect(() =>
      validateResults([{ documentId: "doc-1", score: NaN }], new Set(["doc-1"]), 5),
    ).toThrow("Invalid result score");
  });

  it("rejects results exceeding the limit", () => {
    expect(() =>
      validateResults([{ documentId: "doc-1", score: 1 }], new Set(["doc-1"]), 0),
    ).toThrow("Search result limit exceeded");
  });
});

describe("benchmark input isolation", () => {
  it("exposes only opaque IDs and document text", async () => {
    const engine: BenchmarkEngine = {
      name: "isolation-test",

      build(documents) {
        expect(documents).toEqual([
          { id: "item-1", text: "Երևան" },
          { id: "item-2", text: "Գյումրի" },
        ]);

        for (const document of documents) {
          expect(Object.keys(document).sort()).toEqual(["id", "text"]);
        }
      },

      search() {
        return [];
      },
    };

    await evaluateEngine(engine, dataset, "development");
  });

  it("passes only raw query text and result limit", async () => {
    const received: string[] = [];

    const engine: BenchmarkEngine = {
      name: "query-isolation-test",

      build() {},

      search(query, limit) {
        expect(typeof query).toBe("string");
        expect(limit).toBe(5);

        received.push(query);

        return [];
      },
    };

    await evaluateEngine(engine, dataset, "development");

    expect(received).toEqual(["Yerevan", "Unknown"]);
  });

  it("maps opaque IDs back to relevance labels", async () => {
    const engine: BenchmarkEngine = {
      name: "mapping-test",

      build() {},

      search(query) {
        return query === "Yerevan" ? [{ documentId: "item-1", score: 1 }] : [];
      },
    };

    const metrics = await evaluateEngine(engine, dataset, "development");

    expect(metrics.recallAt1).toBe(1);
    expect(metrics.recallAt5).toBe(1);
    expect(metrics.meanReciprocalRank).toBe(1);
    expect(metrics.falsePositiveRate).toBe(0);
  });

  it("rejects original semantic document IDs", async () => {
    const engine: BenchmarkEngine = {
      name: "semantic-id-test",

      build() {},

      search() {
        return [{ documentId: "doc-1", score: 1 }];
      },
    };

    await expect(evaluateEngine(engine, dataset, "development")).rejects.toThrow(
      "Unknown result document",
    );
  });
});
