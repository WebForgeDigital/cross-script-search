import { describe, expect, it } from "vitest";

import { createSearch } from "../../src";
import type { SearchResult } from "../../src";

import { compareResults, createTopK } from "../../src/ranking/top-k";

describe("Bounded Top-K ranking", () => {
  const results: SearchResult[] = Array.from({ length: 1000 }, (_, i) => ({
    document: {
      id: `doc-${(i * 7919) % 1000}`,
      text: "Alpha",
    },
    score: ((i * 17) % 23) / 23,
    match: "fuzzy",
  }));

  for (const limit of [0, 1, 2, 5, 10, 50, 100, 1000, 2000]) {
    it(`matches full sorting for limit ${limit}`, () => {
      const ranking = createTopK(limit);

      for (const result of results) {
        ranking.add(result);

        expect(ranking.size).toBeLessThanOrEqual(limit);
      }

      expect(ranking.results()).toEqual([...results].sort(compareResults).slice(0, limit));
    });
  }

  it("preserves deterministic ID ordering", () => {
    const ranking = createTopK(3);

    for (const id of ["z", "b", "a", "c", "x"]) {
      ranking.add({
        document: { id, text: "Alpha" },
        score: 1.3,
        match: "original",
      });
    }

    expect(ranking.results().map((r) => r.document.id)).toEqual(["a", "b", "c"]);
  });

  for (const indexStrategy of ["exhaustive", "optimized"] as const) {
    it(`preserves search limits in ${indexStrategy}`, () => {
      const engine = createSearch({
        indexStrategy,
        threshold: 0,
      });

      engine.addAll(
        Array.from({ length: 500 }, (_, i) => ({
          id: `doc-${i}`,
          text: i % 2 === 0 ? "Alpha" : "Alpha Beta",
        })),
      );

      const full = engine.search("Alpha", {
        limit: 500,
      });

      for (const limit of [0, 1, 5, 10, 50, 100, 1000]) {
        expect(engine.search("Alpha", { limit })).toEqual(full.slice(0, limit));
      }
    });
  }
});
