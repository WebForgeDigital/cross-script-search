import { describe, expect, it } from "vitest";

import {
  createExactBaselines,
  createExactEngine,
  foldDiacritics,
  normalizeUnicode,
} from "../../research/benchmarks/baselines/exact";

describe("exact search baselines", () => {
  it("creates three independent engines", () => {
    const engines = createExactBaselines();

    expect(engines).toHaveLength(3);
    expect(new Set(engines.map((engine) => engine.name)).size).toBe(3);
  });

  it("normalizes case and whitespace", () => {
    expect(normalizeUnicode("  NEW   YORK  ")).toBe("new york");
  });

  it("normalizes Unicode compatibility characters", () => {
    expect(normalizeUnicode("ＡＢＣ")).toBe("abc");
  });

  it("normalizes equivalent Unicode representations", () => {
    expect(normalizeUnicode("Cafe\u0301")).toBe(normalizeUnicode("Café"));
  });

  it("folds diacritics", () => {
    expect(foldDiacritics("Córdoba")).toBe("cordoba");
    expect(foldDiacritics("München")).toBe("munchen");
    expect(foldDiacritics("São Paulo")).toBe("sao paulo");
  });

  it("preserves raw case-sensitive matching", async () => {
    const engine = createExactEngine("raw", (text) => text);

    await engine.build([{ id: "1", text: "Córdoba" }]);

    expect(await engine.search("Córdoba", 5)).toEqual([{ documentId: "1", score: 1 }]);

    expect(await engine.search("córdoba", 5)).toEqual([]);
  });

  it("matches normalized Armenian text", async () => {
    const engine = createExactEngine("unicode", normalizeUnicode);

    await engine.build([{ id: "1", text: "Երևան" }]);

    expect(await engine.search("ԵՐԵՒԱՆ", 5)).toEqual([{ documentId: "1", score: 1 }]);
  });

  it("matches normalized Cyrillic text", async () => {
    const engine = createExactEngine("unicode", normalizeUnicode);

    await engine.build([{ id: "1", text: "Москва" }]);

    expect(await engine.search("МОСКВА", 5)).toEqual([{ documentId: "1", score: 1 }]);
  });

  it("does not pretend to support transliteration", async () => {
    const engine = createExactEngine("unicode", normalizeUnicode);

    await engine.build([{ id: "1", text: "Երևան" }]);

    expect(await engine.search("Yerevan", 5)).toEqual([]);
  });

  it("matches Latin text without diacritics", async () => {
    const engine = createExactEngine("folded", foldDiacritics);

    await engine.build([{ id: "1", text: "Córdoba" }]);

    expect(await engine.search("Cordoba", 5)).toEqual([{ documentId: "1", score: 1 }]);
  });

  it("returns multiple exact matches", async () => {
    const engine = createExactEngine("folded", foldDiacritics);

    await engine.build([
      { id: "1", text: "Córdoba" },
      { id: "2", text: "Cordoba" },
    ]);

    expect(await engine.search("Cordoba", 5)).toHaveLength(2);
  });

  it("respects result limits", async () => {
    const engine = createExactEngine("folded", foldDiacritics);

    await engine.build([
      { id: "1", text: "Córdoba" },
      { id: "2", text: "Cordoba" },
    ]);

    expect(await engine.search("Cordoba", 1)).toHaveLength(1);

    expect(await engine.search("Cordoba", 0)).toEqual([]);
  });

  it("rejects empty normalized queries", async () => {
    const engine = createExactEngine("unicode", normalizeUnicode);

    await engine.build([{ id: "1", text: " " }]);

    expect(await engine.search(" ", 5)).toEqual([]);
  });

  it("clears previous documents when rebuilding", async () => {
    const engine = createExactEngine("unicode", normalizeUnicode);

    await engine.build([{ id: "1", text: "Moscow" }]);
    await engine.build([{ id: "2", text: "Yerevan" }]);

    expect(await engine.search("Moscow", 5)).toEqual([]);

    expect(await engine.search("Yerevan", 5)).toEqual([{ documentId: "2", score: 1 }]);
  });
});

describe("Armenian Unicode normalization limitations", () => {
  it("exposes Armenian ligature normalization differences", () => {
    expect(normalizeUnicode("Երևան")).not.toBe(normalizeUnicode("ԵՐԵՎԱՆ"));
  });

  it("normalizes the Armenian ligature decomposition", () => {
    expect(normalizeUnicode("Երևան")).toBe(normalizeUnicode("ԵՐԵՒԱՆ"));
  });

  it("does not silently apply Armenian orthographic rules", async () => {
    const engine = createExactEngine("unicode", normalizeUnicode);

    await engine.build([{ id: "1", text: "Երևան" }]);

    expect(await engine.search("ԵՐԵՎԱՆ", 5)).toEqual([]);
  });
});
