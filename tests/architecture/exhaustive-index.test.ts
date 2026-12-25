import { describe, expect, it } from "vitest";

import { createExhaustiveIndex } from "../../src/indexing/exhaustive";

import type { PreparedText } from "../../src/core/normalization";

function prepared(text: string): PreparedText {
  return {
    original: text,
    canonical: text,
    phonetic: text,
    tokens: [text],
    phoneticTokens: [text],
    numbers: [],
  };
}

function entry(id: string, text: string) {
  return {
    document: { id, text },
    prepared: prepared(text),
  };
}

describe("Exhaustive candidate index", () => {
  it("starts empty", () => {
    const index = createExhaustiveIndex();

    expect(index.size).toBe(0);
    expect([...index.candidates(prepared("query"))]).toEqual([]);
  });

  it("stores indexed documents", () => {
    const index = createExhaustiveIndex();

    index.add(entry("a", "Alpha"));

    expect(index.size).toBe(1);
  });

  it("returns all candidates", () => {
    const index = createExhaustiveIndex();

    index.add(entry("a", "Alpha"));
    index.add(entry("b", "Beta"));

    expect([...index.candidates(prepared("Alpha"))].map((item) => item.document.id)).toEqual([
      "a",
      "b",
    ]);
  });

  it("rejects duplicate IDs", () => {
    const index = createExhaustiveIndex();

    index.add(entry("a", "Alpha"));

    expect(() => index.add(entry("a", "Beta"))).toThrow();

    expect(index.size).toBe(1);
  });

  it("rejects empty IDs", () => {
    const index = createExhaustiveIndex();

    expect(() => index.add(entry(" ", "Alpha"))).toThrow();
  });

  it("removes existing documents", () => {
    const index = createExhaustiveIndex();

    index.add(entry("a", "Alpha"));

    expect(index.remove("a")).toBe(true);
    expect(index.size).toBe(0);
  });

  it("returns false for unknown IDs", () => {
    const index = createExhaustiveIndex();

    expect(index.remove("missing")).toBe(false);
  });

  it("clears all documents", () => {
    const index = createExhaustiveIndex();

    index.add(entry("a", "Alpha"));
    index.add(entry("b", "Beta"));

    index.clear();

    expect(index.size).toBe(0);
  });

  it("supports reinsertion after removal", () => {
    const index = createExhaustiveIndex();

    index.add(entry("a", "Alpha"));
    index.remove("a");
    index.add(entry("a", "Beta"));

    expect([...index.candidates(prepared("Beta"))][0]?.document.text).toBe("Beta");
  });

  it("isolates separate index instances", () => {
    const first = createExhaustiveIndex();
    const second = createExhaustiveIndex();

    first.add(entry("a", "Alpha"));

    expect(second.size).toBe(0);
  });
});
