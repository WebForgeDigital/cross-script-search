import { readFileSync } from "node:fs";

import { createSearch } from "../src";

import { createSelectedEngine } from "../research/experimental/selected";

import { evaluateEngine } from "../research/benchmarks/evaluate";

import type { BenchmarkEngine } from "../research/benchmarks/types";

import type { BenchmarkDataset } from "../research/datasets/types";

function createProductionEngine(): BenchmarkEngine {
  const engine = createSearch();

  return {
    name: "webforge-production",

    build(documents) {
      engine.clear();
      engine.addAll(documents);
    },

    search(query, limit) {
      return engine.search(query, { limit }).map((result) => ({
        documentId: result.document.id,
        score: result.score,
      }));
    },
  };
}

async function main() {
  for (const path of [
    "research/datasets/frozen/dataset-v0.1.0.json",
    "research/datasets/frozen/challenge-v0.2.0.json",
  ]) {
    const dataset = JSON.parse(readFileSync(path, "utf8")) as BenchmarkDataset;

    for (const split of ["development", "held-out"] as const) {
      console.log(`\n===== ${path}: ${split} =====`);

      for (const engine of [createSelectedEngine(), createProductionEngine()]) {
        const metrics = await evaluateEngine(engine, dataset, split);

        console.log(engine.name, JSON.stringify(metrics, null, 2));
      }
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
