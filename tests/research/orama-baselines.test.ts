import { describe, expect, it } from "vitest";

import { createOramaBaselines, createOramaEngine } from "../../research/benchmarks/baselines/orama";

function baseline(name: string) {
  const engine = createOramaBaselines().find((candidate) => candidate.name === name);

  if (!engine) {
    throw new Error(`Unknown baseline: ${name}`);
  }

  return engine;
}

describe("Orama benchmark adapters", () => {
  it("creates twelve independent configurations", () => {
    const engines = createOramaBaselines();

    expect(engines).toHaveLength(12);

    expect(new Set(engines.map((engine) => engine.name)).size).toBe(12);
  });

  it("returns no results before building", async () => {
    const engine = baseline("orama-default");

    expect(await engine.search("Yerevan", 5)).toEqual([]);
  });

  it("finds exact Latin names", async () => {
    const engine = baseline("orama-default");

    await engine.build([
      { id: "1", text: "Yerevan" },
      { id: "2", text: "Moscow" },
    ]);

    const results = await engine.search("Yerevan", 5);

    expect(results[0]?.documentId).toBe("1");
  });

  it("supports default prefix matching", async () => {
    const engine = baseline("orama-default");

    await engine.build([{ id: "1", text: "Yerevan" }]);

    const results = await engine.search("Yere", 5);

    expect(results[0]?.documentId).toBe("1");
  });

  it("rejects prefixes in exact mode", async () => {
    const engine = baseline("orama-exact");

    await engine.build([{ id: "1", text: "Yerevan" }]);

    expect(await engine.search("Yere", 5)).toEqual([]);
  });

  it("finds complete names in exact mode", async () => {
    const engine = baseline("orama-exact");

    await engine.build([{ id: "1", text: "Yerevan" }]);

    const results = await engine.search("Yerevan", 5);

    expect(results[0]?.documentId).toBe("1");
  });

  it("supports built-in diacritic matching", async () => {
    const engine = baseline("orama-default");

    await engine.build([{ id: "1", text: "Córdoba" }]);

    const results = await engine.search("Cordoba", 5);

    expect(results[0]?.documentId).toBe("1");
  });

  it("supports external normalization", async () => {
    const engine = baseline("orama-normalized");

    await engine.build([{ id: "1", text: "Córdoba" }]);

    const results = await engine.search("CORDOBA", 5);

    expect(results[0]?.documentId).toBe("1");
  });

  it("preserves default Armenian limitations", async () => {
    const engine = baseline("orama-default");

    await engine.build([{ id: "1", text: "Երևան" }]);

    expect(await engine.search("Երևան", 5)).toEqual([]);
  });

  it("preserves default Cyrillic limitations", async () => {
    const engine = baseline("orama-default");

    await engine.build([{ id: "1", text: "Москва" }]);

    expect(await engine.search("Москва", 5)).toEqual([]);
  });

  it("rejects unrelated queries", async () => {
    const engine = baseline("orama-default");

    await engine.build([{ id: "1", text: "Yerevan" }]);

    expect(await engine.search("Unknown", 5)).toEqual([]);
  });

  it("respects result limits", async () => {
    const engine = baseline("orama-default");

    await engine.build([
      { id: "1", text: "Yerevan" },
      { id: "2", text: "Yerevan" },
    ]);

    expect(await engine.search("Yerevan", 1)).toHaveLength(1);
    expect(await engine.search("Yerevan", 0)).toEqual([]);
  });

  it("rejects empty queries", async () => {
    const engine = baseline("orama-default");

    await engine.build([{ id: "1", text: "Yerevan" }]);

    expect(await engine.search("", 5)).toEqual([]);
    expect(await engine.search(" ", 5)).toEqual([]);
  });

  it("clears previous documents when rebuilding", async () => {
    const engine = baseline("orama-default");

    await engine.build([{ id: "1", text: "Moscow" }]);

    await engine.build([{ id: "2", text: "Yerevan" }]);

    expect(await engine.search("Moscow", 5)).toEqual([]);

    const results = await engine.search("Yerevan", 5);

    expect(results[0]?.documentId).toBe("2");
  });

  it("preserves document IDs after skipping empty texts", async () => {
    const engine = createOramaEngine({
      name: "test",
    });

    await engine.build([
      { id: "empty", text: " " },
      { id: "valid", text: "Yerevan" },
    ]);

    const results = await engine.search("Yerevan", 5);

    expect(results[0]?.documentId).toBe("valid");
  });

  it("returns valid results in every configuration", async () => {
    for (const engine of createOramaBaselines()) {
      await engine.build([
        { id: "1", text: "Yerevan" },
        { id: "2", text: "Yerevan" },
        { id: "3", text: "Երևան" },
        { id: "4", text: "Москва" },
      ]);

      const results = await engine.search("Yerevan", 5);

      expect(results.length).toBeLessThanOrEqual(5);

      expect(new Set(results.map((result) => result.documentId)).size).toBe(results.length);

      for (const result of results) {
        expect(["1", "2", "3", "4"]).toContain(result.documentId);

        expect(Number.isFinite(result.score)).toBe(true);
      }
    }
  });
});

describe("Orama Unicode configurations", () => {
  const documents = [
    { id: "1", text: "Yerevan" },
    { id: "2", text: "Երևան" },
    { id: "3", text: "Москва" },
    { id: "4", text: "Córdoba" },
    { id: "5", text: "Գյումրի" },
  ];

  it.each([
    "orama-unicode",
    "orama-unicode-tolerance-1",
    "orama-unicode-tolerance-2",
    "orama-unicode-normalized",
  ])("preserves multilingual matches in %s", async (name) => {
    const engine = baseline(name);

    await engine.build(documents);

    for (const document of documents) {
      const results = await engine.search(document.text, 5);

      expect(results.some((result) => result.documentId === document.id)).toBe(true);
    }
  });

  it("supports Cyrillic case normalization", async () => {
    const engine = baseline("orama-unicode");

    await engine.build(documents);

    const results = await engine.search("МОСКВА", 5);

    expect(results[0]?.documentId).toBe("3");
  });

  it("supports external diacritic normalization", async () => {
    const engine = baseline("orama-unicode-normalized");

    await engine.build(documents);

    const results = await engine.search("Cordoba", 5);

    expect(results.some((result) => result.documentId === "4")).toBe(true);
  });

  it("does not automatically transliterate Cyrillic", async () => {
    const engine = baseline("orama-unicode");

    await engine.build([{ id: "1", text: "Москва" }]);

    expect(await engine.search("Moskva", 5)).toEqual([]);
  });

  it("rejects unrelated queries", async () => {
    const engine = baseline("orama-unicode");

    await engine.build(documents);

    expect(await engine.search("Unknown", 5)).toEqual([]);
  });

  it("documents observed Unicode exact-mode limitations", async () => {
    const engine = baseline("orama-unicode-exact");

    await engine.build(documents);

    expect(await engine.search("Երևան", 5)).toEqual([]);
    expect(await engine.search("Москва", 5)).toEqual([]);
    expect(await engine.search("Գյումրի", 5)).toEqual([]);

    const latin = await engine.search("Yerevan", 5);

    expect(latin[0]?.documentId).toBe("1");
  });

  it("supports creation of the Armenian language profile", async () => {
    const engine = baseline("orama-armenian");

    await engine.build(documents);

    const results = await engine.search("Գյումրի", 5);

    expect(results.some((result) => result.documentId === "5")).toBe(true);
  });
});
