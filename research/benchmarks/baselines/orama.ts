import { create, insert, search } from "@orama/orama";

import type { BenchmarkEngine, SearchResult } from "../types";

import { foldDiacritics, type TextNormalizer } from "./exact";

interface OramaBaselineOptions {
  readonly name: string;
  readonly exact?: boolean;
  readonly tolerance?: number;
  readonly normalize?: TextNormalizer;
  readonly language?: "english" | "russian" | "armenian";
  readonly unicode?: boolean;
}

export function tokenizeUnicode(raw: string): string[] {
  return [
    ...new Set(
      raw
        .normalize("NFKC")
        .toLowerCase()
        .match(/[\p{L}\p{M}\p{N}]+/gu) ?? [],
    ),
  ];
}

async function createDatabase(language: "english" | "russian" | "armenian", unicode: boolean) {
  return create({
    schema: {
      id: "string",
      text: "string",
    },
    ...(unicode
      ? {
          components: {
            tokenizer: {
              language,
              normalizationCache: new Map<string, string>(),
              tokenize: tokenizeUnicode,
            },
          },
        }
      : { language }),
  });
}

export function createOramaEngine(options: OramaBaselineOptions): BenchmarkEngine {
  const normalize = options.normalize ?? ((text: string) => text);

  let database: Awaited<ReturnType<typeof createDatabase>> | undefined;

  return {
    name: options.name,

    async build(documents) {
      database = await createDatabase(options.language ?? "english", options.unicode ?? false);

      for (const document of documents) {
        const text = normalize(document.text);

        if (!text.trim()) {
          continue;
        }

        await insert(database, {
          id: document.id,
          text,
        });
      }
    },

    async search(query, limit): Promise<readonly SearchResult[]> {
      if (!database || limit <= 0) {
        return [];
      }

      const prepared = normalize(query);

      if (!prepared.trim()) {
        return [];
      }

      const results = await search(database, {
        term: prepared,
        properties: ["text"],
        limit,
        ...(options.exact !== undefined ? { exact: options.exact } : {}),
        ...(options.tolerance !== undefined ? { tolerance: options.tolerance } : {}),
      });

      return results.hits.slice(0, limit).map((hit) => ({
        documentId: String(hit.document.id),
        score: hit.score,
      }));
    },
  };
}

export function createOramaBaselines(): BenchmarkEngine[] {
  return [
    createOramaEngine({
      name: "orama-default",
    }),

    createOramaEngine({
      name: "orama-exact",
      exact: true,
    }),

    createOramaEngine({
      name: "orama-tolerance-1",
      tolerance: 1,
    }),

    createOramaEngine({
      name: "orama-tolerance-2",
      tolerance: 2,
    }),

    createOramaEngine({
      name: "orama-normalized",
      tolerance: 1,
      normalize: foldDiacritics,
    }),

    createOramaEngine({
      name: "orama-russian",
      language: "russian",
      tolerance: 1,
    }),

    createOramaEngine({
      name: "orama-armenian",
      language: "armenian",
      tolerance: 1,
    }),

    createOramaEngine({
      name: "orama-unicode",
      unicode: true,
    }),

    createOramaEngine({
      name: "orama-unicode-exact",
      unicode: true,
      exact: true,
    }),

    createOramaEngine({
      name: "orama-unicode-tolerance-1",
      unicode: true,
      tolerance: 1,
    }),

    createOramaEngine({
      name: "orama-unicode-tolerance-2",
      unicode: true,
      tolerance: 2,
    }),

    createOramaEngine({
      name: "orama-unicode-normalized",
      unicode: true,
      tolerance: 1,
      normalize: foldDiacritics,
    }),
  ];
}
