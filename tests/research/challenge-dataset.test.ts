import { describe, expect, it } from "vitest";

import type { ChallengeCorpus } from "../../research/datasets/challenge/types";

import { validateChallengeCorpus } from "../../research/datasets/challenge/validate";

import { createChallengeSplit } from "../../research/datasets/challenge/split";

import { buildChallengeDataset } from "../../research/datasets/challenge/build";

function fixture(): ChallengeCorpus {
  return {
    entities: [
      {
        id: "e1",
        text: "Москва",
        language: "ru",
        script: "Cyrillic",
        category: "city",
        sourceId: "synthetic",
        leakageGroup: "g1",
      },
      {
        id: "e2",
        text: "Moskva",
        language: "en",
        script: "Latin",
        category: "business",
        sourceId: "synthetic",
        leakageGroup: "g1",
      },
      {
        id: "e3",
        text: "Երևան",
        language: "hy",
        script: "Armenian",
        category: "city",
        sourceId: "synthetic",
        leakageGroup: "g2",
      },
    ],

    queries: [
      {
        id: "q1",
        text: "Moskva",
        language: "en",
        category: "ambiguous",
        relevantEntityIds: ["e1", "e2"],
        leakageGroup: "g1",
        sourceId: "synthetic",
      },
      {
        id: "q2",
        text: "Երևան",
        language: "hy",
        category: "original-script",
        relevantEntityIds: ["e3"],
        leakageGroup: "g2",
        sourceId: "synthetic",
      },
      {
        id: "q3",
        text: "Unrelated entity",
        language: "en",
        category: "no-match",
        relevantEntityIds: [],
        leakageGroup: "g2",
        sourceId: "synthetic",
      },
    ],
  };
}

describe("Challenge corpus validation", () => {
  it("accepts a valid corpus", () => {
    expect(() => validateChallengeCorpus(fixture())).not.toThrow();
  });

  it("rejects an empty corpus", () => {
    expect(() =>
      validateChallengeCorpus({
        entities: [],
        queries: [],
      }),
    ).toThrow();
  });

  it("rejects duplicate entity IDs", () => {
    const corpus = fixture();

    expect(() =>
      validateChallengeCorpus({
        ...corpus,
        entities: [...corpus.entities, corpus.entities[0]!],
      }),
    ).toThrow("Duplicate entity");
  });

  it("rejects duplicate query IDs", () => {
    const corpus = fixture();

    expect(() =>
      validateChallengeCorpus({
        ...corpus,
        queries: [...corpus.queries, corpus.queries[0]!],
      }),
    ).toThrow("Duplicate query");
  });

  it("rejects duplicate query texts", () => {
    const corpus = fixture();

    expect(() =>
      validateChallengeCorpus({
        ...corpus,
        queries: [
          ...corpus.queries,
          {
            ...corpus.queries[0]!,
            id: "duplicate",
          },
        ],
      }),
    ).toThrow("Duplicate query text");
  });

  it("rejects unknown relevant entities", () => {
    const corpus = fixture();

    expect(() =>
      validateChallengeCorpus({
        ...corpus,
        queries: [
          {
            ...corpus.queries[1]!,
            relevantEntityIds: ["unknown"],
          },
        ],
      }),
    ).toThrow("Unknown relevant entity");
  });

  it("rejects cross-group relevance", () => {
    const corpus = fixture();

    expect(() =>
      validateChallengeCorpus({
        ...corpus,
        queries: [
          {
            ...corpus.queries[1]!,
            relevantEntityIds: ["e1"],
          },
        ],
      }),
    ).toThrow("Cross-group relevance");
  });

  it("rejects negative queries with relevance", () => {
    const corpus = fixture();

    expect(() =>
      validateChallengeCorpus({
        ...corpus,
        queries: [
          {
            ...corpus.queries[2]!,
            relevantEntityIds: ["e3"],
          },
        ],
      }),
    ).toThrow("Negative query");
  });

  it("rejects positive queries without relevance", () => {
    const corpus = fixture();

    expect(() =>
      validateChallengeCorpus({
        ...corpus,
        queries: [
          {
            ...corpus.queries[1]!,
            relevantEntityIds: [],
          },
        ],
      }),
    ).toThrow("Positive query");
  });

  it("rejects ambiguous queries with one target", () => {
    const corpus = fixture();

    expect(() =>
      validateChallengeCorpus({
        ...corpus,
        queries: [
          {
            ...corpus.queries[0]!,
            relevantEntityIds: ["e1"],
          },
        ],
      }),
    ).toThrow("Ambiguous query");
  });
});

describe("Challenge split", () => {
  it("is deterministic", () => {
    expect(createChallengeSplit(fixture())).toEqual(createChallengeSplit(fixture()));
  });

  it("is independent of corpus order", () => {
    const corpus = fixture();

    expect(
      createChallengeSplit({
        entities: [...corpus.entities].reverse(),
        queries: [...corpus.queries].reverse(),
      }),
    ).toEqual(createChallengeSplit(corpus));
  });

  it("assigns every group exactly once", () => {
    const assignments = createChallengeSplit(fixture());

    expect(assignments).toHaveLength(2);

    expect(new Set(assignments.map((item) => item.leakageGroup)).size).toBe(2);
  });

  it("creates both splits", () => {
    const assignments = createChallengeSplit(fixture());

    expect(new Set(assignments.map((item) => item.split))).toEqual(
      new Set(["development", "held-out"]),
    );
  });

  it("rejects invalid ratios", () => {
    for (const ratio of [0, 1, -1, NaN, Infinity]) {
      expect(() => createChallengeSplit(fixture(), "seed", ratio)).toThrow(
        "Invalid held-out ratio",
      );
    }
  });
});

describe("Challenge dataset adapter", () => {
  const sources = [
    {
      id: "synthetic",
      description: "Synthetic unit-test fixture",
      license: "MIT",
    },
  ];

  it("builds the benchmark dataset", () => {
    const dataset = buildChallengeDataset(fixture(), sources);

    expect(dataset.version).toBe("0.2.0");
    expect(dataset.documents).toHaveLength(3);
    expect(dataset.queries).toHaveLength(3);
  });

  it("preserves original document text", () => {
    const dataset = buildChallengeDataset(fixture(), sources);

    expect(dataset.documents.map((item) => item.text)).toEqual(
      fixture().entities.map((item) => item.text),
    );
  });

  it("keeps related entities in the same split", () => {
    const dataset = buildChallengeDataset(fixture(), sources);

    const first = dataset.documents.find((item) => item.id === "e1");

    const second = dataset.documents.find((item) => item.id === "e2");

    expect(first?.split).toBe(second?.split);
  });

  it("keeps relevance within the query split", () => {
    const dataset = buildChallengeDataset(fixture(), sources);

    for (const query of dataset.queries) {
      for (const id of query.relevantDocumentIds) {
        const document = dataset.documents.find((item) => item.id === id);

        expect(document?.split).toBe(query.split);
      }
    }
  });
});
