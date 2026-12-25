import { describe, expect, it } from "vitest";
import { createExperimentalV2 } from "../../research/experimental/engine-v2";

describe("Experimental V2", () => {
  it("matches alternative Cyrillic romanization", async () => {
    const engine = createExperimentalV2();

    await engine.build([{ id: "a", text: "Семён" }]);

    expect((await engine.search("Semen", 5))[0]?.documentId).toBe("a");
  });

  it("returns multiple exact token prefixes", async () => {
    const engine = createExperimentalV2();

    await engine.build([
      { id: "a", text: "Orion Alpha" },
      { id: "b", text: "Orion Beta" },
    ]);

    expect(await engine.search("Orion", 5)).toHaveLength(2);
  });

  it("rejects an unrelated token", async () => {
    const engine = createExperimentalV2();

    await engine.build([{ id: "a", text: "Alice Montgomery" }]);

    expect(await engine.search("David Montgomery", 5)).toEqual([]);
  });

  it("preserves numeric identifiers", async () => {
    const engine = createExperimentalV2();

    await engine.build([{ id: "a", text: "Orion X100" }]);

    expect(await engine.search("Orion X200", 5)).toEqual([]);
  });

  it("handles short one-edit queries", async () => {
    const engine = createExperimentalV2();

    await engine.build([{ id: "a", text: "Lima" }]);

    expect((await engine.search("Lma", 5))[0]?.documentId).toBe("a");
  });

  it("prioritizes original exact matches", async () => {
    const engine = createExperimentalV2();

    await engine.build([
      { id: "a", text: "Córdova" },
      { id: "b", text: "Córdoba" },
    ]);

    expect((await engine.search("Córdoba", 5))[0]?.documentId).toBe("b");
  });

  it("rejects empty queries", async () => {
    const engine = createExperimentalV2();

    await engine.build([{ id: "a", text: "Alpha" }]);

    expect(await engine.search(" ", 5)).toEqual([]);
  });

  it("rebuilds without retaining old documents", async () => {
    const engine = createExperimentalV2();

    await engine.build([{ id: "a", text: "Alpha" }]);
    await engine.build([{ id: "b", text: "Beta" }]);

    expect(await engine.search("Alpha", 5)).toEqual([]);
  });

  it("rejects invalid thresholds", () => {
    expect(() =>
      createExperimentalV2({
        threshold: Number.NaN,
      }),
    ).toThrow();
  });
});
