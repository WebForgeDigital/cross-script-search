import type { BenchmarkDocument, BenchmarkQuery } from "../datasets/types";

export interface SearchResult {
  readonly documentId: string;
  readonly score: number;
}

export interface BenchmarkEngine {
  readonly name: string;

  build(documents: readonly BenchmarkDocument[]): void | Promise<void>;

  search(
    query: BenchmarkQuery,
    limit: number,
  ): readonly SearchResult[] | Promise<readonly SearchResult[]>;
}

export interface BenchmarkMetrics {
  readonly positiveQueries: number;
  readonly negativeQueries: number;
  readonly recallAt1: number;
  readonly recallAt5: number;
  readonly precisionAt5: number;
  readonly meanReciprocalRank: number;
  readonly falsePositiveRate: number;
  readonly averageLatencyMs: number;
  readonly p95LatencyMs: number;
  readonly indexBuildTimeMs: number;
}
