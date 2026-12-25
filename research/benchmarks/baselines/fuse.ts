import Fuse from "fuse.js";

import type { BenchmarkEngine, SearchResult } from "../types";

import { foldDiacritics, type TextNormalizer } from "./exact";

interface FuseDocument {
  readonly id: string;
  readonly text: string;
}

interface FuseBaselineOptions {
  readonly name: string;
  readonly threshold?: number;
  readonly normalize?: TextNormalizer;
  readonly ignoreLocation?: boolean;
}

export function createFuseEngine(options: FuseBaselineOptions): BenchmarkEngine {
  const normalize = options.normalize ?? ((text: string) => text);

  let index: Fuse<FuseDocument> | undefined;

  return {
    name: options.name,

    build(documents) {
      const prepared = documents.map((document) => ({
        id: document.id,
        text: normalize(document.text),
      }));

      index = new Fuse(prepared, {
        keys: ["text"],
        includeScore: true,
        ...(options.threshold !== undefined ? { threshold: options.threshold } : {}),
        ...(options.ignoreLocation !== undefined ? { ignoreLocation: options.ignoreLocation } : {}),
      });
    },

    search(query, limit): readonly SearchResult[] {
      if (!index || limit <= 0) {
        return [];
      }

      const prepared = normalize(query);

      if (!prepared.trim()) {
        return [];
      }

      return index.search(prepared, { limit }).map((result) => ({
        documentId: result.item.id,
        score: 1 - (result.score ?? 1),
      }));
    },
  };
}

export function createFuseBaselines(): BenchmarkEngine[] {
  return [
    createFuseEngine({
      name: "fuse-default",
    }),

    createFuseEngine({
      name: "fuse-strict",
      threshold: 0.3,
    }),

    createFuseEngine({
      name: "fuse-normalized",
      threshold: 0.3,
      normalize: foldDiacritics,
      ignoreLocation: true,
    }),
  ];
}
