import { describe, expect, it } from "vitest";

import type { BenchmarkDataset } from "../../research/datasets/types";
import { validateDataset } from "../../research/datasets/validate";

const dataset: BenchmarkDataset = {
  version: "0.1.0",
  sources: [
    {
      id: "synthetic",
      description: "Manually authored test fixture",
      license: "CC0-1.0",
    },
  ],
  documents: [
    {
      id: "doc-1",
      entityGroup: "yerevan",
      text: "Երևան",
      language: "hy",
      script: "Armenian",
      category: "city",
      split: "development",
      sourceId: "synthetic",
    },
  ],
  queries: [
    {
      id: "query-1",
      text: "Yerevan",
      language: "en",
      category: "cross-script",
      split: "development",
      relevantDocumentIds: ["doc-1"],
      sourceId: "synthetic",
    },
  ],
};

describe("benchmark dataset validation", () => {
  it("accepts a valid dataset", () => {
    expect(() => validateDataset(dataset)).not.toThrow();
  });

  it("rejects duplicate documents", () => {
    expect(() =>
      validateDataset({
        ...dataset,
        documents: [...dataset.documents, ...dataset.documents],
      }),
    ).toThrow("Duplicate document");
  });

  it("rejects duplicate queries", () => {
    expect(() =>
      validateDataset({
        ...dataset,
        queries: [...dataset.queries, ...dataset.queries],
      }),
    ).toThrow("Duplicate query");
  });

  it("rejects unknown relevance targets", () => {
    const query = dataset.queries[0]!;

    expect(() =>
      validateDataset({
        ...dataset,
        queries: [{ ...query, relevantDocumentIds: ["missing"] }],
      }),
    ).toThrow("Unknown relevant document");
  });

  it("rejects cross-split relevance", () => {
    const query = dataset.queries[0]!;

    expect(() =>
      validateDataset({
        ...dataset,
        queries: [{ ...query, split: "held-out" }],
      }),
    ).toThrow("Cross-split relevance");
  });

  it("rejects entity leakage between splits", () => {
    const document = dataset.documents[0]!;

    expect(() =>
      validateDataset({
        ...dataset,
        documents: [
          document,
          {
            ...document,
            id: "doc-2",
            split: "held-out",
          },
        ],
      }),
    ).toThrow("Entity leakage");
  });

  it("rejects positive queries without relevance labels", () => {
    const query = dataset.queries[0]!;

    expect(() =>
      validateDataset({
        ...dataset,
        queries: [{ ...query, relevantDocumentIds: [] }],
      }),
    ).toThrow("Positive query has no relevant documents");
  });

  it("accepts negative queries without relevance labels", () => {
    const query = dataset.queries[0]!;

    expect(() =>
      validateDataset({
        ...dataset,
        queries: [
          {
            ...query,
            category: "no-match",
            relevantDocumentIds: [],
          },
        ],
      }),
    ).not.toThrow();
  });

  it("rejects negative queries with relevance labels", () => {
    const query = dataset.queries[0]!;

    expect(() =>
      validateDataset({
        ...dataset,
        queries: [{ ...query, category: "hard-negative" }],
      }),
    ).toThrow("Negative query has relevant documents");
  });

  it("rejects unknown document sources", () => {
    const document = dataset.documents[0]!;

    expect(() =>
      validateDataset({
        ...dataset,
        documents: [{ ...document, sourceId: "missing" }],
      }),
    ).toThrow("Unknown document source");
  });

  it("rejects duplicate relevance labels", () => {
    const query = dataset.queries[0]!;

    expect(() =>
      validateDataset({
        ...dataset,
        queries: [
          {
            ...query,
            relevantDocumentIds: ["doc-1", "doc-1"],
          },
        ],
      }),
    ).toThrow("Duplicate relevance label");
  });
});
