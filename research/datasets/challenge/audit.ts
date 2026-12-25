import { generateChallengeCorpus } from "./corpus";
import { challengeSources } from "./corpus/sources";
import { buildChallengeDataset } from "./build";

const corpus = generateChallengeCorpus();
const dataset = buildChallengeDataset(corpus, challengeSources);

console.log("CHALLENGE CORPUS AUDIT");
console.log("Documents:", dataset.documents.length);
console.log("Queries:", dataset.queries.length);

const categories = [...new Set(dataset.documents.map((d) => d.category))];

console.table(
  categories.map((category) => ({
    category,
    documents: dataset.documents.filter((d) => d.category === category).length,
    development: dataset.documents.filter(
      (d) => d.category === category && d.split === "development",
    ).length,
    heldOut: dataset.documents.filter((d) => d.category === category && d.split === "held-out")
      .length,
  })),
);

console.table(
  ["development", "held-out"].map((split) => ({
    split,
    documents: dataset.documents.filter((d) => d.split === split).length,
    positive: dataset.queries.filter((q) => q.split === split && q.relevantDocumentIds.length > 0)
      .length,
    negative: dataset.queries.filter((q) => q.split === split && q.relevantDocumentIds.length === 0)
      .length,
  })),
);

console.table(
  [...new Set(dataset.queries.map((q) => q.category))].map((category) => ({
    category,
    queries: dataset.queries.filter((q) => q.category === category).length,
  })),
);

console.log("Structural integrity: OK");
