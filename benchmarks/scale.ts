import { performance } from "node:perf_hooks";
import { createSearch } from "../src";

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

function percentile(values: readonly number[], p: number): number {
  const sorted = [...values].sort((a, b) => a - b);

  return sorted[Math.max(0, Math.ceil(sorted.length * p) - 1)]!;
}

for (const size of sizes) {
  console.log(`\n===== SCALE: ${size} DOCUMENTS =====`);

  const engine = createSearch();

  const documents = Array.from({ length: size }, (_, index) => ({
    id: `item-${index}`,
    text: `${names[index % names.length]} ${index}`,
  }));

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

  const memoryBefore = process.memoryUsage().heapUsed;

  const buildStart = performance.now();

  engine.addAll(documents);

  const buildMs = performance.now() - buildStart;

  const memoryAfter = process.memoryUsage().heapUsed;

  for (const query of queries) {
    engine.search(query, { limit: 5 });
  }

  const measurements: number[] = [];

  const byQuery: Record<string, number[]> = {};

  for (let round = 0; round < 3; round++) {
    for (const query of queries) {
      const start = performance.now();

      engine.search(query, { limit: 5 });

      const elapsed = performance.now() - start;

      measurements.push(elapsed);

      (byQuery[query] ??= []).push(elapsed);
    }
  }

  console.log(
    JSON.stringify(
      {
        documents: engine.size,
        buildMs,
        approximateHeapDeltaMB: (memoryAfter - memoryBefore) / 1024 / 1024,
        measuredQueries: measurements.length,
        averageMs: measurements.reduce((a, b) => a + b, 0) / measurements.length,
        p50Ms: percentile(measurements, 0.5),
        p95Ms: percentile(measurements, 0.95),
        p99Ms: percentile(measurements, 0.99),
        maxMs: Math.max(...measurements),
        queries: Object.entries(byQuery).map(([query, values]) => ({
          query,
          medianMs: percentile(values, 0.5),
        })),
      },
      null,
      2,
    ),
  );

  engine.clear();
}
