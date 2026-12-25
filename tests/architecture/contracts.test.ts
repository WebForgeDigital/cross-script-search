import { describe, expectTypeOf, it } from "vitest";

import type {
  SearchDocument,
  SearchEngine,
  SearchResult,
  SearchConfig,
  LanguageProfile,
} from "../../src/index";

import type { CandidateIndex } from "../../src/indexing/types";

import type { Matcher } from "../../src/matching/types";

import type { PreparedText } from "../../src/core/normalization";

interface Product extends SearchDocument {
  readonly price: number;
}

describe("Public architecture contracts", () => {
  it("preserves custom document types", () => {
    expectTypeOf<SearchResult<Product>["document"]>().toEqualTypeOf<Product>();
  });

  it("preserves generic search results", () => {
    expectTypeOf<ReturnType<SearchEngine<Product>["search"]>>().toEqualTypeOf<
      readonly SearchResult<Product>[]
    >();
  });

  it("supports custom language profiles", () => {
    expectTypeOf<SearchConfig["profiles"]>().toEqualTypeOf<
      readonly LanguageProfile[] | undefined
    >();
  });

  it("defines synchronous mutation", () => {
    expectTypeOf<ReturnType<SearchEngine["remove"]>>().toEqualTypeOf<boolean>();
  });

  it("keeps normalization independent", () => {
    expectTypeOf<Parameters<Matcher["match"]>[0]>().toEqualTypeOf<PreparedText>();
  });

  it("supports generic candidate indexes", () => {
    expectTypeOf<
      Parameters<CandidateIndex<Product>["add"]>[0]["document"]
    >().toEqualTypeOf<Product>();
  });
});
