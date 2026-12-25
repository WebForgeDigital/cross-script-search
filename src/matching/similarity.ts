import type { PreparedText } from "../core/normalization";
import { editDistance } from "./edit-distance";

export function similarity(a: string, b: string): number {
  if (a === b) return 1;

  const length = Math.max(Array.from(a).length, Array.from(b).length);

  if (!length) return 0;

  return 1 - editDistance(a, b, true) / length;
}

export function isTokenPrefix(query: readonly string[], document: readonly string[]): boolean {
  return (
    query.length > 0 &&
    query.length < document.length &&
    query.every((token, i) => token === document[i])
  );
}

export function tokenSimilarity(q: PreparedText, d: PreparedText): number[] {
  if (q.tokens.length !== d.tokens.length) {
    return [];
  }

  return q.tokens.map((token, i) =>
    Math.max(
      similarity(token, d.tokens[i]!),
      similarity(q.phoneticTokens[i] ?? token, d.phoneticTokens[i] ?? d.tokens[i]!) * 0.98,
    ),
  );
}
