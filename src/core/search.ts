import type { SearchDocument, SearchEngine, SearchResult, SearchOptions } from "../types";

import type { SearchConfig } from "./options";

import type { IndexedDocument } from "../indexing/types";

import { resolveConfig } from "./config";
import { createNormalizer } from "./prepare";
import { createMatcher } from "../matching/matcher";

import { createExhaustiveIndex } from "../indexing/exhaustive";
import { createOptimizedIndex } from "../indexing/optimized";

const MAX_TEXT_LENGTH = 1024;

export function createSearch<T extends SearchDocument = SearchDocument>(
  options: SearchConfig = {},
): SearchEngine<T> {
  const config = resolveConfig(options);

  const normalizer = createNormalizer(config);
  const matcher = createMatcher(config);

  const index =
    config.indexStrategy === "optimized"
      ? createOptimizedIndex<T>(config)
      : createExhaustiveIndex<T>();
  const ids = new Set<string>();

  function prepareDocument(document: T): IndexedDocument<T> {
    if (!document || typeof document.id !== "string" || !document.id.trim()) {
      throw new TypeError("Invalid document ID");
    }

    if (typeof document.text !== "string" || !document.text.trim()) {
      throw new TypeError("Invalid document text");
    }

    if (document.text.length > MAX_TEXT_LENGTH) {
      throw new RangeError("Document text is too long");
    }

    const snapshot = Object.freeze({
      ...document,
      id: document.id,
      text: document.text,
    }) as T;

    const prepared = normalizer.prepare(snapshot.text);

    for (const value of [prepared.original, prepared.canonical, prepared.phonetic]) {
      if (value.length > MAX_TEXT_LENGTH * 4) {
        throw new RangeError("Normalized document is too long");
      }
    }

    return {
      document: snapshot,
      prepared,
    };
  }

  function insert(entry: IndexedDocument<T>): void {
    index.add(entry);
    ids.add(entry.document.id);
  }

  return {
    get size() {
      return index.size;
    },

    add(document: T): void {
      const entry = prepareDocument(document);

      if (ids.has(entry.document.id)) {
        throw new Error(`Duplicate document ID: ${entry.document.id}`);
      }

      insert(entry);
    },

    addAll(documents: readonly T[]): void {
      if (!Array.isArray(documents)) {
        throw new TypeError("Documents must be an array");
      }

      const batch = new Set<string>();

      const entries = documents.map((document) => {
        const entry = prepareDocument(document);
        const id = entry.document.id;

        if (ids.has(id) || batch.has(id)) {
          throw new Error(`Duplicate document ID: ${id}`);
        }

        batch.add(id);

        return entry;
      });

      for (const entry of entries) {
        insert(entry);
      }
    },

    update(document: T): void {
      const entry = prepareDocument(document);
      const id = entry.document.id;

      if (!ids.has(id)) {
        throw new Error(`Unknown document ID: ${id}`);
      }

      index.remove(id);
      insert(entry);
    },

    remove(id: string): boolean {
      if (typeof id !== "string") {
        throw new TypeError("Invalid document ID");
      }

      const removed = index.remove(id);

      if (removed) {
        ids.delete(id);
      }

      return removed;
    },

    clear(): void {
      index.clear();
      ids.clear();
    },

    search(query: string, searchOptions: SearchOptions = {}): readonly SearchResult<T>[] {
      if (
        searchOptions === null ||
        typeof searchOptions !== "object" ||
        Array.isArray(searchOptions)
      ) {
        throw new TypeError("Invalid search options");
      }

      const limit = searchOptions.limit === undefined ? 10 : searchOptions.limit;

      if (!Number.isSafeInteger(limit) || limit < 0) {
        throw new RangeError("Invalid search limit");
      }

      if (typeof query !== "string") {
        throw new TypeError("Invalid search query");
      }

      if (query.length > MAX_TEXT_LENGTH) {
        throw new RangeError("Search query is too long");
      }

      if (!limit || !query.trim()) {
        return [];
      }

      const prepared = normalizer.prepare(query);

      for (const value of [prepared.original, prepared.canonical, prepared.phonetic]) {
        if (value.length > MAX_TEXT_LENGTH * 4) {
          throw new RangeError("Normalized query is too long");
        }
      }

      if (!prepared.canonical) {
        return [];
      }

      const results: SearchResult<T>[] = [];

      for (const entry of index.candidates(prepared)) {
        const evidence = matcher.match(prepared, entry.prepared);

        if (evidence) {
          results.push({
            document: entry.document,
            score: evidence.score,
            match: evidence.kind,
          });
        }
      }

      return results
        .sort(
          (a, b) =>
            b.score - a.score ||
            (a.document.id < b.document.id ? -1 : a.document.id > b.document.id ? 1 : 0),
        )
        .slice(0, limit);
    },
  };
}
