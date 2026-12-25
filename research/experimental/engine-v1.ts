import type { BenchmarkEngine, SearchDocument, SearchResult } from "../benchmarks/types";

import { editDistance } from "../benchmarks/baselines/edit-distance";

import { normalizeOriginal, canonicalize, phoneticKey } from "./normalize";

interface Prepared {
  original: string;
  canonical: string;
  phonetic: string;
  tokens: string[];
  numbers: string[];
}

interface Indexed {
  id: string;
  prepared: Prepared;
}

export interface ExperimentalOptions {
  readonly name?: string;
  readonly phonetic?: boolean;
  readonly tokenMatching?: boolean;
  readonly numericGuard?: boolean;
  readonly exactPriority?: boolean;
  readonly threshold?: number;
}

function prepare(text: string): Prepared {
  const canonical = canonicalize(text);

  return {
    original: normalizeOriginal(text),
    canonical,
    phonetic: phoneticKey(text),
    tokens: canonical.split(" ").filter(Boolean),
    numbers: canonical.match(/\d+/gu) ?? [],
  };
}

function similarity(a: string, b: string): number {
  if (a === b) return 1;

  const length = Math.max(Array.from(a).length, Array.from(b).length);

  if (!length) return 0;

  return 1 - editDistance(a, b, true) / length;
}

function tokenScore(a: string[], b: string[]): number {
  if (!a.length || !b.length) return 0;

  if (a.length !== b.length) return 0;

  const scores = a.map((token, index) => similarity(token, b[index]!));

  if (scores.some((score) => score < 0.5)) return 0;

  return scores.reduce((sum, score) => sum + score, 0) / scores.length;
}

export function createExperimentalEngine(options: ExperimentalOptions = {}): BenchmarkEngine {
  let documents: Indexed[] = [];

  const threshold = options.threshold ?? 0.76;

  if (!Number.isFinite(threshold) || threshold < 0 || threshold > 1) {
    throw new Error("Invalid similarity threshold");
  }

  return {
    name: options.name ?? "webforge-experimental",

    build(input: readonly SearchDocument[]) {
      documents = input.map((document) => ({
        id: document.id,
        prepared: prepare(document.text),
      }));
    },

    search(query: string, limit: number): SearchResult[] {
      if (!query.trim() || limit <= 0) return [];

      const q = prepare(query);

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
            score: options.exactPriority === false ? 1 : 1.2,
          });
          continue;
        }

        if (q.canonical === d.canonical) {
          results.push({
            documentId: document.id,
            score: options.exactPriority === false ? 1 : 1.1,
          });
          continue;
        }

        let score = similarity(q.canonical, d.canonical);

        if (options.phonetic !== false) {
          score = Math.max(score, similarity(q.phonetic, d.phonetic) * 0.97);
        }

        if (options.tokenMatching !== false) {
          score = Math.max(score, tokenScore(q.tokens, d.tokens) * 0.98);
        }

        const shortQuery = q.canonical.length <= 4;

        const required = shortQuery ? Math.max(threshold, 0.8) : threshold;

        if (score >= required) {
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
