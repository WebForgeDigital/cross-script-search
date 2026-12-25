import type { PreparedText } from "../core/normalization";
import type { SearchDocument } from "../types";

export interface IndexedDocument<T extends SearchDocument = SearchDocument> {
  readonly document: T;

  readonly prepared: PreparedText;
}

export interface CandidateIndex<T extends SearchDocument = SearchDocument> {
  readonly size: number;

  add(entry: IndexedDocument<T>): void;

  remove(id: string): boolean;

  clear(): void;

  candidates(query: PreparedText): Iterable<IndexedDocument<T>>;
}
