import type { PreparedText } from "../core/normalization";
import type { MatchKind } from "../types";

export interface MatchEvidence {
  readonly score: number;

  readonly kind: MatchKind;
}

export interface Matcher {
  match(query: PreparedText, document: PreparedText): MatchEvidence | null;
}
