import { describe, expect, it } from "vitest";
import { createSearch } from "../../src";

function generator(seed: number) {
  let state = seed >>> 0;

  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;

    return state;
  };
}

describe("Randomized index parity", () => {
  for (const seed of [17, 42, 1009, 20261225]) {
    it(`preserves parity for seed ${seed}`, () => {
      const next = generator(seed);

      const alphabet = Array.from("abcdefxyzաբգդдежёéñ0123 -'𐐀");

      function word(): string {
        const length = 1 + (next() % 15);

        return Array.from({ length }, () => alphabet[next() % alphabet.length]!).join("") + "a";
      }

      for (let round = 0; round < 10; round++) {
        const config = {
          threshold: (next() % 101) / 100,
          tokenFloor: (next() % 101) / 100,
          numericGuard: next() % 3 !== 0,
          prefixMatching: next() % 5 !== 0,
          shortTolerance: next() % 7 !== 0,
          extendedPhonetics: next() % 11 !== 0,
        };

        const exhaustive = createSearch({
          ...config,
          indexStrategy: "exhaustive",
        });

        const optimized = createSearch({
          ...config,
          indexStrategy: "optimized",
        });

        const documents = Array.from({ length: 50 }, (_, i) => ({
          id: `doc-${i}`,
          text: word(),
        }));

        exhaustive.addAll(documents);
        optimized.addAll(documents);

        for (let i = 0; i < 30; i++) {
          const source = documents[next() % documents.length]!.text;

          const query =
            i % 3 === 0 ? source : i % 3 === 1 ? Array.from(source).slice(1).join("") : word();

          expect(
            optimized.search(query, { limit: 100 }),
            JSON.stringify({ seed, round, config, query }),
          ).toEqual(exhaustive.search(query, { limit: 100 }));
        }
      }
    }, 30000);
  }
});
