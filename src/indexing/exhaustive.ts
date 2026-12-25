import type { SearchDocument } from "../types";

import type { CandidateIndex, IndexedDocument } from "./types";

export function createExhaustiveIndex<T extends SearchDocument>(): CandidateIndex<T> {
  const entries = new Map<string, IndexedDocument<T>>();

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

      entries.set(id, entry);
    },

    remove(id) {
      return entries.delete(id);
    },

    clear() {
      entries.clear();
    },

    candidates() {
      return entries.values();
    },
  };
}
