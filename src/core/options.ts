import type { LanguageProfile } from "../profiles/types";

export interface SearchConfig {
  readonly profiles?: readonly LanguageProfile[];

  readonly threshold?: number;

  readonly tokenFloor?: number;

  readonly prefixMatching?: boolean;

  readonly numericGuard?: boolean;

  readonly shortTolerance?: boolean;

  readonly extendedPhonetics?: boolean;
}

export interface ResolvedSearchConfig {
  readonly profiles: readonly LanguageProfile[];

  readonly threshold: number;

  readonly tokenFloor: number;

  readonly prefixMatching: boolean;

  readonly numericGuard: boolean;

  readonly shortTolerance: boolean;

  readonly extendedPhonetics: boolean;
}
