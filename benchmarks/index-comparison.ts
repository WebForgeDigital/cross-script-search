import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";

import { createSearch } from "../src";
import type { IndexStrategy } from "../src";

import { resolveConfig } from "../src/core/config";
import { createNormalizer } from "../src/core/prepare";
import { createOptimizedIndex } from "../src/indexing/optimized";

const sizes = [100, 1000, 10000, 100000];

const names = [
  "Երևան",
  "Գյումրի",
  "Москва",
  "Санкт-Петербург",
  "Córdoba",
  "München",
  "Arsen Khachatryan",
  "Nairi Trade",
  "Orion Alpha",
  "Nova Market",
];

const queries = [
  "Yerevan 0",
  "Moskva 2",
  "Cordoba 4",
  "Yerevan",
  "Moskva",
  "Cordoba",
  "Nairi Trad",
  "Orion Alpa",
  "Unrelated query",
  "Nova Market 999999999",
];

function percentile(values: readonly number[], p: number): number {
  const sorted = [...values].sort((a, b) => a - b);

  return sorted[Math.max(0, Math.ceil(sorted.length * p) - 1)]!;
}

function measure(action: () => void): number {
  const start = performance.now();
  action();
  return performance.now() - start;
}

function collectGarbage(): void {
  const runtime = globalThis as typeof globalThis & {
    gc?: () => void;
  };

  runtime.gc?.();
}

for (const size of sizes) {
  console.log(`\n===== ${size} DOCUMENTS =====`);

  const documents = Array.from({ length: size }, (_, index) => ({
    id: `item-${index}`,
    text: `${names[index % names.length]} ${index}`,
  }));

  const expected = new Map<string, unknown>();

  const reports = [];

  for (const strategy of ["exhaustive", "optimized"] as const satisfies readonly IndexStrategy[]) {
    collectGarbage();

    const before = process.memoryUsage().heapUsed;

    const engine = createSearch({
      indexStrategy: strategy,
    });

    const buildMs = measure(() => {
      engine.addAll(documents);
    });

    collectGarbage();

    const heapDeltaMB = (process.memoryUsage().heapUsed - before) / 1024 / 1024;

    for (const query of queries) {
      const results = engine.search(query, {
        limit: size,
      });

      if (strategy === "exhaustive") {
        expected.set(query, results);
      } else {
        assert.deepEqual(results, expected.get(query), `Result mismatch: ${query}`);
      }
    }

    // Warmup.
    for (let round = 0; round < 2; round++) {
      for (const query of queries) {
        engine.search(query, { limit: 5 });
      }
    }

    const measurements: number[] = [];

    const perQuery = new Map<string, number[]>();

    for (let round = 0; round < 10; round++) {
      for (const query of queries) {
        const elapsed = measure(() => {
          engine.search(query, { limit: 5 });
        });

        measurements.push(elapsed);

        const values = perQuery.get(query) ?? [];

        values.push(elapsed);
        perQuery.set(query, values);
      }
    }

    const mutationCount = 100;

    const addMs = measure(() => {
      for (let i = 0; i < mutationCount; i++) {
        engine.add({
          id: `mutation-${i}`,
          text: `Mutation Alpha ${i}`,
        });
      }
    });

    const updateMs = measure(() => {
      for (let i = 0; i < mutationCount; i++) {
        engine.update({
          id: `mutation-${i}`,
          text: `Mutation Beta ${i}`,
        });
      }
    });

    const removeMs = measure(() => {
      for (let i = 0; i < mutationCount; i++) {
        assert.equal(engine.remove(`mutation-${i}`), true);
      }
    });

    assert.equal(engine.size, size);

    for (const query of queries) {
      assert.deepEqual(
        engine.search(query, { limit: size }),
        expected.get(query),
        `Mutation regression: ${query}`,
      );
    }

    const report = {
      strategy,
      documents: size,
      buildMs,
      heapDeltaMB,
      measuredQueries: measurements.length,
      averageMs: measurements.reduce((a, b) => a + b, 0) / measurements.length,
      p50Ms: percentile(measurements, 0.5),
      p95Ms: percentile(measurements, 0.95),
      p99Ms: percentile(measurements, 0.99),
      mutations: {
        count: mutationCount,
        addMs,
        updateMs,
        removeMs,
      },
      queries: Array.from(perQuery, ([query, values]) => ({
        query,
        medianMs: percentile(values, 0.5),
        p95Ms: percentile(values, 0.95),
      })),
    };

    reports.push(report);

    console.log(JSON.stringify(report, null, 2));

    engine.clear();
  }

  const exhaustive = reports[0]!;
  const optimized = reports[1]!;

  console.log(
    JSON.stringify(
      {
        documents: size,
        fullResultParity: true,
        p50Speedup: exhaustive.p50Ms / optimized.p50Ms,
        p95Speedup: exhaustive.p95Ms / optimized.p95Ms,
        p99Speedup: exhaustive.p99Ms / optimized.p99Ms,
        buildOverhead: optimized.buildMs / exhaustive.buildMs,
      },
      null,
      2,
    ),
  );

  expected.clear();

  const config = resolveConfig({
    indexStrategy: "optimized",
  });

  const normalizer = createNormalizer(config);
  const index = createOptimizedIndex(config);

  for (const document of documents) {
    index.add({
      document,
      prepared: normalizer.prepare(document.text),
    });
  }

  console.log("===== CANDIDATE REDUCTION =====");

  let totalCandidates = 0;

  for (const query of queries) {
    let count = 0;

    for (const _entry of index.candidates(normalizer.prepare(query))) {
      count++;
    }

    totalCandidates += count;

    console.log(
      JSON.stringify({
        query,
        exhaustiveCandidates: size,
        optimizedCandidates: count,
        reductionPercent: 100 * (1 - count / size),
      }),
    );
  }

  console.log(
    JSON.stringify(
      {
        documents: size,
        averageCandidateReductionPercent: 100 * (1 - totalCandidates / (size * queries.length)),
      },
      null,
      2,
    ),
  );

  index.clear();
}

console.log("\nALL SCALE PARITY CHECKS PASSED");
