import type { SearchDocument } from "../types";
import type { PreparedText } from "../core/normalization";
import type { ResolvedSearchConfig } from "../core/options";
import type { CandidateIndex, IndexedDocument } from "./types";

type PostingMap = Map<string, Set<string>>;

interface Bucket<T extends SearchDocument> {
  readonly canonicalLength: number;
  readonly phoneticLength: number;
  readonly tokenCount: number;
  readonly entries: Map<string, IndexedDocument<T>>;
}

function length(text: string): number {
  return Array.from(text).length;
}

function numericKey(text: PreparedText): string {
  return JSON.stringify(text.numbers);
}

function bucketKey(text: PreparedText): string {
  return JSON.stringify([length(text.canonical), length(text.phonetic), text.tokens.length]);
}

function upperSimilarity(a: number, b: number): number {
  const max = Math.max(a, b);
  return max === 0 ? 1 : 1 - Math.abs(a - b) / max;
}

function addPosting(map: PostingMap, key: string, id: string): void {
  let ids = map.get(key);

  if (!ids) {
    ids = new Set();
    map.set(key, ids);
  }

  ids.add(id);
}

function removePosting(map: PostingMap, key: string, id: string): void {
  const ids = map.get(key);

  if (!ids) return;

  ids.delete(id);

  if (!ids.size) {
    map.delete(key);
  }
}

function* prefixes(tokens: readonly string[]): Iterable<string> {
  for (let i = 1; i < tokens.length; i++) {
    yield tokens.slice(0, i).join(" ");
  }
}

export function createOptimizedIndex<T extends SearchDocument>(
  config: ResolvedSearchConfig,
): CandidateIndex<T> {
  const entries = new Map<string, IndexedDocument<T>>();

  const original = new Map<string, Set<string>>();
  const canonical = new Map<string, Set<string>>();
  const phonetic = new Map<string, Set<string>>();
  const prefix = new Map<string, Set<string>>();

  const groups = new Map<string, Map<string, Bucket<T>>>();

  function* postings(text: PreparedText): Iterable<[PostingMap, string]> {
    yield [original, text.original];
    yield [canonical, text.canonical];
    yield [phonetic, text.phonetic];

    if (config.prefixMatching) {
      for (const key of prefixes(text.tokens)) {
        yield [prefix, key];
      }
    }
  }

  return {
    get size() {
      return entries.size;
    },

    add(entry) {
      const id = entry.document.id;

      if (!id.trim()) {
        throw new Error("Document ID must not be empty");
      }

      if (entries.has(id)) {
        throw new Error(`Duplicate document ID: ${id}`);
      }

      const numberKey = numericKey(entry.prepared);
      const key = bucketKey(entry.prepared);

      let group = groups.get(numberKey);

      if (!group) {
        group = new Map();
        groups.set(numberKey, group);
      }

      let bucket = group.get(key);

      if (!bucket) {
        bucket = {
          canonicalLength: length(entry.prepared.canonical),
          phoneticLength: length(entry.prepared.phonetic),
          tokenCount: entry.prepared.tokens.length,
          entries: new Map(),
        };

        group.set(key, bucket);
      }

      bucket.entries.set(id, entry);
      entries.set(id, entry);

      for (const [map, key] of postings(entry.prepared)) {
        addPosting(map, key, id);
      }
    },

    remove(id) {
      const entry = entries.get(id);

      if (!entry) return false;

      const numberKey = numericKey(entry.prepared);
      const key = bucketKey(entry.prepared);

      const group = groups.get(numberKey)!;
      const bucket = group.get(key)!;

      bucket.entries.delete(id);

      if (!bucket.entries.size) {
        group.delete(key);
      }

      if (!group.size) {
        groups.delete(numberKey);
      }

      for (const [map, key] of postings(entry.prepared)) {
        removePosting(map, key, id);
      }

      entries.delete(id);

      return true;
    },

    clear() {
      entries.clear();
      groups.clear();
      original.clear();
      canonical.clear();
      phonetic.clear();
      prefix.clear();
    },

    *candidates(query) {
      const yielded = new Set<string>();

      const restricted = config.numericGuard && query.numbers.length > 0;

      const numberKey = numericKey(query);

      const exactPostings = [
        original.get(query.original),
        canonical.get(query.canonical),
        phonetic.get(query.phonetic),
      ];

      if (config.prefixMatching && query.canonical.length >= 4) {
        exactPostings.push(prefix.get(query.tokens.join(" ")));
      }

      for (const ids of exactPostings) {
        if (!ids) continue;

        for (const id of ids) {
          if (yielded.has(id)) continue;

          const entry = entries.get(id)!;

          if (restricted && numericKey(entry.prepared) !== numberKey) {
            continue;
          }

          yielded.add(id);
          yield entry;
        }
      }

      const qCanonical = length(query.canonical);
      const qPhonetic = length(query.phonetic);
      const qTokens = query.tokens.length;

      const selectedGroups = restricted ? [groups.get(numberKey)] : groups.values();

      for (const group of selectedGroups) {
        if (!group) continue;

        for (const bucket of group.values()) {
          const dTokens = bucket.tokenCount;

          // The matcher rejects unequal multi-token counts
          // after exact and prefix matching.
          if (qTokens > 1 && dTokens > 1 && qTokens !== dTokens) {
            continue;
          }

          const wholeUpper = Math.max(
            upperSimilarity(qCanonical, bucket.canonicalLength),
            upperSimilarity(qPhonetic, bucket.phoneticLength) * 0.98,
          );

          // Unequal token counts produce no token scores.
          // Equal counts can contribute up to 45%.
          const fuzzyUpper = qTokens === dTokens ? 0.55 * wholeUpper + 0.45 : wholeUpper;

          const shortPossible =
            config.shortTolerance &&
            config.threshold <= 0.82 &&
            qTokens === 1 &&
            dTokens === 1 &&
            query.canonical.length >= 3 &&
            query.canonical.length <= 5 &&
            Math.abs(qCanonical - bucket.canonicalLength) <= 1;

          if (!shortPossible && fuzzyUpper + 1e-12 < config.threshold) {
            continue;
          }

          for (const entry of bucket.entries.values()) {
            const id = entry.document.id;

            if (yielded.has(id)) continue;

            yielded.add(id);
            yield entry;
          }
        }
      }
    },
  };
}
