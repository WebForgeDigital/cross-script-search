import type { BenchmarkDataset, BenchmarkDocument, DatasetSplit } from "./types";

export function validateDataset(dataset: BenchmarkDataset): void {
  const sourceIds = new Set<string>();
  const documents = new Map<string, BenchmarkDocument>();
  const queryIds = new Set<string>();
  const groups = new Map<string, DatasetSplit>();

  if (!dataset.version.trim()) {
    throw new Error("Missing dataset version");
  }

  for (const source of dataset.sources) {
    if (!source.id.trim() || !source.description.trim() || !source.license.trim()) {
      throw new Error("Invalid dataset source");
    }

    if (sourceIds.has(source.id)) {
      throw new Error(`Duplicate source: ${source.id}`);
    }

    sourceIds.add(source.id);
  }

  for (const document of dataset.documents) {
    if (!document.id.trim() || !document.text.trim() || !document.entityGroup.trim()) {
      throw new Error("Invalid document");
    }

    if (documents.has(document.id)) {
      throw new Error(`Duplicate document: ${document.id}`);
    }

    if (!sourceIds.has(document.sourceId)) {
      throw new Error(`Unknown document source: ${document.sourceId}`);
    }

    const previousSplit = groups.get(document.entityGroup);

    if (previousSplit && previousSplit !== document.split) {
      throw new Error(`Entity leakage: ${document.entityGroup}`);
    }

    groups.set(document.entityGroup, document.split);
    documents.set(document.id, document);
  }

  for (const query of dataset.queries) {
    if (!query.id.trim() || !query.text.trim()) {
      throw new Error("Invalid query");
    }

    if (queryIds.has(query.id)) {
      throw new Error(`Duplicate query: ${query.id}`);
    }

    queryIds.add(query.id);

    if (!sourceIds.has(query.sourceId)) {
      throw new Error(`Unknown query source: ${query.sourceId}`);
    }

    const negative = query.category === "no-match" || query.category === "hard-negative";

    if (negative && query.relevantDocumentIds.length > 0) {
      throw new Error(`Negative query has relevant documents: ${query.id}`);
    }

    if (!negative && query.relevantDocumentIds.length === 0) {
      throw new Error(`Positive query has no relevant documents: ${query.id}`);
    }

    const relevantIds = new Set(query.relevantDocumentIds);

    if (relevantIds.size !== query.relevantDocumentIds.length) {
      throw new Error(`Duplicate relevance label: ${query.id}`);
    }

    for (const documentId of relevantIds) {
      const document = documents.get(documentId);

      if (!document) {
        throw new Error(`Unknown relevant document: ${documentId}`);
      }

      if (document.split !== query.split) {
        throw new Error(`Cross-split relevance: ${query.id}`);
      }
    }
  }
}
