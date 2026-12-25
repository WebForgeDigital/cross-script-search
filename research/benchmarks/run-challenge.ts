import { generateChallengeCorpus } from "../datasets/challenge/corpus";
import { challengeSources } from "../datasets/challenge/corpus/sources";
import { buildChallengeDataset } from "../datasets/challenge/build";

import { evaluateEngine } from "./evaluate";

import { createExactBaselines } from "./baselines/exact";
import { createFuseBaselines } from "./baselines/fuse";
import { createMiniSearchBaselines } from "./baselines/minisearch";
import { createFlexSearchBaselines } from "./baselines/flexsearch";
import { createUFuzzyBaselines } from "./baselines/ufuzzy";
import { createOramaBaselines } from "./baselines/orama";
import { createTransliterationBaselines } from "./baselines/transliteration";
import { createEnsembleBaselines } from "./baselines/ensemble";
import { createEditDistanceBaselines } from "./baselines/edit-distance";

const dataset = buildChallengeDataset(generateChallengeCorpus(), challengeSources);

console.log("EXTENDED CHALLENGE");
console.log("Documents:", dataset.documents.length);
console.log("Queries:", dataset.queries.length);
console.log(
  "Development documents:",
  dataset.documents.filter((d) => d.split === "development").length,
);
console.log(
  "Development queries:",
  dataset.queries.filter((q) => q.split === "development").length,
);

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
];

const rows = [];

for (const engine of engines) {
  const metrics = await evaluateEngine(engine, dataset, "development");

  rows.push({
    engine: engine.name,
    recallAt1: metrics.recallAt1,
    recallAt5: metrics.recallAt5,
    precisionAt5: metrics.precisionAt5,
    mrr: metrics.meanReciprocalRank,
    falsePositiveRate: metrics.falsePositiveRate,
    avgLatencyMs: metrics.averageLatencyMs,
    p95LatencyMs: metrics.p95LatencyMs,
    buildMs: metrics.indexBuildTimeMs,
  });
}

rows.sort(
  (a, b) => b.recallAt5 - a.recallAt5 || a.falsePositiveRate - b.falsePositiveRate || b.mrr - a.mrr,
);

const percent = (value: number) => `${(value * 100).toFixed(2)}%`;

console.log("===== BASELINE LEADERBOARD =====");
console.log("Dataset:", dataset.version);
console.log("Split: development");
console.log("Engines:", engines.length);
console.log("Documents:", dataset.documents.filter((d) => d.split === "development").length);
console.log("Queries:", dataset.queries.filter((q) => q.split === "development").length);

console.table(
  rows.map((row, index) => ({
    rank: index + 1,
    engine: row.engine,
    recallAt1: percent(row.recallAt1),
    recallAt5: percent(row.recallAt5),
    precisionAt5: percent(row.precisionAt5),
    mrr: row.mrr.toFixed(4),
    falsePositiveRate: percent(row.falsePositiveRate),
    avgLatencyMs: row.avgLatencyMs.toFixed(4),
    p95LatencyMs: row.p95LatencyMs.toFixed(4),
    buildMs: row.buildMs.toFixed(4),
  })),
);
