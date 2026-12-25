import { Index, type IndexOptions } from "flexsearch";

import type { BenchmarkEngine, SearchResult } from "../types";

import { foldDiacritics, type TextNormalizer } from "./exact";

interface FlexSearchBaselineOptions {
  readonly name: string;
  readonly indexOptions?: IndexOptions;
  readonly normalize?: TextNormalizer;
}

export function createFlexSearchEngine(options: FlexSearchBaselineOptions): BenchmarkEngine {
  const normalize = options.normalize ?? ((text: string) => text);

  let index: Index | undefined;

  return {
    name: options.name,

    build(documents) {
      index = new Index(options.indexOptions);

      for (const document of documents) {
        const text = normalize(document.text);

        if (text.trim()) {
          index.add(document.id, text);
        }
      }
    },

    search(query, limit): readonly SearchResult[] {
      if (!index || limit <= 0) {
        return [];
      }

      const prepared = normalize(query);

      if (!prepared.trim()) {
        return [];
      }

      const results = index.search(prepared, {
        limit,
      });

      return results.slice(0, limit).map((id, position) => ({
        documentId: String(id),
        score: 1 / (position + 1),
      }));
    },
  };
}

export function createFlexSearchBaselines(): BenchmarkEngine[] {
  return [
    createFlexSearchEngine({
      name: "flexsearch-default",
    }),

    createFlexSearchEngine({
      name: "flexsearch-strict",
      indexOptions: {
        tokenize: "strict",
      },
    }),

    createFlexSearchEngine({
      name: "flexsearch-forward",
      indexOptions: {
        tokenize: "forward",
      },
    }),

    createFlexSearchEngine({
      name: "flexsearch-full",
      indexOptions: {
        tokenize: "full",
      },
    }),

    createFlexSearchEngine({
      name: "flexsearch-tolerant",
      indexOptions: {
        tokenize: "tolerant",
      },
    }),

    createFlexSearchEngine({
      name: "flexsearch-normalized",
      normalize: foldDiacritics,
      indexOptions: {
        tokenize: "strict",
      },
    }),

    createFlexSearchEngine({
      name: "flexsearch-latin-advanced",
      indexOptions: {
        tokenize: "strict",
        encoder: "LatinAdvanced",
      },
    }),

    createFlexSearchEngine({
      name: "flexsearch-latin-soundex",
      indexOptions: {
        tokenize: "strict",
        encoder: "LatinSoundex",
      },
    }),
  ];
}
