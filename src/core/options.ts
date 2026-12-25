import type { LanguageProfile } from "../profiles/types";

export type IndexStrategy = "exhaustive" | "optimized";

export interface SearchConfig {
  readonly indexStrategy?: IndexStrategy;
  readonly profiles?: readonly LanguageProfile[];

  readonly threshold?: number;

  readonly tokenFloor?: number;

  readonly prefixMatching?: boolean;

  readonly numericGuard?: boolean;

  readonly shortTolerance?: boolean;

  readonly extendedPhonetics?: boolean;
}

export interface ResolvedSearchConfig {
  readonly indexStrategy: IndexStrategy;
  readonly profiles: readonly LanguageProfile[];

  readonly threshold: number;

  readonly tokenFloor: number;

  readonly prefixMatching: boolean;

  readonly numericGuard: boolean;

  readonly shortTolerance: boolean;

  readonly extendedPhonetics: boolean;
}
