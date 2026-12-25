import uFuzzy from "@leeoniya/ufuzzy";

import type { BenchmarkEngine, SearchResult } from "../types";

import { foldDiacritics, type TextNormalizer } from "./exact";

interface UFuzzyBaselineOptions {
  readonly name: string;
  readonly options?: uFuzzy.Options;
  readonly normalize?: TextNormalizer;
}

const unicodeOptions: uFuzzy.Options = {
  unicode: true,
  interSplit: "[^\\p{L}\\p{M}\\p{N}']+",
  intraSplit: "[\\p{Ll}][\\p{Lu}]",
  interBound: "[^\\p{L}\\p{M}\\p{N}]",
  intraBound: "[\\p{Ll}][\\p{Lu}]",
  intraChars: "[\\p{L}\\p{M}\\p{N}]",
};

const singleErrorOptions: uFuzzy.Options = {
  intraMode: 1,
  intraIns: 1,
  intraSub: 1,
  intraTrn: 1,
  intraDel: 1,
};

export function createUFuzzyEngine(options: UFuzzyBaselineOptions): BenchmarkEngine {
  const normalize = options.normalize ?? ((text: string) => text);

  const engine = new uFuzzy(options.options);

  let ids: string[] = [];
  let texts: string[] = [];

  return {
    name: options.name,

    build(documents) {
      ids = [];
      texts = [];

      for (const document of documents) {
        const text = normalize(document.text);

        if (!text.trim()) {
          continue;
        }

        ids.push(document.id);
        texts.push(text);
      }
    },

    search(query, limit): readonly SearchResult[] {
      if (limit <= 0 || texts.length === 0) {
        return [];
      }

      const prepared = normalize(query);

      if (!prepared.trim()) {
        return [];
      }

      const [indices, info, order] = engine.search(texts, prepared, 0, Number.POSITIVE_INFINITY);

      if (!indices) {
        return [];
      }

      const ranked =
        info && order
          ? order.map((position) => {
              const index = info.idx[position];

              if (index === undefined) {
                throw new Error("Invalid uFuzzy ranking position");
              }

              return index;
            })
          : indices;

      return ranked.slice(0, limit).map((index, position) => {
        const documentId = ids[index];

        if (documentId === undefined) {
          throw new Error("Invalid uFuzzy document index");
        }

        return {
          documentId,
          score: 1 / (position + 1),
        };
      });
    },
  };
}

export function createUFuzzyBaselines(): BenchmarkEngine[] {
  return [
    createUFuzzyEngine({
      name: "ufuzzy-default",
    }),

    createUFuzzyEngine({
      name: "ufuzzy-single-error",
      options: singleErrorOptions,
    }),

    createUFuzzyEngine({
      name: "ufuzzy-normalized",
      normalize: foldDiacritics,
      options: singleErrorOptions,
    }),

    createUFuzzyEngine({
      name: "ufuzzy-unicode",
      options: unicodeOptions,
    }),

    createUFuzzyEngine({
      name: "ufuzzy-unicode-single-error",
      options: {
        ...unicodeOptions,
        ...singleErrorOptions,
      },
    }),

    createUFuzzyEngine({
      name: "ufuzzy-unicode-normalized",
      normalize: foldDiacritics,
      options: {
        ...unicodeOptions,
        ...singleErrorOptions,
      },
    }),
  ];
}
