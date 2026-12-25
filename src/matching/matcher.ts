import type { ResolvedSearchConfig } from "../core/options";

import type { Matcher } from "./types";

import { similarity, isTokenPrefix, tokenSimilarity } from "./similarity";

import { editDistance } from "./edit-distance";

export function createMatcher(config: ResolvedSearchConfig): Matcher {
  return {
    match(q, d) {
      if (!q.canonical || !d.canonical) {
        return null;
      }

      if (
        config.numericGuard &&
        q.numbers.length > 0 &&
        q.numbers.join("|") !== d.numbers.join("|")
      ) {
        return null;
      }

      if (q.original === d.original) {
        return {
          score: 1.3,
          kind: "original",
        };
      }

      if (q.canonical === d.canonical) {
        return {
          score: 1.2,
          kind: "canonical",
        };
      }

      if (q.phonetic === d.phonetic) {
        return {
          score: 1.1,
          kind: "phonetic",
        };
      }

      if (config.prefixMatching && q.canonical.length >= 4 && isTokenPrefix(q.tokens, d.tokens)) {
        return {
          score: 0.95,
          kind: "prefix",
        };
      }

      const tokens = tokenSimilarity(q, d);

      if (
        q.tokens.length > 1 &&
        d.tokens.length > 1 &&
        (!tokens.length || tokens.some((score) => score < config.tokenFloor))
      ) {
        return null;
      }

      const wholeScore = Math.max(
        similarity(q.canonical, d.canonical),
        similarity(q.phonetic, d.phonetic) * 0.98,
      );

      const average = tokens.length
        ? tokens.reduce((a, b) => a + b, 0) / tokens.length
        : wholeScore;

      const minimum = tokens.length ? Math.min(...tokens) : wholeScore;

      let score = wholeScore * 0.55 + average * 0.3 + minimum * 0.15;

      if (
        config.shortTolerance &&
        q.tokens.length === 1 &&
        d.tokens.length === 1 &&
        q.canonical.length >= 3 &&
        q.canonical.length <= 5 &&
        Math.abs(q.canonical.length - d.canonical.length) <= 1 &&
        q.canonical[0] === d.canonical[0] &&
        editDistance(q.canonical, d.canonical, true) <= 1
      ) {
        score = Math.max(score, 0.82);
      }

      return score >= config.threshold ? { score, kind: "fuzzy" } : null;
    },
  };
}
