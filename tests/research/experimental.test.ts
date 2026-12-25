import { describe, expect, it } from "vitest";

import {
  canonicalize,
  normalizeOriginal,
  phoneticKey,
} from "../../research/experimental/normalize";

import { createExperimentalEngine } from "../../research/experimental/engine";

describe("Experimental normalization", () => {
  it("folds Latin diacritics", () => {
    expect(normalizeOriginal("Córdoba")).toBe("cordoba");
  });

  it("normalizes whitespace", () => {
    expect(normalizeOriginal("  A   B  ")).toBe("a b");
  });

  it("transliterates Armenian", () => {
    expect(canonicalize("Երևան")).toBe("yerevan");
  });

  it("handles Armenian uppercase", () => {
    expect(canonicalize("ԵՐԵՎԱՆ")).toBe("yerevan");
  });

  it("transliterates Russian", () => {
    expect(canonicalize("Москва")).toBe("moskva");
  });

  it("preserves numbers", () => {
    expect(canonicalize("Модель 100")).toContain("100");
  });

  it("handles mixed scripts", () => {
    expect(canonicalize("Mосква")).toBe("moskva");
  });

  it("produces deterministic keys", () => {
    expect(phoneticKey("Խաչատրյան")).toBe(phoneticKey("Խաչատրյան"));
  });
});

describe("Experimental engine", () => {
  it("matches across scripts", async () => {
    const engine = createExperimentalEngine();

    await engine.build([
      { id: "a", text: "Երևան" },
      { id: "b", text: "Москва" },
    ]);

    expect((await engine.search("Yerevan", 5))[0]?.documentId).toBe("a");
  });

  it("prioritizes exact matches", async () => {
    const engine = createExperimentalEngine();

    await engine.build([
      { id: "a", text: "Córdova" },
      { id: "b", text: "Córdoba" },
    ]);

    expect((await engine.search("Córdoba", 5))[0]?.documentId).toBe("b");
  });

  it("rejects mismatched numeric identifiers", async () => {
    const engine = createExperimentalEngine();

    await engine.build([{ id: "a", text: "Model X100" }]);

    expect(await engine.search("Model X200", 5)).toEqual([]);
  });

  it("rejects unrelated queries", async () => {
    const engine = createExperimentalEngine();

    await engine.build([{ id: "a", text: "Москва" }]);

    expect(await engine.search("zxq unrelated", 5)).toEqual([]);
  });

  it("rejects empty queries", async () => {
    const engine = createExperimentalEngine();

    await engine.build([{ id: "a", text: "Москва" }]);

    expect(await engine.search(" ", 5)).toEqual([]);
  });

  it("replaces the index on rebuild", async () => {
    const engine = createExperimentalEngine();

    await engine.build([{ id: "a", text: "Alpha" }]);
    await engine.build([{ id: "b", text: "Beta" }]);

    expect(await engine.search("Alpha", 5)).toEqual([]);
  });
});
