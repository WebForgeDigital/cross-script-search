import { createRequire } from "node:module";

import { transliterate } from "transliteration";
import anyAscii from "any-ascii";

import type { BenchmarkEngine } from "../types";

import { createExactEngine, normalizeUnicode, type TextNormalizer } from "./exact";

import { createFuseEngine } from "./fuse";
import { createMiniSearchEngine } from "./minisearch";
import { createFlexSearchEngine } from "./flexsearch";
import { createUFuzzyEngine } from "./ufuzzy";
import { createOramaEngine } from "./orama";

const require = createRequire(import.meta.url);

const unidecodeExport: unknown = require("unidecode");

if (typeof unidecodeExport !== "function") {
  throw new Error("Invalid Unidecode export");
}

const unidecode = unidecodeExport as (text: string) => string;

export interface TransliterationNormalizer {
  readonly name: string;
  readonly normalize: TextNormalizer;
}

function createNormalizer(convert: (text: string) => string): TextNormalizer {
  return (text) => {
    if (!text.trim()) {
      return "";
    }

    return normalizeUnicode(convert(text.normalize("NFKC")));
  };
}

export function createTransliterationNormalizers(): TransliterationNormalizer[] {
  return [
    {
      name: "transliteration",
      normalize: createNormalizer((text) => transliterate(text)),
    },
    {
      name: "any-ascii",
      normalize: createNormalizer(anyAscii),
    },
    {
      name: "unidecode",
      normalize: createNormalizer(unidecode),
    },
  ];
}

export function createTransliterationBaselines(): BenchmarkEngine[] {
  return createTransliterationNormalizers().flatMap(({ name, normalize }) => [
    createExactEngine(`${name}+exact`, normalize),

    createFuseEngine({
      name: `${name}+fuse`,
      normalize,
      threshold: 0.3,
      ignoreLocation: true,
    }),

    createMiniSearchEngine({
      name: `${name}+minisearch`,
      normalize,
      fuzzy: 0.2,
    }),

    createFlexSearchEngine({
      name: `${name}+flexsearch`,
      normalize,
      indexOptions: {
        tokenize: "tolerant",
      },
    }),

    createUFuzzyEngine({
      name: `${name}+ufuzzy`,
      normalize,
      options: {
        intraMode: 1,
        intraIns: 1,
        intraSub: 1,
        intraTrn: 1,
        intraDel: 1,
      },
    }),

    createOramaEngine({
      name: `${name}+orama`,
      normalize,
      unicode: true,
      tolerance: 2,
    }),
  ]);
}
