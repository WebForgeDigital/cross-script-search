import { readFileSync } from "node:fs";

import type { BenchmarkDataset } from "../datasets/types";
import { validateDataset } from "../datasets/validate";
import { evaluateEngine } from "../benchmarks/evaluate";
import { createExperimentalEngine } from "./engine";

const dataset = JSON.parse(
  readFileSync("research/datasets/frozen/challenge-v0.2.0.json", "utf8"),
) as BenchmarkDataset;

validateDataset(dataset);

const engines = [
  ...[0.7, 0.74, 0.76, 0.78, 0.8, 0.84, 0.88].map((threshold) =>
    createExperimentalEngine({
      name: `webforge-${threshold}`,
      threshold,
    }),
  ),
  createExperimentalEngine({
    name: "webforge-no-phonetic",
    phonetic: false,
  }),
  createExperimentalEngine({
    name: "webforge-no-token-matching",
    tokenMatching: false,
  }),
  createExperimentalEngine({
    name: "webforge-no-numeric-guard",
    numericGuard: false,
  }),
  createExperimentalEngine({
    name: "webforge-no-exact-priority",
    exactPriority: false,
  }),
];

const rows = [];

for (const engine of engines) {
  const m = await evaluateEngine(engine, dataset, "development");

  rows.push({
    engine: engine.name,
    recallAt1: m.recallAt1,
    recallAt5: m.recallAt5,
    fpr: m.falsePositiveRate,
    mrr: m.meanReciprocalRank,
    p95: m.p95LatencyMs,
  });
}

const percent = (value: number) => `${(value * 100).toFixed(2)}%`;

console.log("WEBFORGE EXPERIMENTAL BENCHMARK");
console.log("Split: development");
console.log("Configurations:", engines.length);

console.table(
  rows.map((row) => ({
    engine: row.engine,
    recallAt1: percent(row.recallAt1),
    recallAt5: percent(row.recallAt5),
    fpr: percent(row.fpr),
    mrr: row.mrr.toFixed(4),
    p95Ms: row.p95.toFixed(4),
    gate: row.recallAt1 >= 0.95 && row.recallAt5 >= 0.97 && row.fpr <= 0.1 ? "PASS" : "FAIL",
  })),
);
