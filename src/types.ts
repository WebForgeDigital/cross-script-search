export interface SearchDocument {
  readonly id: string;
  readonly text: string;
}

export type MatchKind = "original" | "canonical" | "phonetic" | "prefix" | "fuzzy";

export interface SearchOptions {
  readonly limit?: number;
}

export interface SearchResult<T extends SearchDocument = SearchDocument> {
  readonly document: T;
  readonly score: number;
  readonly match: MatchKind;
}

export interface SearchEngine<T extends SearchDocument = SearchDocument> {
  readonly size: number;

  add(document: T): void;

  addAll(documents: readonly T[]): void;

  update(document: T): void;

  remove(id: string): boolean;

  clear(): void;

  search(query: string, options?: SearchOptions): readonly SearchResult<T>[];
}
