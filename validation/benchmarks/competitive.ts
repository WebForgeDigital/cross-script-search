import { readFileSync } from "node:fs";

import type { BenchmarkDataset } from "../../research/datasets/types";
import { validateDataset } from "../../research/datasets/validate";
import { evaluateEngine } from "../../research/benchmarks/evaluate";

import { createExactBaselines } from "../../research/benchmarks/baselines/exact";
import { createFuseBaselines } from "../../research/benchmarks/baselines/fuse";
import { createMiniSearchBaselines } from "../../research/benchmarks/baselines/minisearch";
import { createFlexSearchBaselines } from "../../research/benchmarks/baselines/flexsearch";
import { createUFuzzyBaselines } from "../../research/benchmarks/baselines/ufuzzy";
import { createOramaBaselines } from "../../research/benchmarks/baselines/orama";
import { createTransliterationBaselines } from "../../research/benchmarks/baselines/transliteration";
import { createEnsembleBaselines } from "../../research/benchmarks/baselines/ensemble";
import { createEditDistanceBaselines } from "../../research/benchmarks/baselines/edit-distance";

import { createSelectedEngine } from "../../research/experimental/selected";
import { createExperimentalEngine } from "../../research/experimental/engine-v1";

const dataset = JSON.parse(
  readFileSync("validation/datasets/independent-pilot-v1.0.0.json", "utf8"),
) as BenchmarkDataset;

validateDataset(dataset);

const engines = [
  ...createExactBaselines(),
  ...createFuseBaselines(),
  ...createMiniSearchBaselines(),
  ...createFlexSearchBaselines(),
  ...createUFuzzyBaselines(),
  ...createOramaBaselines(),
  ...createTransliterationBaselines(),
  ...createEnsembleBaselines(),
  ...createEditDistanceBaselines(),
  createExperimentalEngine({
    name: "webforge-v1-reference",
    threshold: 0.74,
  }),
  createSelectedEngine(),
];

const rows = [];

for (const engine of engines) {
  const m = await evaluateEngine(engine, dataset, "held-out");

  rows.push({
    engine: engine.name,
    recallAt1: m.recallAt1,
    recallAt5: m.recallAt5,
    precisionAt5: m.precisionAt5,
    fpr: m.falsePositiveRate,
    mrr: m.meanReciprocalRank,
    p95: m.p95LatencyMs,
    buildMs: m.indexBuildTimeMs,
    passed: m.recallAt1 >= 0.95 && m.recallAt5 >= 0.97 && m.falsePositiveRate <= 0.1,
  });
}

rows.sort(
  (a, b) =>
    Number(b.passed) - Number(a.passed) ||
    b.recallAt5 - a.recallAt5 ||
    a.fpr - b.fpr ||
    b.mrr - a.mrr,
);

const pct = (n: number) => `${(n * 100).toFixed(2)}%`;

const queries = dataset.queries.filter((q) => q.split === "held-out");

const documents = dataset.documents.filter((d) => d.split === "held-out");

console.log("===== INDEPENDENT PILOT COMPETITIVE BENCHMARK =====");
console.log("Dataset:", dataset.version);
console.log("Documents:", documents.length);
console.log("Queries:", queries.length);
console.log("Positive:", queries.filter((q) => q.relevantDocumentIds.length > 0).length);
console.log("Negative:", queries.filter((q) => q.relevantDocumentIds.length === 0).length);
console.log("Configurations:", engines.length);
console.log("Search operations:", engines.length * queries.length);

console.table(
  rows.map((r, i) => ({
    rank: i + 1,
    engine: r.engine,
    recallAt1: pct(r.recallAt1),
    recallAt5: pct(r.recallAt5),
    precisionAt5: pct(r.precisionAt5),
    fpr: pct(r.fpr),
    mrr: r.mrr.toFixed(4),
    p95Ms: r.p95.toFixed(4),
    buildMs: r.buildMs.toFixed(4),
    gate: r.passed ? "PASS" : "FAIL",
  })),
);

const selected = rows.find((r) => r.engine === "webforge-v2-selected");

if (!selected) {
  throw new Error("Selected configuration missing");
}

console.log("===== WEBFORGE FINAL RESULT =====");
console.log(JSON.stringify(selected, null, 2));

console.log(
  "Competitors passing quality gate:",
  rows.filter((r) => r.passed && !r.engine.startsWith("webforge-")).length,
);

console.log("Quality gate:", selected.passed ? "PASS" : "FAIL");

console.log("Final GO / NO-GO requires comparative review.");
