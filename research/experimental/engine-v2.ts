import type { BenchmarkEngine, SearchDocument, SearchResult } from "../benchmarks/types";

import { editDistance } from "../benchmarks/baselines/edit-distance";

import { canonicalize, normalizeOriginal, phoneticKey } from "./normalize";

export interface V2Options {
  readonly name?: string;
  readonly threshold?: number;
  readonly tokenFloor?: number;
  readonly prefixMatching?: boolean;
  readonly extendedPhonetics?: boolean;
  readonly numericGuard?: boolean;
  readonly shortTolerance?: boolean;
}

interface Prepared {
  original: string;
  canonical: string;
  phonetic: string;
  tokens: string[];
  phoneticTokens: string[];
  numbers: string[];
}

function extendedKey(text: string): string {
  return phoneticKey(text)
    .replace(/yo/gu, "e")
    .replace(/io/gu, "e")
    .replace(/ey/gu, "e")
    .replace(/ay/gu, "ai")
    .replace(/iy/gu, "i")
    .replace(/ian\b/gu, "yan")
    .replace(/ks/gu, "x")
    .replace(/th/gu, "t")
    .replace(/c(?=[aeiou])/gu, "k")
    .replace(/c\b/gu, "ts");
}

function prepare(text: string, extended: boolean): Prepared {
  const canonical = canonicalize(text);

  const phonetic = extended ? extendedKey(text) : phoneticKey(text);

  return {
    original: normalizeOriginal(text),
    canonical,
    phonetic,
    tokens: canonical.split(" ").filter(Boolean),
    phoneticTokens: phonetic.split(" ").filter(Boolean),
    numbers: canonical.match(/\d+/gu) ?? [],
  };
}

function similarity(a: string, b: string): number {
  if (a === b) return 1;

  const length = Math.max(Array.from(a).length, Array.from(b).length);

  if (!length) return 0;

  return 1 - editDistance(a, b, true) / length;
}

function isTokenPrefix(query: string[], document: string[]): boolean {
  return (
    query.length > 0 &&
    query.length < document.length &&
    query.every((token, i) => token === document[i])
  );
}

function tokenSimilarity(q: Prepared, d: Prepared): number[] {
  if (q.tokens.length !== d.tokens.length) {
    return [];
  }

  return q.tokens.map((token, i) =>
    Math.max(
      similarity(token, d.tokens[i]!),
      similarity(q.phoneticTokens[i] ?? token, d.phoneticTokens[i] ?? d.tokens[i]!) * 0.98,
    ),
  );
}

export function createExperimentalV2(options: V2Options = {}): BenchmarkEngine {
  const threshold = options.threshold ?? 0.74;
  const tokenFloor = options.tokenFloor ?? 0.65;

  for (const value of [threshold, tokenFloor]) {
    if (!Number.isFinite(value) || value < 0 || value > 1) {
      throw new Error("Invalid matching threshold");
    }
  }

  let documents: {
    id: string;
    prepared: Prepared;
  }[] = [];

  return {
    name: options.name ?? "webforge-v2",

    build(input: readonly SearchDocument[]) {
      documents = input.map((document) => ({
        id: document.id,
        prepared: prepare(document.text, options.extendedPhonetics !== false),
      }));
    },

    search(query: string, limit: number): SearchResult[] {
      if (!query.trim() || limit <= 0) return [];

      const q = prepare(query, options.extendedPhonetics !== false);

      if (!q.canonical) return [];

      const results: SearchResult[] = [];

      for (const document of documents) {
        const d = document.prepared;

        if (!d.canonical) continue;

        if (
          options.numericGuard !== false &&
          q.numbers.length > 0 &&
          q.numbers.join("|") !== d.numbers.join("|")
        ) {
          continue;
        }

        if (q.original === d.original) {
          results.push({
            documentId: document.id,
            score: 1.3,
          });
          continue;
        }

        if (q.canonical === d.canonical) {
          results.push({
            documentId: document.id,
            score: 1.2,
          });
          continue;
        }

        if (q.phonetic === d.phonetic) {
          results.push({
            documentId: document.id,
            score: 1.1,
          });
          continue;
        }

        if (
          options.prefixMatching !== false &&
          q.canonical.length >= 4 &&
          isTokenPrefix(q.tokens, d.tokens)
        ) {
          results.push({
            documentId: document.id,
            score: 0.95,
          });
          continue;
        }

        const tokens = tokenSimilarity(q, d);

        if (
          q.tokens.length > 1 &&
          d.tokens.length > 1 &&
          (!tokens.length || tokens.some((score) => score < tokenFloor))
        ) {
          continue;
        }

        const wholeScore = Math.max(
          similarity(q.canonical, d.canonical),
          similarity(q.phonetic, d.phonetic) * 0.98,
        );

        const average = tokens.length
          ? tokens.reduce((a, b) => a + b, 0) / tokens.length
          : wholeScore;

        const minimum = tokens.length ? Math.min(...tokens) : wholeScore;

        let score = wholeScore * 0.55 + average * 0.3 + minimum * 0.15;

        if (
          options.shortTolerance !== false &&
          q.tokens.length === 1 &&
          d.tokens.length === 1 &&
          q.canonical.length >= 3 &&
          q.canonical.length <= 5 &&
          Math.abs(q.canonical.length - d.canonical.length) <= 1 &&
          q.canonical[0] === d.canonical[0] &&
          editDistance(q.canonical, d.canonical, true) <= 1
        ) {
          score = Math.max(score, 0.82);
        }

        if (score >= threshold) {
          results.push({
            documentId: document.id,
            score,
          });
        }
      }

      return results
        .sort((a, b) => b.score - a.score || a.documentId.localeCompare(b.documentId))
        .slice(0, limit);
    },
  };
}
