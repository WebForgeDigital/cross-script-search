import { generateDataset } from "../datasets/generate";
import { evaluateEngine } from "./evaluate";
import { createExactBaselines } from "./baselines/exact";

const dataset = generateDataset();

const rows = [];

for (const engine of createExactBaselines()) {
  const metrics = await evaluateEngine(engine, dataset, "development");

  rows.push({
    engine: engine.name,
    recallAt1: `${(metrics.recallAt1 * 100).toFixed(2)}%`,
    recallAt5: `${(metrics.recallAt5 * 100).toFixed(2)}%`,
    precisionAt5: `${(metrics.precisionAt5 * 100).toFixed(2)}%`,
    mrr: metrics.meanReciprocalRank.toFixed(4),
    falsePositiveRate: `${(metrics.falsePositiveRate * 100).toFixed(2)}%`,
    avgLatencyMs: metrics.averageLatencyMs.toFixed(4),
    p95LatencyMs: metrics.p95LatencyMs.toFixed(4),
    buildMs: metrics.indexBuildTimeMs.toFixed(4),
  });
}

console.log("===== EXACT BASELINES =====");
console.log("Dataset:", dataset.version);
console.log("Split: development");
console.log("Documents: 56");
console.log("Queries: 280");

console.table(rows);
