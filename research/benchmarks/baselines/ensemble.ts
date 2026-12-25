import type { BenchmarkEngine, SearchDocument, SearchResult } from "../types";

import { foldDiacritics, type TextNormalizer } from "./exact";

import { createFuseEngine } from "./fuse";
import { createMiniSearchEngine } from "./minisearch";

import { createTransliterationNormalizers } from "./transliteration";

export function createEnsembleEngine(
  name: string,
  engines: readonly BenchmarkEngine[],
): BenchmarkEngine {
  if (engines.length === 0) {
    throw new Error("Ensemble requires at least one engine");
  }

  let ready = false;

  return {
    name,

    async build(documents: readonly SearchDocument[]) {
      ready = false;

      for (const engine of engines) {
        await engine.build(documents.map((document) => ({ ...document })));
      }

      ready = true;
    },

    async search(query: string, limit: number): Promise<readonly SearchResult[]> {
      if (!ready || !query.trim() || limit <= 0) {
        return [];
      }

      const scores = new Map<string, number>();

      const candidateLimit = Math.max(limit, 20);
      const rankConstant = 60;

      for (const engine of engines) {
        const results = await engine.search(query, candidateLimit);

        const seen = new Set<string>();

        results.forEach((result, index) => {
          if (seen.has(result.documentId)) {
            return;
          }

          seen.add(result.documentId);

          const contribution = 1 / (rankConstant + index + 1);

          scores.set(result.documentId, (scores.get(result.documentId) ?? 0) + contribution);
        });
      }

      return [...scores.entries()]
        .map(([documentId, score]) => ({
          documentId,
          score,
        }))
        .sort((a, b) => b.score - a.score || a.documentId.localeCompare(b.documentId))
        .slice(0, limit);
    },
  };
}

type Family = "fuse" | "minisearch";

interface Representation {
  readonly name: string;
  readonly normalize: TextNormalizer;
}

function createEngine(family: Family, representation: Representation): BenchmarkEngine {
  const name = `${representation.name}+${family}`;
  const normalize = representation.normalize;

  if (family === "fuse") {
    return createFuseEngine({
      name,
      normalize,
      threshold: 0.3,
      ignoreLocation: true,
    });
  }

  return createMiniSearchEngine({
    name,
    normalize,
    fuzzy: 0.2,
  });
}

export function createEnsembleBaselines(): BenchmarkEngine[] {
  const original: Representation = {
    name: "original",
    normalize: foldDiacritics,
  };

  const transliterators = createTransliterationNormalizers();

  const families: Family[] = ["fuse", "minisearch"];

  return families.flatMap((family) => {
    const combine = (name: string, representations: readonly Representation[]) =>
      createEnsembleEngine(
        `${name}+${family}+rrf`,
        representations.map((representation) => createEngine(family, representation)),
      );

    return [
      ...transliterators.map((item) => combine(`original+${item.name}`, [original, item])),

      combine("multi-transliteration", transliterators),

      combine("original+multi-transliteration", [original, ...transliterators]),
    ];
  });
}
