import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

import { createSearch } from "../../src";
import { evaluateIndependent } from "./evaluate";

import type { BenchmarkDataset } from "../../research/datasets/types";
import type { BenchmarkEngine } from "../../research/benchmarks/types";

async function main() {
  const path = "validation/datasets/independent-pilot-v1.0.0.json";

  const raw = readFileSync(path);

  const manifest = JSON.parse(readFileSync("validation/datasets/manifest.json", "utf8"));

  const hash = createHash("sha256").update(raw).digest("hex");

  if (hash !== manifest.sha256) {
    throw new Error("Dataset integrity failure");
  }

  const dataset = JSON.parse(raw.toString("utf8")) as BenchmarkDataset;

  const reports = [];

  for (const indexStrategy of ["exhaustive", "optimized"] as const) {
    const search = createSearch({ indexStrategy });

    const engine: BenchmarkEngine = {
      name: `webforge-${indexStrategy}`,

      build(documents) {
        search.clear();
        search.addAll(documents);
      },

      search(query, limit) {
        return search.search(query, { limit }).map((result) => ({
          documentId: result.document.id,
          score: result.score,
        }));
      },
    };

    const report = await evaluateIndependent(engine, dataset);

    reports.push(report);

    console.log(
      JSON.stringify(
        {
          engine: report.engine,
          documents: report.documents,
          metrics: report.metrics,
          performance: report.performance,
          categories: Object.fromEntries(
            Object.entries(report.categories).map(([category, metrics]) => [
              category,
              {
                queries: metrics.queries,
                recallAt1: metrics.recallAt1,
                recallAt5: metrics.recallAt5,
                falsePositiveRate: metrics.falsePositiveRate,
              },
            ]),
          ),
        },
        null,
        2,
      ),
    );
  }

  const parity =
    JSON.stringify(reports[0]?.observations) === JSON.stringify(reports[1]?.observations);

  if (!parity) {
    throw new Error("Index result parity failure");
  }

  writeFileSync(
    "validation/reports/independent-pilot.json",
    JSON.stringify(
      {
        datasetHash: hash,
        resultParity: parity,
        reports,
      },
      null,
      2,
    ) + "\n",
  );

  console.log("INDEPENDENT PILOT COMPLETE");
  console.log("RESULT PARITY:", parity);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
