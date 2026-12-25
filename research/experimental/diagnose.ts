import { readFileSync } from "node:fs";

import type { BenchmarkDataset } from "../datasets/types";
import { validateDataset } from "../datasets/validate";
import { createExperimentalEngine } from "./engine";
import { canonicalize, phoneticKey } from "./normalize";

const dataset = JSON.parse(
  readFileSync("research/datasets/frozen/challenge-v0.2.0.json", "utf8"),
) as BenchmarkDataset;

validateDataset(dataset);

const documents = dataset.documents.filter((d) => d.split === "development");

const queries = dataset.queries.filter((q) => q.split === "development");

const byId = new Map(documents.map((d) => [d.id, d]));

for (const threshold of [0.74, 0.78, 0.84]) {
  const engine = createExperimentalEngine({ threshold });

  await engine.build(
    documents.map((d) => ({
      id: d.id,
      text: d.text,
    })),
  );

  const failures = [];

  for (const query of queries) {
    const results = await engine.search(query.text, 5);

    const relevant = new Set(query.relevantDocumentIds);

    const hits = results.filter((r) => relevant.has(r.documentId));

    const negative = relevant.size === 0;

    const failed = negative
      ? results.length > 0
      : hits.length < relevant.size || !relevant.has(results[0]?.documentId ?? "");

    if (!failed) continue;

    failures.push({
      type: negative
        ? "false-positive"
        : hits.length < relevant.size
          ? "missed-relevant"
          : "ranking-error",
      category: query.category,
      query: query.text,
      canonical: canonicalize(query.text),
      phonetic: phoneticKey(query.text),
      expected: [...relevant].map((id) => byId.get(id)?.text ?? id).join(" | "),
      returned: results
        .map((r) => `${byId.get(r.documentId)?.text} (${r.score.toFixed(3)})`)
        .join(" | "),
    });
  }

  console.log(`===== THRESHOLD ${threshold} =====`);
  console.log("Failures:", failures.length);

  console.table(failures);
}
