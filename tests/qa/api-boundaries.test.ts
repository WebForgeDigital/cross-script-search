import { describe, expect, it } from "vitest";
import { createSearch } from "../../src";

describe("Public API boundaries", () => {
  for (const indexStrategy of ["exhaustive", "optimized"] as const) {
    describe(indexStrategy, () => {
      it("rejects invalid thresholds", () => {
        for (const threshold of [-1, 2, NaN, Infinity, -Infinity]) {
          expect(() =>
            createSearch({
              indexStrategy,
              threshold,
            }),
          ).toThrow();
        }
      });

      it("rejects invalid limits", () => {
        const engine = createSearch({ indexStrategy });

        for (const limit of [-1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
          expect(() => engine.search("Alpha", { limit })).toThrow();
        }
      });

      it("keeps batch validation atomic", () => {
        const engine = createSearch({ indexStrategy });

        engine.add({ id: "a", text: "Alpha" });

        expect(() =>
          engine.addAll([
            { id: "b", text: "Beta" },
            { id: "a", text: "Duplicate" },
          ]),
        ).toThrow();

        expect(engine.size).toBe(1);
        expect(engine.search("Beta")).toEqual([]);
      });

      it("preserves documents after invalid updates", () => {
        const engine = createSearch({ indexStrategy });

        engine.add({ id: "a", text: "Alpha" });

        expect(() =>
          engine.update({
            id: "a",
            text: "",
          }),
        ).toThrow();

        expect(engine.search("Alpha")[0]?.document.text).toBe("Alpha");
      });

      it("preserves indexed text snapshots", () => {
        const engine = createSearch({ indexStrategy });

        const document = {
          id: "a",
          text: "Alpha",
        };

        engine.add(document);

        document.text = "Beta";

        expect(engine.search("Alpha")[0]?.document.text).toBe("Alpha");
      });

      it("rejects oversized raw input", () => {
        const engine = createSearch({ indexStrategy });

        const text = "a".repeat(1025);

        expect(() =>
          engine.add({
            id: "a",
            text,
          }),
        ).toThrow();

        expect(() => engine.search(text)).toThrow();
        expect(engine.size).toBe(0);
      });

      it("handles repeated clear operations", () => {
        const engine = createSearch({ indexStrategy });

        engine.add({ id: "a", text: "Alpha" });

        engine.clear();
        engine.clear();

        expect(engine.size).toBe(0);
        expect(engine.search("Alpha")).toEqual([]);
        expect(engine.remove("a")).toBe(false);
      });
    });
  }
});
