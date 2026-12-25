import type { ChallengeCorpus } from "./types";

export function validateChallengeCorpus(corpus: ChallengeCorpus): void {
  if (corpus.entities.length === 0 || corpus.queries.length === 0) {
    throw new Error("Challenge corpus must not be empty");
  }

  const entities = new Map<string, ChallengeCorpus["entities"][number]>();

  const groups = new Set<string>();
  const queryIds = new Set<string>();
  const queryTexts = new Set<string>();

  for (const entity of corpus.entities) {
    if (
      !entity.id.trim() ||
      !entity.text.trim() ||
      !entity.sourceId.trim() ||
      !entity.leakageGroup.trim()
    ) {
      throw new Error("Incomplete entity");
    }

    if (entities.has(entity.id)) {
      throw new Error(`Duplicate entity: ${entity.id}`);
    }

    entities.set(entity.id, entity);
    groups.add(entity.leakageGroup);
  }

  for (const query of corpus.queries) {
    if (
      !query.id.trim() ||
      !query.text.trim() ||
      !query.sourceId.trim() ||
      !query.leakageGroup.trim()
    ) {
      throw new Error("Incomplete query");
    }

    if (queryIds.has(query.id)) {
      throw new Error(`Duplicate query: ${query.id}`);
    }

    queryIds.add(query.id);

    const text = query.text.normalize("NFKC").trim().replace(/\s+/gu, " ");

    if (queryTexts.has(text)) {
      throw new Error(`Duplicate query text: ${text}`);
    }

    queryTexts.add(text);

    if (!groups.has(query.leakageGroup)) {
      throw new Error(`Unknown leakage group: ${query.leakageGroup}`);
    }

    const negative = query.category === "hard-negative" || query.category === "no-match";

    if (negative && query.relevantEntityIds.length !== 0) {
      throw new Error("Negative query has relevant entities");
    }

    if (!negative && query.relevantEntityIds.length === 0) {
      throw new Error("Positive query has no relevant entities");
    }

    const relevant = new Set(query.relevantEntityIds);

    if (relevant.size !== query.relevantEntityIds.length) {
      throw new Error("Duplicate relevance labels");
    }

    if (query.category === "ambiguous" && relevant.size < 2) {
      throw new Error("Ambiguous query requires multiple relevant entities");
    }

    for (const id of relevant) {
      const entity = entities.get(id);

      if (!entity) {
        throw new Error(`Unknown relevant entity: ${id}`);
      }

      if (entity.leakageGroup !== query.leakageGroup) {
        throw new Error(`Cross-group relevance: ${query.id} -> ${id}`);
      }
    }
  }
}
