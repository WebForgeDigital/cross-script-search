import MiniSearch from "minisearch";

import type { BenchmarkEngine, SearchResult } from "../types";

import { foldDiacritics, type TextNormalizer } from "./exact";

interface MiniSearchDocument {
  readonly id: string;
  readonly text: string;
}

interface MiniSearchBaselineOptions {
  readonly name: string;
  readonly fuzzy?: number;
  readonly normalize?: TextNormalizer;
}

export function createMiniSearchEngine(options: MiniSearchBaselineOptions): BenchmarkEngine {
  const normalize = options.normalize ?? ((text: string) => text);

  let index: MiniSearch<MiniSearchDocument> | undefined;

  return {
    name: options.name,

    build(documents) {
      index = new MiniSearch<MiniSearchDocument>({
        fields: ["text"],
        idField: "id",
      });

      index.addAll(
        documents.map((document) => ({
          id: document.id,
          text: normalize(document.text),
        })),
      );
    },

    search(query, limit): readonly SearchResult[] {
      if (!index || limit <= 0) {
        return [];
      }

      const prepared = normalize(query);

      if (!prepared.trim()) {
        return [];
      }

      return index
        .search(prepared, {
          ...(options.fuzzy !== undefined ? { fuzzy: options.fuzzy } : {}),
        })
        .slice(0, limit)
        .map((result) => ({
          documentId: String(result.id),
          score: result.score,
        }));
    },
  };
}

export function createMiniSearchBaselines(): BenchmarkEngine[] {
  return [
    createMiniSearchEngine({
      name: "minisearch-default",
    }),

    createMiniSearchEngine({
      name: "minisearch-fuzzy",
      fuzzy: 0.2,
    }),

    createMiniSearchEngine({
      name: "minisearch-normalized",
      fuzzy: 0.2,
      normalize: foldDiacritics,
    }),
  ];
}
