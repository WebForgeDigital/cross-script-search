export type Language = "hy" | "ru" | "en";

export type Script = "Armenian" | "Cyrillic" | "Latin" | "Mixed";

export type DatasetSplit = "development" | "held-out";

export type EntityCategory =
  "person" | "city" | "street" | "business" | "product" | "landmark" | "general";

export type QueryCategory =
  | "original-script"
  | "cross-script"
  | "alternative-romanization"
  | "mixed-script"
  | "typographical-error"
  | "diacritic"
  | "ambiguous"
  | "hard-negative"
  | "no-match";

export interface DatasetSource {
  readonly id: string;
  readonly description: string;
  readonly license: string;
  readonly url?: string;
}

export interface BenchmarkDocument {
  readonly id: string;
  readonly entityGroup: string;
  readonly text: string;
  readonly language: Language;
  readonly script: Script;
  readonly category: EntityCategory;
  readonly split: DatasetSplit;
  readonly sourceId: string;
}

export interface BenchmarkQuery {
  readonly id: string;
  readonly text: string;
  readonly language: Language;
  readonly category: QueryCategory;
  readonly split: DatasetSplit;
  readonly relevantDocumentIds: readonly string[];
  readonly sourceId: string;
}

export interface BenchmarkDataset {
  readonly version: string;
  readonly sources: readonly DatasetSource[];
  readonly documents: readonly BenchmarkDocument[];
  readonly queries: readonly BenchmarkQuery[];
}
