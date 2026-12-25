import { describe, expect, it } from "vitest";

import { createSearch } from "../../src";

describe("Public search API", () => {
  it("starts empty", () => {
    const engine = createSearch();

    expect(engine.size).toBe(0);
    expect(engine.search("test")).toEqual([]);
  });

  it.each([
    ["Երևան", "Yerevan"],
    ["Москва", "Moskva"],
    ["Семён Семёнов", "Semen Semenov"],
    ["Córdoba", "Cordoba"],
    ["Lima", "Lma"],
    ["Москва", "Mосква"],
  ])("searches %s using %s", (text, query) => {
    const engine = createSearch();

    engine.add({
      id: "a",
      text: text!,
    });

    expect(engine.search(query!)[0]?.document.id).toBe("a");
  });

  it("rejects different numeric identifiers", () => {
    const engine = createSearch();

    engine.add({
      id: "a",
      text: "Orion X100",
    });

    expect(engine.search("Orion X200")).toEqual([]);
  });

  it("rejects unrelated first names", () => {
    const engine = createSearch();

    engine.add({
      id: "a",
      text: "Alice Montgomery",
    });

    expect(engine.search("David Montgomery")).toEqual([]);
  });

  it("supports token prefixes", () => {
    const engine = createSearch();

    engine.add({
      id: "a",
      text: "Orion Alpha",
    });

    expect(engine.search("Orion")[0]?.match).toBe("prefix");
  });

  it("can disable prefix matching", () => {
    const engine = createSearch({
      prefixMatching: false,
    });

    engine.add({
      id: "a",
      text: "Orion Alpha",
    });

    expect(engine.search("Orion")).toEqual([]);
  });

  it("preserves custom document fields", () => {
    const engine = createSearch<{
      id: string;
      text: string;
      price: number;
    }>();

    engine.add({
      id: "a",
      text: "Alpha",
      price: 100,
    });

    expect(engine.search("Alpha")[0]?.document.price).toBe(100);
  });

  it("rejects duplicate IDs", () => {
    const engine = createSearch();

    engine.add({ id: "a", text: "Alpha" });

    expect(() => engine.add({ id: "a", text: "Beta" })).toThrow();

    expect(engine.size).toBe(1);
  });

  it("validates batches before insertion", () => {
    const engine = createSearch();

    expect(() =>
      engine.addAll([
        { id: "a", text: "Alpha" },
        { id: "a", text: "Beta" },
      ]),
    ).toThrow();

    expect(engine.size).toBe(0);
  });

  it("updates existing documents", () => {
    const engine = createSearch();

    engine.add({ id: "a", text: "Alpha" });
    engine.update({ id: "a", text: "Beta" });

    expect(engine.search("Alpha")).toEqual([]);
    expect(engine.search("Beta")[0]?.document.id).toBe("a");
  });

  it("rejects unknown updates", () => {
    const engine = createSearch();

    expect(() => engine.update({ id: "a", text: "Alpha" })).toThrow();
  });

  it("removes documents", () => {
    const engine = createSearch();

    engine.add({ id: "a", text: "Alpha" });

    expect(engine.remove("a")).toBe(true);
    expect(engine.remove("a")).toBe(false);
    expect(engine.search("Alpha")).toEqual([]);
  });

  it("clears documents", () => {
    const engine = createSearch();

    engine.addAll([
      { id: "a", text: "Alpha" },
      { id: "b", text: "Beta" },
    ]);

    engine.clear();

    expect(engine.size).toBe(0);
  });

  it("snapshots indexed fields", () => {
    const engine = createSearch();

    const document = {
      id: "a",
      text: "Alpha",
    };

    engine.add(document);

    document.text = "Beta";

    expect(engine.search("Alpha")[0]?.document.text).toBe("Alpha");

    expect(engine.search("Beta")).toEqual([]);
  });

  it("ranks ties deterministically", () => {
    const engine = createSearch();

    engine.addAll([
      { id: "b", text: "Alpha" },
      { id: "a", text: "Alpha" },
    ]);

    expect(engine.search("Alpha").map((result) => result.document.id)).toEqual(["a", "b"]);
  });

  it("respects result limits", () => {
    const engine = createSearch();

    engine.addAll([
      { id: "a", text: "Alpha" },
      { id: "b", text: "Alpha" },
    ]);

    expect(engine.search("Alpha", { limit: 1 })).toHaveLength(1);

    expect(engine.search("Alpha", { limit: 0 })).toEqual([]);
  });

  it.each([-1, 1.5, NaN, Infinity])("rejects invalid limit %s", (limit) => {
    expect(() => createSearch().search("Alpha", { limit })).toThrow();
  });

  it.each([-1, 1.1, NaN, Infinity])("rejects invalid threshold %s", (threshold) => {
    expect(() => createSearch({ threshold })).toThrow();
  });

  it("rejects oversized input", () => {
    const engine = createSearch();

    expect(() => engine.search("a".repeat(1025))).toThrow();

    expect(() =>
      engine.add({
        id: "a",
        text: "a".repeat(1025),
      }),
    ).toThrow();
  });

  it("rejects invalid documents", () => {
    const engine = createSearch();

    expect(() => engine.add({ id: "", text: "Alpha" })).toThrow();

    expect(() => engine.add({ id: "a", text: " " })).toThrow();
  });

  it("returns no results for empty normalized queries", () => {
    const engine = createSearch();

    engine.add({ id: "a", text: "Alpha" });

    expect(engine.search("")).toEqual([]);
    expect(engine.search("---")).toEqual([]);
  });
});
