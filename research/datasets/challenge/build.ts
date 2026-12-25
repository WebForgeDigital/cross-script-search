import type { BenchmarkDataset, DatasetSource } from "../types";

import type { ChallengeCorpus } from "./types";

import { validateDataset } from "../validate";
import { validateChallengeCorpus } from "./validate";
import { createChallengeSplit } from "./split";

export function buildChallengeDataset(
  corpus: ChallengeCorpus,
  sources: readonly DatasetSource[],
): BenchmarkDataset {
  validateChallengeCorpus(corpus);

  const assignments = createChallengeSplit(corpus);

  const splits = new Map(assignments.map((item) => [item.leakageGroup, item.split]));

  function getSplit(group: string) {
    const split = splits.get(group);

    if (!split) {
      throw new Error(`Missing split: ${group}`);
    }

    return split;
  }

  const dataset: BenchmarkDataset = {
    version: "0.2.0",

    sources: [...sources],

    documents: corpus.entities.map((entity) => ({
      id: entity.id,
      entityGroup: entity.leakageGroup,
      text: entity.text,
      language: entity.language,
      script: entity.script,
      category: entity.category,
      sourceId: entity.sourceId,
      split: getSplit(entity.leakageGroup),
    })),

    queries: corpus.queries.map((query) => ({
      id: query.id,
      text: query.text,
      language: query.language,
      category: query.category,
      relevantDocumentIds: [...query.relevantEntityIds],
      sourceId: query.sourceId,
      split: getSplit(query.leakageGroup),
    })),
  };

  validateDataset(dataset);

  return dataset;
}
