import type { ChallengeCorpus, ChallengeEntity, ChallengeQuery } from "../types";

export interface ChallengeGroup {
  readonly id: string;
  readonly entities: readonly Omit<ChallengeEntity, "leakageGroup">[];
  readonly queries: readonly Omit<ChallengeQuery, "leakageGroup">[];
}

export function assembleCorpus(groups: readonly ChallengeGroup[]): ChallengeCorpus {
  const groupIds = new Set<string>();
  const entities: ChallengeEntity[] = [];
  const queries: ChallengeQuery[] = [];

  for (const group of groups) {
    if (!group.id.trim()) {
      throw new Error("Missing group ID");
    }

    if (groupIds.has(group.id)) {
      throw new Error(`Duplicate group: ${group.id}`);
    }

    if (group.entities.length === 0 || group.queries.length === 0) {
      throw new Error(`Empty group: ${group.id}`);
    }

    groupIds.add(group.id);

    entities.push(
      ...group.entities.map((entity) => ({
        ...entity,
        leakageGroup: group.id,
      })),
    );

    queries.push(
      ...group.queries.map((query) => ({
        ...query,
        relevantEntityIds: [...query.relevantEntityIds],
        leakageGroup: group.id,
      })),
    );
  }

  return { entities, queries };
}
