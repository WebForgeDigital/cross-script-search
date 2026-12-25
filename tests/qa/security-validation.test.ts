import { describe, expect, it } from "vitest";
import { createSearch } from "../../src";

import type { SearchConfig, SearchDocument, SearchOptions } from "../../src";

const profile = {
  id: "security-test",
  scripts: ["Latin"],
  supports: () => true,
  transliterate: (text: string) => text,
};

describe("Runtime security validation", () => {
  for (const key of ["prefixMatching", "numericGuard", "shortTolerance", "extendedPhonetics"]) {
    it(`rejects malformed ${key}`, () => {
      for (const value of ["false", 0, 1, null, [], {}]) {
        expect(() =>
          createSearch({
            [key]: value,
          } as unknown as SearchConfig),
        ).toThrow(TypeError);
      }
    });
  }

  it("rejects malformed configuration objects", () => {
    for (const value of [null, [], 1, "config"]) {
      expect(() => createSearch(value as unknown as SearchConfig)).toThrow(TypeError);
    }
  });

  it("rejects malformed numeric configuration", () => {
    for (const value of [null, "0.82", true]) {
      expect(() =>
        createSearch({
          threshold: value,
        } as unknown as SearchConfig),
      ).toThrow(TypeError);
    }
  });

  it("rejects malformed profile collections", () => {
    for (const value of [null, {}, "Latin"]) {
      expect(() =>
        createSearch({
          profiles: value,
        } as unknown as SearchConfig),
      ).toThrow(TypeError);
    }
  });

  it("rejects malformed profile structures", () => {
    const invalid = [
      null,
      {},
      { ...profile, id: 123 },
      { ...profile, scripts: "Latin" },
      { ...profile, scripts: [null] },
      { ...profile, scripts: [""] },
      { ...profile, supports: true },
      { ...profile, transliterate: false },
    ];

    for (const value of invalid) {
      expect(() =>
        createSearch({
          profiles: [value],
        } as unknown as SearchConfig),
      ).toThrow(TypeError);
    }
  });

  for (const indexStrategy of ["exhaustive", "optimized"] as const) {
    describe(indexStrategy, () => {
      it("rejects malformed batch input", () => {
        const engine = createSearch({ indexStrategy });

        expect(() => engine.addAll(null as unknown as SearchDocument[])).toThrow(TypeError);

        expect(engine.size).toBe(0);
      });

      it("rejects malformed search options", () => {
        const engine = createSearch({ indexStrategy });

        for (const value of [null, [], 1, "options"]) {
          expect(() => engine.search("Alpha", value as unknown as SearchOptions)).toThrow(
            TypeError,
          );
        }
      });

      it("rejects invalid removal identifiers", () => {
        const engine = createSearch({ indexStrategy });

        expect(() => engine.remove(123 as unknown as string)).toThrow(TypeError);
      });

      it("handles prototype-like identifiers safely", () => {
        const engine = createSearch({ indexStrategy });

        const ids = ["__proto__", "constructor", "prototype", "toString"];

        engine.addAll(ids.map((id) => ({ id, text: "Alpha" })));

        expect(engine.size).toBe(4);

        expect(
          engine
            .search("Alpha", { limit: 10 })
            .map((result) => result.document.id)
            .sort(),
        ).toEqual([...ids].sort());

        for (const id of ids) {
          expect(engine.remove(id)).toBe(true);
        }

        expect(engine.size).toBe(0);
      });

      it("rejects non-string profile output", () => {
        const engine = createSearch({
          indexStrategy,
          profiles: [
            {
              ...profile,
              transliterate: () => null as unknown as string,
            },
          ],
        });

        expect(() => engine.add({ id: "a", text: "Alpha" })).toThrow(TypeError);

        expect(engine.size).toBe(0);
      });

      it("rejects excessive intermediate expansion", () => {
        const engine = createSearch({
          indexStrategy,
          profiles: [
            {
              ...profile,
              transliterate: () => "a".repeat(4097),
            },
            {
              ...profile,
              id: "compression",
              transliterate: () => "a",
            },
          ],
        });

        expect(() => engine.add({ id: "a", text: "Alpha" })).toThrow(RangeError);

        expect(engine.size).toBe(0);
      });

      it("preserves state after profile exceptions", () => {
        const engine = createSearch({
          indexStrategy,
          profiles: [
            {
              ...profile,
              transliterate(text) {
                if (text === "failure") {
                  throw new Error("Profile failure");
                }

                return text;
              },
            },
          ],
        });

        engine.add({ id: "a", text: "Alpha" });

        expect(() =>
          engine.update({
            id: "a",
            text: "Failure",
          }),
        ).toThrow("Profile failure");

        expect(() =>
          engine.addAll([
            { id: "b", text: "Beta" },
            { id: "c", text: "Failure" },
          ]),
        ).toThrow("Profile failure");

        expect(engine.size).toBe(1);

        expect(engine.search("Alpha")[0]?.document.text).toBe("Alpha");
      });
    });
  }
});
