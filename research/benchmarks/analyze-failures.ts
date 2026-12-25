import { generateDataset } from "../datasets/generate";
import { validateDataset } from "../datasets/validate";

import type { BenchmarkDocument, QueryCategory } from "../datasets/types";

import type { BenchmarkEngine } from "./types";

import { validateResults } from "./evaluate";

import {
  createTransliterationBaselines,
  createTransliterationNormalizers,
} from "./baselines/transliteration";

interface CategoryMetrics {
  queries: number;
  positives: number;
  negatives: number;
  recallAt1Sum: number;
  recallAt5Sum: number;
  falsePositives: number;
  misses: number;
}

function emptyMetrics(): CategoryMetrics {
  return {
    queries: 0,
    positives: 0,
    negatives: 0,
    recallAt1Sum: 0,
    recallAt5Sum: 0,
    falsePositives: 0,
    misses: 0,
  };
}

function percent(numerator: number, denominator: number): string {
  return denominator === 0 ? "N/A" : `${((numerator / denominator) * 100).toFixed(2)}%`;
}

const dataset = generateDataset();

validateDataset(dataset);

const documents = dataset.documents.filter((document) => document.split === "development");

const queries = dataset.queries.filter((query) => query.split === "development");

const originalDocuments = new Map(documents.map((document) => [document.id, document]));

const opaqueDocuments = new Map<string, BenchmarkDocument>();

const searchDocuments = documents.map((document, index) => {
  const id = `item-${index + 1}`;

  opaqueDocuments.set(id, document);

  return {
    id,
    text: document.text,
  };
});

const validIds = new Set(searchDocuments.map((document) => document.id));

const normalizers = createTransliterationNormalizers();

const selectedEngines = new Set([
  "transliteration+fuse",
  "any-ascii+fuse",
  "unidecode+fuse",
  "transliteration+minisearch",
  "transliteration+orama",
  "any-ascii+ufuzzy",
]);

const engines = createTransliterationBaselines().filter((engine) =>
  selectedEngines.has(engine.name),
);

if (engines.length !== selectedEngines.size) {
  throw new Error("Missing selected benchmark engines");
}

async function analyze(engine: BenchmarkEngine): Promise<void> {
  await engine.build(searchDocuments.map((document) => ({ ...document })));

  const categories = new Map<QueryCategory, CategoryMetrics>();

  const languages = new Map<string, CategoryMetrics>();

  const failures: Record<string, unknown>[] = [];

  for (const query of queries) {
    const rawResults = await engine.search(query.text, 5);

    validateResults(rawResults, validIds, 5);

    const results = rawResults.map((result) => {
      const document = opaqueDocuments.get(result.documentId);

      if (!document) {
        throw new Error("Missing result document");
      }

      return {
        id: document.id,
        text: document.text,
        score: result.score,
      };
    });

    const relevant = new Set(query.relevantDocumentIds);

    const expected = query.relevantDocumentIds.map((id) => {
      const document = originalDocuments.get(id);

      if (!document) {
        throw new Error("Missing expected document");
      }

      return document;
    });

    const category = categories.get(query.category) ?? emptyMetrics();

    categories.set(query.category, category);

    const languageKey =
      expected.length > 0
        ? [...new Set(expected.map((item) => item.language))].sort().join("+")
        : "negative";

    const language = languages.get(languageKey) ?? emptyMetrics();

    languages.set(languageKey, language);

    const groups = [category, language];

    for (const group of groups) {
      group.queries++;
    }

    const hits = results.filter((result) => relevant.has(result.id));

    const first = results[0];

    const firstRelevant = first !== undefined && relevant.has(first.id);

    let failure: string | undefined;

    if (relevant.size === 0) {
      for (const group of groups) {
        group.negatives++;

        if (results.length > 0) {
          group.falsePositives++;
        }
      }

      if (results.length > 0) {
        failure = "false-positive";
      }
    } else {
      for (const group of groups) {
        group.positives++;

        group.recallAt1Sum += (firstRelevant ? 1 : 0) / relevant.size;

        group.recallAt5Sum += hits.length / relevant.size;

        if (hits.length === 0) {
          group.misses++;
        }
      }

      if (hits.length === 0) {
        failure = "missed-match";
      } else if (hits.length < relevant.size) {
        failure = "partial-recall";
      } else if (!firstRelevant) {
        failure = "ranking-error";
      }
    }

    if (failure) {
      failures.push({
        failure,
        queryId: query.id,
        category: query.category,
        query: query.text,
        expected: expected.map((document) => document.text),
        actual: results,
        normalized: normalizers.map(({ name, normalize }) => ({
          name,
          query: normalize(query.text),
          expected: expected.map((document) => normalize(document.text)),
        })),
      });
    }
  }

  function summarize(groups: Map<string, CategoryMetrics>) {
    return [...groups.entries()].map(([group, metrics]) => ({
      group,
      queries: metrics.queries,
      positives: metrics.positives,
      negatives: metrics.negatives,
      recallAt1: percent(metrics.recallAt1Sum, metrics.positives),
      recallAt5: percent(metrics.recallAt5Sum, metrics.positives),
      falsePositiveRate: percent(metrics.falsePositives, metrics.negatives),
      misses: metrics.misses,
    }));
  }

  console.log("\n===== ENGINE:", engine.name, "=====");

  console.log("CATEGORY PERFORMANCE");

  console.table(summarize(categories));

  console.log("TARGET DOCUMENT LANGUAGE PERFORMANCE");

  console.table(summarize(languages));

  console.log("TOTAL FAILURE CASES:", failures.length);

  const counts = new Map<string, number>();

  for (const failure of failures) {
    const key = String(failure.failure);

    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  console.table(
    [...counts].map(([failure, count]) => ({
      failure,
      count,
    })),
  );

  const positiveFailures = failures.filter((item) => item.failure !== "false-positive");

  const negativeFailures = failures.filter((item) => item.failure === "false-positive");

  console.log("POSITIVE FAILURE DETAILS");

  for (const failure of positiveFailures) {
    console.log(JSON.stringify(failure));
  }

  console.log("FALSE POSITIVE EXAMPLES (MAX 5)");

  for (const failure of negativeFailures.slice(0, 5)) {
    console.log(JSON.stringify(failure));
  }
}

console.log("===== FAILURE ANALYSIS =====");
console.log("Dataset:", dataset.version);
console.log("Split: development");
console.log("Documents:", documents.length);
console.log("Queries:", queries.length);
console.log("Engines:", engines.length);

for (const engine of engines) {
  await analyze(engine);
}

console.log("\n===== TRANSLITERATION COLLISIONS =====");

for (const { name, normalize } of normalizers) {
  const groups = new Map<string, BenchmarkDocument[]>();

  for (const document of documents) {
    const key = normalize(document.text);

    const group = groups.get(key) ?? [];

    group.push(document);

    groups.set(key, group);
  }

  const collisions = [...groups.entries()].filter(
    ([, group]) => new Set(group.map((item) => item.entityGroup)).size > 1,
  );

  console.log(name, "collision groups:", collisions.length);

  for (const [key, group] of collisions) {
    console.log(
      JSON.stringify({
        normalized: key,
        documents: group.map((document) => ({
          text: document.text,
          language: document.language,
        })),
      }),
    );
  }
}
