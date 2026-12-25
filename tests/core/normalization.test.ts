import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { normalizeOriginal } from "../../src/core/unicode";

import { canonicalize } from "../../src/core/canonicalize";

import {
  normalizeOriginal as referenceNormalize,
  canonicalize as referenceCanonicalize,
} from "../../research/experimental/normalize";

import type { BenchmarkDataset } from "../../research/datasets/types";

describe("Unicode normalization", () => {
  it.each([
    ["Córdoba", "cordoba"],
    ["München", "munchen"],
    ["  HELLO   WORLD  ", "hello world"],
    ["Ｆｏｏ", "foo"],
    ["O’Connor", "oconnor"],
    ["", ""],
    ["---", ""],
  ])("normalizes %s", (input, expected) => {
    expect(normalizeOriginal(input)).toBe(expected);
  });
});

describe("Canonical representation", () => {
  it.each([
    ["Երևան", "yerevan"],
    ["Գյումրի", "gyumri"],
    ["Москва", "moskva"],
    ["Семён", "semyon"],
    ["Елена", "yelena"],
    ["Córdoba", "cordoba"],
    ["Mосква", "moskva"],
    ["Երևան Москва", "yerevan moskva"],
  ])("canonicalizes %s", (input, expected) => {
    expect(canonicalize(input)).toBe(expected);
  });
});

describe("Frozen research equivalence", () => {
  const paths = [
    "research/datasets/frozen/dataset-v0.1.0.json",
    "research/datasets/frozen/challenge-v0.2.0.json",
  ];

  for (const path of paths) {
    it(`preserves normalization: ${path}`, () => {
      const dataset = JSON.parse(readFileSync(path, "utf8")) as BenchmarkDataset;

      const records = [...dataset.documents, ...dataset.queries];

      expect(records.length).toBeGreaterThan(0);

      for (const record of records) {
        expect(normalizeOriginal(record.text), record.text).toBe(referenceNormalize(record.text));

        expect(canonicalize(record.text), record.text).toBe(referenceCanonicalize(record.text));
      }
    });
  }
});
