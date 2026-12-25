import type { BenchmarkEngine, SearchDocument, SearchResult } from "../types";

export type TextNormalizer = (text: string) => string;

export function normalizeUnicode(text: string): string {
  return text.normalize("NFKC").toLowerCase().trim().replace(/\s+/gu, " ");
}

export function foldDiacritics(text: string): string {
  return normalizeUnicode(text).normalize("NFD").replace(/\p{M}/gu, "").normalize("NFC");
}

export function createExactEngine(name: string, normalize: TextNormalizer): BenchmarkEngine {
  let index = new Map<string, SearchDocument[]>();

  return {
    name,

    build(documents) {
      index = new Map();

      for (const document of documents) {
        const key = normalize(document.text);

        if (!key) {
          continue;
        }

        const entries = index.get(key) ?? [];

        entries.push(document);

        index.set(key, entries);
      }
    },

    search(query, limit): readonly SearchResult[] {
      if (limit <= 0) {
        return [];
      }

      const key = normalize(query);

      if (!key) {
        return [];
      }

      return (index.get(key) ?? []).slice(0, limit).map((document) => ({
        documentId: document.id,
        score: 1,
      }));
    },
  };
}

export function createExactBaselines(): BenchmarkEngine[] {
  return [
    createExactEngine("exact-raw", (text) => text),
    createExactEngine("exact-unicode", normalizeUnicode),
    createExactEngine("exact-diacritic-folding", foldDiacritics),
  ];
}
