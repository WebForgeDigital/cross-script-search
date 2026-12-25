import type { DatasetSplit, EntityCategory, Language, QueryCategory, Script } from "../types";

export interface ChallengeEntity {
  readonly id: string;
  readonly text: string;
  readonly language: Language;
  readonly script: Script;
  readonly category: EntityCategory;
  readonly sourceId: string;
  readonly leakageGroup: string;
}

export interface ChallengeQuery {
  readonly id: string;
  readonly text: string;
  readonly language: Language;
  readonly category: QueryCategory;
  readonly relevantEntityIds: readonly string[];
  readonly leakageGroup: string;
  readonly sourceId: string;
}

export interface ChallengeCorpus {
  readonly entities: readonly ChallengeEntity[];
  readonly queries: readonly ChallengeQuery[];
}

export interface ChallengeSplitAssignment {
  readonly leakageGroup: string;
  readonly split: DatasetSplit;
}
