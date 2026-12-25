import { describe, expect, it } from "vitest";

import { createSearch } from "../../src";
import type { SearchEngine } from "../../src";

describe("Operation and mutation safety", () => {
  for (const indexStrategy of ["exhaustive", "optimized"] as const) {
    describe(indexStrategy, () => {
      for (const operation of ["add", "addAll", "update", "remove", "clear", "search"] as const) {
        it(`rejects reentrant ${operation}`, () => {
          let engine: SearchEngine;
          let enabled = false;

          engine = createSearch({
            indexStrategy,
            profiles: [
              {
                id: "reentrant-test",
                scripts: ["Latin"],
                supports: () => true,

                transliterate(text) {
                  if (enabled) {
                    switch (operation) {
                      case "add":
                        engine.add({
                          id: "b",
                          text: "Beta",
                        });
                        break;

                      case "addAll":
                        engine.addAll([]);
                        break;

                      case "update":
                        engine.update({
                          id: "a",
                          text: "Beta",
                        });
                        break;

                      case "remove":
                        engine.remove("a");
                        break;

                      case "clear":
                        engine.clear();
                        break;

                      case "search":
                        engine.search("Beta");
                        break;
                    }
                  }

                  return text;
                },
              },
            ],
          });

          engine.add({
            id: "a",
            text: "Alpha",
          });

          enabled = true;

          expect(() => engine.search("Alpha")).toThrow("Reentrant search engine operation");

          enabled = false;

          expect(engine.size).toBe(1);

          expect(engine.search("Alpha")[0]?.document.id).toBe("a");

          engine.add({
            id: "c",
            text: "Gamma",
          });

          expect(engine.size).toBe(2);
        });
      }

      it("releases guard after validation errors", () => {
        const engine = createSearch({
          indexStrategy,
        });

        expect(() => engine.add({ id: "", text: "Alpha" })).toThrow();

        engine.add({ id: "a", text: "Alpha" });

        expect(engine.size).toBe(1);
      });

      it("reads enumerable document getters once", () => {
        const engine = createSearch({
          indexStrategy,
        });

        let reads = 0;

        engine.add({
          id: "a",

          get text() {
            reads++;

            return reads === 1 ? "Alpha" : "Beta";
          },
        });

        expect(reads).toBe(1);

        expect(engine.search("Alpha")[0]?.document.text).toBe("Alpha");
      });

      it("rejects reentrant document getters", () => {
        const engine = createSearch({
          indexStrategy,
        });

        engine.add({ id: "a", text: "Alpha" });

        expect(() =>
          engine.add({
            id: "b",

            get text() {
              engine.clear();
              return "Beta";
            },
          }),
        ).toThrow("Reentrant search engine operation");

        expect(engine.size).toBe(1);

        expect(engine.search("Alpha")[0]?.document.id).toBe("a");
      });

      it("handles maximum-length Unicode input", () => {
        const engine = createSearch({
          indexStrategy,
        });

        const text = "𐐀".repeat(512);

        engine.add({ id: "a", text });

        expect(engine.search(text)[0]?.document.id).toBe("a");
      });
    });
  }
});
