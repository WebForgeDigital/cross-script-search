import { describe, expect, it } from "vitest";
import { createSearch } from "../../src";
import type { SearchDocument } from "../../src";

describe("Final security regression", () => {
  for (const indexStrategy of ["exhaustive", "optimized"] as const) {
    describe(indexStrategy, () => {
      it("rejects sparse batches atomically", () => {
        const engine = createSearch({ indexStrategy });

        const documents = new Array<SearchDocument>(2);

        documents[0] = {
          id: "a",
          text: "Alpha",
        };

        expect(() => engine.addAll(documents)).toThrow();

        expect(engine.size).toBe(0);
      });

      it("preserves state after a throwing getter", () => {
        const engine = createSearch({ indexStrategy });

        engine.add({ id: "a", text: "Alpha" });

        expect(() =>
          engine.update({
            id: "a",
            get text(): string {
              throw new Error("Getter failure");
            },
          }),
        ).toThrow("Getter failure");

        expect(engine.size).toBe(1);
        expect(engine.search("Alpha")[0]?.document.text).toBe("Alpha");
      });

      it("supports independent engine instances", () => {
        const other = createSearch({ indexStrategy });

        other.add({ id: "b", text: "Beta" });

        const engine = createSearch({
          indexStrategy,
          profiles: [
            {
              id: "independent-engine",
              scripts: ["Latin"],
              supports: () => true,
              transliterate(text) {
                other.search("Beta");
                return text;
              },
            },
          ],
        });

        engine.add({ id: "a", text: "Alpha" });

        expect(engine.search("Alpha")[0]?.document.id).toBe("a");

        expect(other.size).toBe(1);
      });

      it("handles maximum safe integer limits", () => {
        const engine = createSearch({ indexStrategy });

        engine.add({ id: "a", text: "Alpha" });

        expect(
          engine.search("Alpha", {
            limit: Number.MAX_SAFE_INTEGER,
          }),
        ).toHaveLength(1);
      });

      it("preserves deterministic results after mutation cycles", () => {
        const engine = createSearch({ indexStrategy });

        for (let cycle = 0; cycle < 100; cycle++) {
          engine.add({ id: "a", text: "Alpha" });
          engine.update({ id: "a", text: "Beta" });

          expect(engine.search("Beta")[0]?.document.id).toBe("a");

          expect(engine.remove("a")).toBe(true);
          expect(engine.size).toBe(0);
          expect(engine.search("Beta")).toEqual([]);
        }
      });
    });
  }
});
