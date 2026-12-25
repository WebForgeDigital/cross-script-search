import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { phoneticKey } from "../../src/core/phonetics";

import { canonicalize } from "../../src/core/canonicalize";

import { phoneticKey as reference } from "../../research/experimental/normalize";

import type { BenchmarkDataset } from "../../research/datasets/types";

describe("Phonetic normalization equivalence", () => {
  for (const path of [
    "research/datasets/frozen/dataset-v0.1.0.json",
    "research/datasets/frozen/challenge-v0.2.0.json",
  ]) {
    it(`matches reference for ${path}`, () => {
      const dataset = JSON.parse(readFileSync(path, "utf8")) as BenchmarkDataset;

      for (const record of [...dataset.documents, ...dataset.queries]) {
        expect(phoneticKey(canonicalize(record.text)), record.text).toBe(reference(record.text));
      }
    });
  }
});
