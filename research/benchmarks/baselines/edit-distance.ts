import type { BenchmarkEngine, SearchDocument, SearchResult } from "../types";

import { foldDiacritics, type TextNormalizer } from "./exact";

import { createTransliterationNormalizers } from "./transliteration";

export function editDistance(left: string, right: string, transpositions = false): number {
  const a = Array.from(left);
  const b = Array.from(right);

  const matrix = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0),
  );

  for (let i = 0; i <= a.length; i++) {
    matrix[i]![0] = i;
  }

  for (let j = 0; j <= b.length; j++) {
    matrix[0]![j] = j;
  }

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;

      let distance = Math.min(
        matrix[i - 1]![j]! + 1,
        matrix[i]![j - 1]! + 1,
        matrix[i - 1]![j - 1]! + cost,
      );

      if (transpositions && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        distance = Math.min(distance, matrix[i - 2]![j - 2]! + 1);
      }

      matrix[i]![j] = distance;
    }
  }

  return matrix[a.length]![b.length]!;
}

type DistancePolicy = "one-edit" | "relative" | "adaptive";

interface DistanceOptions {
  readonly name: string;
  readonly normalize: TextNormalizer;
  readonly transpositions: boolean;
  readonly policy: DistancePolicy;
}

function accepts(distance: number, length: number, policy: DistancePolicy): boolean {
  if (policy === "one-edit") {
    return distance <= 1;
  }

  if (policy === "relative") {
    return distance / length <= 0.25;
  }

  const maximum = length <= 2 ? 0 : length <= 5 ? 1 : length <= 9 ? 2 : 3;

  return distance <= maximum;
}

export function createEditDistanceEngine(options: DistanceOptions): BenchmarkEngine {
  let documents: SearchDocument[] = [];

  return {
    name: options.name,

    build(input) {
      documents = input
        .map((document) => ({
          id: document.id,
          text: options.normalize(document.text),
        }))
        .filter((document) => document.text.length > 0);
    },

    search(query, limit): readonly SearchResult[] {
      const prepared = options.normalize(query);

      if (!prepared || limit <= 0) {
        return [];
      }

      const results: SearchResult[] = [];

      for (const document of documents) {
        const length = Math.max(Array.from(prepared).length, Array.from(document.text).length);

        const distance = editDistance(prepared, document.text, options.transpositions);

        if (accepts(distance, length, options.policy)) {
          results.push({
            documentId: document.id,
            score: 1 - distance / length,
          });
        }
      }

      return results
        .sort((a, b) => b.score - a.score || a.documentId.localeCompare(b.documentId))
        .slice(0, limit);
    },
  };
}

export function createEditDistanceBaselines(): BenchmarkEngine[] {
  const representations = [
    {
      name: "original",
      normalize: foldDiacritics,
    },
    ...createTransliterationNormalizers(),
  ];

  return representations.flatMap(({ name, normalize }) => [
    createEditDistanceEngine({
      name: `${name}+levenshtein-one-edit`,
      normalize,
      transpositions: false,
      policy: "one-edit",
    }),

    createEditDistanceEngine({
      name: `${name}+levenshtein-relative`,
      normalize,
      transpositions: false,
      policy: "relative",
    }),

    createEditDistanceEngine({
      name: `${name}+osa-relative`,
      normalize,
      transpositions: true,
      policy: "relative",
    }),

    createEditDistanceEngine({
      name: `${name}+osa-adaptive`,
      normalize,
      transpositions: true,
      policy: "adaptive",
    }),
  ]);
}
