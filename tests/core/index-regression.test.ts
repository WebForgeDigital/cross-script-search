import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { createSearch } from "../../src";

import type { SearchConfig } from "../../src";
import type { BenchmarkDataset } from "../../research/datasets/types";

const configs: SearchConfig[] = [
  {},
  { threshold: 0 },
  { threshold: 0.65 },
  { threshold: 0.95 },
  { threshold: 1 },
  { prefixMatching: false },
  { numericGuard: false },
  { shortTolerance: false },
  { extendedPhonetics: false },
  { tokenFloor: 0 },
  { tokenFloor: 1 },
  { profiles: [] },
];

describe("Optimized versus exhaustive retrieval", () => {
  for (const path of [
    "research/datasets/frozen/dataset-v0.1.0.json",
    "research/datasets/frozen/challenge-v0.2.0.json",
  ]) {
    const dataset = JSON.parse(readFileSync(path, "utf8")) as BenchmarkDataset;

    for (const split of ["development", "held-out"] as const) {
      it(`${path}: ${split}`, () => {
        const documents = dataset.documents
          .filter((document) => document.split === split)
          .map(({ id, text }) => ({ id, text }));

        const queries = dataset.queries.filter((query) => query.split === split);

        for (const config of configs) {
          const exhaustive = createSearch({
            ...config,
            indexStrategy: "exhaustive",
          });

          const optimized = createSearch({
            ...config,
            indexStrategy: "optimized",
          });

          exhaustive.addAll(documents);
          optimized.addAll(documents);

          for (const query of queries) {
            const options = { limit: documents.length };

            expect(
              optimized.search(query.text, options),
              JSON.stringify({
                query: query.text,
                config,
              }),
            ).toEqual(exhaustive.search(query.text, options));
          }
        }
      }, 30000);
    }
  }

  it("preserves results after mutations", () => {
    const exhaustive = createSearch({
      indexStrategy: "exhaustive",
    });

    const optimized = createSearch({
      indexStrategy: "optimized",
    });

    const queries = [
      "Alpha",
      "Beta",
      "Yerevan",
      "Orion",
      "Orion 100",
      "Orion 200",
      "Cordoba",
      "Lma",
    ];

    function compare() {
      expect(optimized.size).toBe(exhaustive.size);

      for (const query of queries) {
        expect(optimized.search(query, { limit: 100 })).toEqual(
          exhaustive.search(query, { limit: 100 }),
        );
      }
    }

    for (const engine of [exhaustive, optimized]) {
      engine.addAll([
        { id: "a", text: "Alpha" },
        { id: "b", text: "Երևան" },
        { id: "c", text: "Orion 100" },
        { id: "d", text: "Córdoba" },
        { id: "e", text: "Lima" },
      ]);
    }

    compare();

    for (const engine of [exhaustive, optimized]) {
      engine.update({ id: "a", text: "Beta" });
      engine.update({ id: "c", text: "Orion 200" });
      engine.remove("b");
    }

    compare();

    for (const engine of [exhaustive, optimized]) {
      engine.clear();
    }

    compare();
  });
});
