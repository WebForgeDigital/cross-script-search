import { readFileSync } from "node:fs";

import type { BenchmarkDataset } from "../datasets/types";
import { validateDataset } from "../datasets/validate";
import { evaluateEngine } from "../benchmarks/evaluate";
import { createExperimentalEngine } from "./engine-v1";
import { createExperimentalV2 } from "./engine-v2";

const dataset = JSON.parse(
  readFileSync("research/datasets/frozen/challenge-v0.2.0.json", "utf8"),
) as BenchmarkDataset;

validateDataset(dataset);

const engines = [
  createExperimentalEngine({
    name: "v1-reference",
    threshold: 0.74,
  }),
  ...[0.7, 0.74, 0.78, 0.82].flatMap((threshold) =>
    [0.55, 0.65, 0.75, 0.85].map((tokenFloor) =>
      createExperimentalV2({
        name: `v2-t${threshold}-f${tokenFloor}`,
        threshold,
        tokenFloor,
      }),
    ),
  ),
  createExperimentalV2({
    name: "v2-no-prefix",
    prefixMatching: false,
  }),
  createExperimentalV2({
    name: "v2-no-extended-phonetics",
    extendedPhonetics: false,
  }),
  createExperimentalV2({
    name: "v2-no-short-tolerance",
    shortTolerance: false,
  }),
  createExperimentalV2({
    name: "v2-no-numeric-guard",
    numericGuard: false,
  }),
];

const rows = [];

for (const engine of engines) {
  const m = await evaluateEngine(engine, dataset, "development");

  const passed = m.recallAt1 >= 0.95 && m.recallAt5 >= 0.97 && m.falsePositiveRate <= 0.1;

  rows.push({
    engine: engine.name,
    recallAt1: m.recallAt1,
    recallAt5: m.recallAt5,
    fpr: m.falsePositiveRate,
    mrr: m.meanReciprocalRank,
    p95: m.p95LatencyMs,
    passed,
  });
}

rows.sort(
  (a, b) =>
    Number(b.passed) - Number(a.passed) ||
    Math.max(0, 0.95 - a.recallAt1) +
      Math.max(0, 0.97 - a.recallAt5) +
      Math.max(0, a.fpr - 0.1) -
      (Math.max(0, 0.95 - b.recallAt1) +
        Math.max(0, 0.97 - b.recallAt5) +
        Math.max(0, b.fpr - 0.1)) ||
    b.mrr - a.mrr,
);

const pct = (n: number) => `${(n * 100).toFixed(2)}%`;

console.log("===== WEBFORGE V2 =====");
console.log("Split: development");
console.log("Configurations:", engines.length);

console.table(
  rows.map((r) => ({
    engine: r.engine,
    recallAt1: pct(r.recallAt1),
    recallAt5: pct(r.recallAt5),
    fpr: pct(r.fpr),
    mrr: r.mrr.toFixed(4),
    p95Ms: r.p95.toFixed(4),
    gate: r.passed ? "PASS" : "FAIL",
  })),
);

console.log("Configurations passing gate:", rows.filter((r) => r.passed).length);
