import { performance } from "node:perf_hooks";

import type { BenchmarkDataset, DatasetSplit } from "../datasets/types";

import { validateDataset } from "../datasets/validate";

import type { BenchmarkEngine, BenchmarkMetrics, SearchResult } from "./types";

export function mean(values: readonly number[]): number {
  if (values.length === 0) {
    return 0;
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function percentile(values: readonly number[], probability: number): number {
  if (!Number.isFinite(probability) || probability < 0 || probability > 1) {
    throw new Error("Invalid percentile probability");
  }

  if (values.length === 0) {
    return 0;
  }

  const sorted = [...values].sort((a, b) => a - b);

  const index = Math.max(0, Math.ceil(probability * sorted.length) - 1);

  return sorted[index]!;
}

export function validateResults(
  results: readonly SearchResult[],
  documentIds: ReadonlySet<string>,
  limit: number,
): void {
  if (results.length > limit) {
    throw new Error("Search result limit exceeded");
  }

  const seen = new Set<string>();

  for (const result of results) {
    if (!documentIds.has(result.documentId)) {
      throw new Error(`Unknown result document: ${result.documentId}`);
    }

    if (seen.has(result.documentId)) {
      throw new Error(`Duplicate result: ${result.documentId}`);
    }

    if (!Number.isFinite(result.score)) {
      throw new Error("Invalid result score");
    }

    seen.add(result.documentId);
  }
}

export async function evaluateEngine(
  engine: BenchmarkEngine,
  dataset: BenchmarkDataset,
  split: DatasetSplit,
): Promise<BenchmarkMetrics> {
  validateDataset(dataset);

  const documents = dataset.documents.filter((document) => document.split === split);

  const queries = dataset.queries.filter((query) => query.split === split);

  if (documents.length === 0 || queries.length === 0) {
    throw new Error(`Empty evaluation split: ${split}`);
  }

  const originalIds = new Map<string, string>();

  const searchDocuments = documents.map((document, index) => {
    const id = `item-${index + 1}`;

    originalIds.set(id, document.id);

    return {
      id,
      text: document.text,
    };
  });

  const documentIds = new Set(searchDocuments.map((document) => document.id));

  const buildStarted = performance.now();

  await engine.build(searchDocuments);

  const indexBuildTimeMs = performance.now() - buildStarted;

  const recallsAt1: number[] = [];
  const recallsAt5: number[] = [];
  const precisionsAt5: number[] = [];
  const reciprocalRanks: number[] = [];
  const latencies: number[] = [];

  let positiveQueries = 0;
  let negativeQueries = 0;
  let falsePositives = 0;

  for (const query of queries) {
    const started = performance.now();

    const rawResults = await engine.search(query.text, 5);

    latencies.push(performance.now() - started);

    validateResults(rawResults, documentIds, 5);

    const results = rawResults.map((result) => {
      const documentId = originalIds.get(result.documentId);

      if (!documentId) {
        throw new Error("Missing original document ID");
      }

      return {
        documentId,
        score: result.score,
      };
    });

    const relevant = new Set(query.relevantDocumentIds);

    if (relevant.size === 0) {
      negativeQueries++;

      if (results.length > 0) {
        falsePositives++;
      }

      continue;
    }

    positiveQueries++;

    const first = results[0];

    const hitsAt1 = first && relevant.has(first.documentId) ? 1 : 0;

    const hitsAt5 = results.filter((result) => relevant.has(result.documentId)).length;

    const firstRelevantIndex = results.findIndex((result) => relevant.has(result.documentId));

    recallsAt1.push(hitsAt1 / relevant.size);
    recallsAt5.push(hitsAt5 / relevant.size);
    precisionsAt5.push(hitsAt5 / 5);

    reciprocalRanks.push(firstRelevantIndex === -1 ? 0 : 1 / (firstRelevantIndex + 1));
  }

  if (positiveQueries === 0 || negativeQueries === 0) {
    throw new Error("Evaluation requires positive and negative queries");
  }

  return {
    positiveQueries,
    negativeQueries,
    recallAt1: mean(recallsAt1),
    recallAt5: mean(recallsAt5),
    precisionAt5: mean(precisionsAt5),
    meanReciprocalRank: mean(reciprocalRanks),
    falsePositiveRate: falsePositives / negativeQueries,
    averageLatencyMs: mean(latencies),
    p95LatencyMs: percentile(latencies, 0.95),
    indexBuildTimeMs,
  };
}
