import { describe, expect, it } from "vitest";

import { generateDataset } from "../../research/datasets/generate";
import { validateDataset } from "../../research/datasets/validate";

describe("benchmark dataset generation", () => {
  const dataset = generateDataset();

  it("creates 80 documents", () => {
    expect(dataset.documents).toHaveLength(80);
  });

  it("creates 400 queries", () => {
    expect(dataset.queries).toHaveLength(400);
  });

  it("creates 320 positive queries", () => {
    expect(dataset.queries.filter((query) => query.relevantDocumentIds.length > 0)).toHaveLength(
      320,
    );
  });

  it("creates 80 negative queries", () => {
    expect(dataset.queries.filter((query) => query.relevantDocumentIds.length === 0)).toHaveLength(
      80,
    );
  });

  it("creates 280 development queries", () => {
    expect(dataset.queries.filter((query) => query.split === "development")).toHaveLength(280);
  });

  it("creates 120 held-out queries", () => {
    expect(dataset.queries.filter((query) => query.split === "held-out")).toHaveLength(120);
  });

  it("creates unique query IDs", () => {
    expect(new Set(dataset.queries.map((query) => query.id)).size).toBe(400);
  });

  it("generates deterministic data", () => {
    expect(generateDataset()).toEqual(dataset);
  });

  it("passes structural validation", () => {
    expect(() => validateDataset(dataset)).not.toThrow();
  });

  it("does not duplicate positive queries for one document", () => {
    for (const document of dataset.documents) {
      const queries = dataset.queries.filter((query) =>
        query.relevantDocumentIds.includes(document.id),
      );

      const normalized = queries.map((query) => query.text.normalize("NFC").toLowerCase().trim());

      const expectedCount = document.id === "doc-kazan" ? 5 : 4;

      expect(queries).toHaveLength(expectedCount);
      expect(new Set(normalized).size).toBe(expectedCount);
    }
  });
});

describe("ambiguous search queries", () => {
  const dataset = generateDataset();

  it("models Kaan as an ambiguous query", () => {
    const queries = dataset.queries.filter((query) => query.text.toLowerCase() === "kaan");

    expect(queries).toHaveLength(1);
    expect(queries[0]?.category).toBe("ambiguous");
    expect(queries[0]?.relevantDocumentIds).toEqual(["doc-kapan", "doc-kazan"]);
  });

  it("has globally unique normalized queries", () => {
    const keys = dataset.queries.map((query) =>
      query.text.normalize("NFKC").toLowerCase().trim().replace(/\\s+/gu, " "),
    );

    expect(new Set(keys).size).toBe(keys.length);
  });

  it("keeps ambiguous relevance within one split", () => {
    for (const query of dataset.queries) {
      if (query.category !== "ambiguous") {
        continue;
      }

      expect(query.relevantDocumentIds.length).toBeGreaterThan(1);

      for (const id of query.relevantDocumentIds) {
        const document = dataset.documents.find((candidate) => candidate.id === id);

        expect(document?.split).toBe(query.split);
      }
    }
  });
});

describe("hard-negative search queries", () => {
  const dataset = generateDataset();

  const hardNegatives = dataset.queries.filter((query) => query.category === "hard-negative");

  it("creates 40 hard-negative queries", () => {
    expect(hardNegatives).toHaveLength(40);
  });

  it("preserves 40 easy negative queries", () => {
    expect(dataset.queries.filter((query) => query.category === "no-match")).toHaveLength(40);
  });

  it("creates 28 development hard negatives", () => {
    expect(hardNegatives.filter((query) => query.split === "development")).toHaveLength(28);
  });

  it("creates 12 held-out hard negatives", () => {
    expect(hardNegatives.filter((query) => query.split === "held-out")).toHaveLength(12);
  });

  it("does not assign relevant documents to hard negatives", () => {
    for (const query of hardNegatives) {
      expect(query.relevantDocumentIds).toHaveLength(0);
    }
  });

  it("does not use placeholder prefixes for hard negatives", () => {
    for (const query of hardNegatives) {
      expect(query.text.startsWith("zzq-")).toBe(false);
    }
  });
});

describe("mixed-script search coverage", () => {
  const dataset = generateDataset();

  const mixed = dataset.queries.filter((query) => query.category === "mixed-script");

  it("creates 40 mixed-script queries", () => {
    expect(mixed).toHaveLength(40);
  });

  it("creates 28 development mixed-script queries", () => {
    expect(mixed.filter((query) => query.split === "development")).toHaveLength(28);
  });

  it("creates 12 held-out mixed-script queries", () => {
    expect(mixed.filter((query) => query.split === "held-out")).toHaveLength(12);
  });

  it("contains Latin and non-Latin characters", () => {
    for (const query of mixed) {
      expect(/\p{Script=Latin}/u.test(query.text)).toBe(true);

      expect(/[\p{Script=Armenian}\p{Script=Cyrillic}]/u.test(query.text)).toBe(true);
    }
  });

  it("preserves positive relevance labels", () => {
    for (const query of mixed) {
      expect(query.relevantDocumentIds).toHaveLength(1);
    }
  });

  it("preserves the total dataset size", () => {
    expect(dataset.queries).toHaveLength(400);
    expect(dataset.documents).toHaveLength(80);
  });
});
