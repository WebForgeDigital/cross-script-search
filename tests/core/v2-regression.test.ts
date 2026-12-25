import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { createSearch } from "../../src";

import { createSelectedEngine } from "../../research/experimental/selected";

import type { BenchmarkDataset } from "../../research/datasets/types";

describe("Production V2 regression", () => {
  for (const path of [
    "research/datasets/frozen/dataset-v0.1.0.json",
    "research/datasets/frozen/challenge-v0.2.0.json",
  ]) {
    const dataset = JSON.parse(readFileSync(path, "utf8")) as BenchmarkDataset;

    for (const split of ["development", "held-out"] as const) {
      it(`${path}: ${split}`, async () => {
        const documents = dataset.documents
          .filter((document) => document.split === split)
          .map((document, index) => ({
            id: `item-${String(index + 1).padStart(6, "0")}`,
            text: document.text,
          }));

        const queries = dataset.queries.filter((query) => query.split === split);

        const reference = createSelectedEngine();
        const production = createSearch();

        await reference.build(documents);
        production.addAll(documents);

        expect(production.size).toBe(documents.length);

        expect(queries.length).toBeGreaterThan(0);

        for (const query of queries) {
          const expected = await reference.search(query.text, documents.length);

          const actual = production.search(query.text, { limit: documents.length });

          expect(
            actual.map((result) => result.document.id),
            query.text,
          ).toEqual(expected.map((result) => result.documentId));

          for (let i = 0; i < actual.length; i++) {
            expect(actual[i]!.score, query.text).toBeCloseTo(expected[i]!.score, 12);
          }
        }

        console.log(`PASS: ${split}: ${documents.length} documents, ${queries.length} queries`);
      });
    }
  }
});
