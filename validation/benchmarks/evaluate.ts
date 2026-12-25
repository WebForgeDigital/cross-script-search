import { performance } from "node:perf_hooks";

import type { BenchmarkDataset, DatasetSplit } from "../../research/datasets/types";

import type { BenchmarkEngine } from "../../research/benchmarks/types";

import { percentile, validateResults } from "../../research/benchmarks/evaluate";

import { validateDataset } from "../../research/datasets/validate";

import { summarize } from "./metrics";

import type { QueryObservation } from "./metrics";

export async function evaluateIndependent(
  engine: BenchmarkEngine,
  dataset: BenchmarkDataset,
  split: DatasetSplit = "held-out",
) {
  validateDataset(dataset);

  const documents = dataset.documents.filter((document) => document.split === split);

  const queries = dataset.queries.filter((query) => query.split === split);

  if (!documents.length || !queries.length) {
    throw new Error("Empty evaluation split");
  }

  const ids = new Map<string, string>();

  const input = documents.map((document, index) => {
    const id = `item-${String(index).padStart(8, "0")}`;

    ids.set(id, document.id);

    return { id, text: document.text };
  });

  const knownIds = new Set(ids.keys());

  const started = performance.now();

  await engine.build(input);

  const buildMs = performance.now() - started;

  const observations: QueryObservation[] = [];
  const latencies: number[] = [];

  for (const query of queries) {
    const started = performance.now();

    const results = await engine.search(query.text, 5);

    latencies.push(performance.now() - started);

    validateResults(results, knownIds, 5);

    observations.push({
      queryId: query.id,
      category: query.category,
      relevantIds: query.relevantDocumentIds,
      returnedIds: results.map((result) => ids.get(result.documentId)!),
    });
  }

  const categories = [...new Set(observations.map((row) => row.category))];

  return {
    engine: engine.name,
    datasetVersion: dataset.version,
    split,
    documents: documents.length,

    metrics: summarize(observations),

    performance: {
      buildMs,
      p50Ms: percentile(latencies, 0.5),
      p95Ms: percentile(latencies, 0.95),
      p99Ms: percentile(latencies, 0.99),
    },

    categories: Object.fromEntries(
      categories.map((category) => [
        category,
        summarize(observations.filter((row) => row.category === category)),
      ]),
    ),

    failures: observations.filter((row) => {
      const relevant = new Set(row.relevantIds);

      return (
        row.returnedIds.some((id) => !relevant.has(id)) ||
        row.relevantIds.some((id) => !row.returnedIds.includes(id)) ||
        (relevant.size > 0 && !relevant.has(row.returnedIds[0] ?? ""))
      );
    }),

    observations,
  };
}
