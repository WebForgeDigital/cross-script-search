import { describe, expect, it } from "vitest";

import { createOptimizedIndex } from "../../src/indexing/optimized";
import { resolveConfig } from "../../src/core/config";
import { createNormalizer } from "../../src/core/prepare";

function setup(numericGuard = true) {
  const config = resolveConfig({ numericGuard });
  const normalizer = createNormalizer(config);
  const index = createOptimizedIndex(config);

  function add(id: string, text: string) {
    index.add({
      document: { id, text },
      prepared: normalizer.prepare(text),
    });
  }

  function candidates(query: string) {
    return [...index.candidates(normalizer.prepare(query))].map((entry) => entry.document.id);
  }

  return { index, add, candidates };
}

describe("Optimized candidate index", () => {
  it("starts empty", () => {
    const { index, candidates } = setup();

    expect(index.size).toBe(0);
    expect(candidates("Alpha")).toEqual([]);
  });

  it("preserves cross-script numeric matches", () => {
    const { add, candidates } = setup();

    add("a", "Москва 100");
    add("b", "Москва 200");

    expect(candidates("Moskva 100")).toEqual(["a"]);
  });

  it("preserves queries without numeric restrictions", () => {
    const { add, candidates } = setup();

    add("a", "Orion 100");
    add("b", "Orion 200");

    expect(candidates("Orion").sort()).toEqual(["a", "b"]);
  });

  it("supports disabled numeric guard", () => {
    const { add, candidates } = setup(false);

    add("a", "Orion 100");
    add("b", "Orion 200");

    expect(candidates("Orion 100").sort()).toEqual(["a", "b"]);
  });

  it("preserves Armenian canonical matches", () => {
    const { add, candidates } = setup();

    add("a", "Երևան");

    expect(candidates("Yerevan")).toContain("a");
  });

  it("preserves prefix matches", () => {
    const { add, candidates } = setup();

    add("a", "Orion Alpha");

    expect(candidates("Orion")).toContain("a");
  });

  it("preserves short tolerance matches", () => {
    const { add, candidates } = setup();

    add("a", "Lima");

    expect(candidates("Lma")).toContain("a");
  });

  it("rejects duplicate IDs", () => {
    const { index, add } = setup();

    add("a", "Alpha");

    expect(() => add("a", "Beta")).toThrow();
    expect(index.size).toBe(1);
  });

  it("rejects blank IDs", () => {
    const { add } = setup();

    expect(() => add(" ", "Alpha")).toThrow();
  });

  it("removes documents from numeric buckets", () => {
    const { index, add, candidates } = setup();

    add("a", "Orion 100");

    expect(index.remove("a")).toBe(true);
    expect(index.remove("a")).toBe(false);
    expect(candidates("Orion 100")).toEqual([]);
    expect(index.size).toBe(0);
  });

  it("supports reinsertion with changed numeric keys", () => {
    const { index, add, candidates } = setup();

    add("a", "Orion 100");

    index.remove("a");

    add("a", "Orion 200");

    expect(candidates("Orion 100")).toEqual([]);
    expect(candidates("Orion 200")).toEqual(["a"]);
  });

  it("clears all representations", () => {
    const { index, add, candidates } = setup();

    add("a", "Orion 100");
    add("b", "Nova 200");

    index.clear();

    expect(index.size).toBe(0);
    expect(candidates("Orion 100")).toEqual([]);
    expect(candidates("Nova 200")).toEqual([]);
  });

  it("isolates independent instances", () => {
    const first = setup();
    const second = setup();

    first.add("a", "Alpha");

    expect(second.index.size).toBe(0);
  });
});
