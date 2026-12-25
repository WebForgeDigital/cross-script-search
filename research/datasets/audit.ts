import { generateDataset } from "./generate";
import { validateDataset } from "./validate";
import type { BenchmarkQuery } from "./types";

const dataset = generateDataset();

validateDataset(dataset);

function normalize(text: string): string {
  return text.normalize("NFKC").toLowerCase().trim().replace(/\s+/gu, " ");
}

function scripts(text: string): string[] {
  const detected: string[] = [];

  if (/\p{Script=Armenian}/u.test(text)) {
    detected.push("Armenian");
  }

  if (/\p{Script=Cyrillic}/u.test(text)) {
    detected.push("Cyrillic");
  }

  if (/\p{Script=Latin}/u.test(text)) {
    detected.push("Latin");
  }

  return detected;
}

const grouped = new Map<string, BenchmarkQuery[]>();

for (const query of dataset.queries) {
  const key = normalize(query.text);
  const group = grouped.get(key) ?? [];

  group.push(query);
  grouped.set(key, group);
}

const duplicateGroups = [...grouped.entries()].filter(([, queries]) => queries.length > 1);

const crossSplitDuplicates = duplicateGroups.filter(
  ([, queries]) => new Set(queries.map((query) => query.split)).size > 1,
);

const relevanceConflicts = duplicateGroups.filter(
  ([, queries]) =>
    new Set(queries.map((query) => [...query.relevantDocumentIds].sort().join(","))).size > 1,
);

const mislabeledMixedQueries = dataset.queries.filter(
  (query) => query.category === "mixed-script" && scripts(query.text).length < 2,
);

const documentScriptMismatches = dataset.documents.filter((document) => {
  const detected = scripts(document.text);

  if (document.script === "Mixed") {
    return detected.length < 2;
  }

  return detected.length !== 1 || detected[0] !== document.script;
});

const negativeQueries = dataset.queries.filter((query) => query.relevantDocumentIds.length === 0);

const syntheticNegatives = negativeQueries.filter((query) => query.text.startsWith("zzq-"));

console.log("===== DATASET QUALITY SUMMARY =====");

console.table({
  documents: dataset.documents.length,
  queries: dataset.queries.length,
  uniqueNormalizedQueries: grouped.size,
  duplicateGroups: duplicateGroups.length,
  crossSplitDuplicates: crossSplitDuplicates.length,
  relevanceConflicts: relevanceConflicts.length,
  mislabeledMixedQueries: mislabeledMixedQueries.length,
  documentScriptMismatches: documentScriptMismatches.length,
  negativeQueries: negativeQueries.length,
  syntheticNegatives: syntheticNegatives.length,
  hardNegatives: dataset.queries.filter((query) => query.category === "hard-negative").length,
  ambiguousQueries: dataset.queries.filter((query) => query.category === "ambiguous").length,
});

console.log("===== DUPLICATE QUERY GROUPS =====");

console.dir(duplicateGroups, { depth: null });

console.log("===== CROSS-SPLIT DUPLICATES =====");

console.dir(crossSplitDuplicates, { depth: null });

console.log("===== RELEVANCE CONFLICTS =====");

console.dir(relevanceConflicts, { depth: null });

console.log("===== MISLABELED MIXED QUERIES =====");

console.table(
  mislabeledMixedQueries.map((query) => ({
    id: query.id,
    text: query.text,
    scripts: scripts(query.text).join(", "),
  })),
);

console.log("===== DOCUMENT SCRIPT MISMATCHES =====");

console.table(documentScriptMismatches);

console.log("===== CATEGORY DISTRIBUTION BY SPLIT =====");

const categories = [...new Set(dataset.queries.map((query) => query.category))];

console.table(
  categories.map((category) => ({
    category,
    development: dataset.queries.filter(
      (query) => query.category === category && query.split === "development",
    ).length,
    heldOut: dataset.queries.filter(
      (query) => query.category === category && query.split === "held-out",
    ).length,
  })),
);

console.log("===== AUDIT STATUS =====");

if (
  crossSplitDuplicates.length > 0 ||
  relevanceConflicts.length > 0 ||
  mislabeledMixedQueries.length > 0 ||
  documentScriptMismatches.length > 0
) {
  console.log("Structural issues require review.");
} else {
  console.log("No detected structural conflicts.");
}

if (syntheticNegatives.length === negativeQueries.length) {
  console.log("WARNING: All negative queries are synthetic placeholders.");
}

console.log("Linguistic correctness requires independent validation.");
