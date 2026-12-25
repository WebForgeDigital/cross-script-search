import { describe, expect, it } from "vitest";

import { personGroups } from "../../research/datasets/challenge/corpus/person";
import { assembleCorpus } from "../../research/datasets/challenge/corpus/builder";
import { challengeSources } from "../../research/datasets/challenge/corpus/sources";
import { validateChallengeCorpus } from "../../research/datasets/challenge/validate";
import { buildChallengeDataset } from "../../research/datasets/challenge/build";

describe("Challenge person corpus", () => {
  const corpus = assembleCorpus(personGroups);

  it("contains twenty groups", () => {
    expect(personGroups).toHaveLength(20);
  });

  it("contains sixty documents", () => {
    expect(corpus.entities).toHaveLength(60);
  });

  it("contains 260 queries", () => {
    expect(corpus.queries).toHaveLength(260);
  });

  it("contains twenty hard negatives", () => {
    expect(corpus.queries.filter((q) => q.category === "hard-negative")).toHaveLength(20);
  });

  it("contains all three script groups", () => {
    expect(new Set(corpus.entities.map((e) => e.script))).toEqual(
      new Set(["Armenian", "Cyrillic", "Latin"]),
    );
  });

  it("passes corpus validation", () => {
    expect(() => validateChallengeCorpus(corpus)).not.toThrow();
  });

  it("builds a valid benchmark dataset", () => {
    const dataset = buildChallengeDataset(corpus, challengeSources);

    expect(dataset.documents).toHaveLength(60);
    expect(dataset.queries).toHaveLength(260);
  });

  it("keeps every related group within one split", () => {
    const dataset = buildChallengeDataset(corpus, challengeSources);

    for (const group of personGroups) {
      const splits = new Set(
        dataset.documents.filter((d) => d.entityGroup === group.id).map((d) => d.split),
      );

      expect(splits.size).toBe(1);
    }
  });
});
