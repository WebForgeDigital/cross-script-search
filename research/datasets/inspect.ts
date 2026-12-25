import { generateDataset } from "./generate";

const dataset = generateDataset();

console.log("Dataset version:", dataset.version);
console.log("Documents:", dataset.documents.length);
console.log("Queries:", dataset.queries.length);

const splits = ["development", "held-out"] as const;

console.table(
  splits.map((split) => {
    const documents = dataset.documents.filter((document) => document.split === split);

    const queries = dataset.queries.filter((query) => query.split === split);

    return {
      split,
      documents: documents.length,
      queries: queries.length,
      positive: queries.filter((query) => query.relevantDocumentIds.length > 0).length,
      negative: queries.filter((query) => query.relevantDocumentIds.length === 0).length,
    };
  }),
);

const categories = new Map<string, number>();

for (const query of dataset.queries) {
  categories.set(query.category, (categories.get(query.category) ?? 0) + 1);
}

console.table(Object.fromEntries(categories));

console.log("===== SAMPLE QUERIES =====");

console.table(
  dataset.queries.slice(0, 15).map((query) => ({
    text: query.text,
    category: query.category,
    split: query.split,
    relevant: query.relevantDocumentIds.join(", "),
  })),
);
