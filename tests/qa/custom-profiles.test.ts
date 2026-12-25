import { describe, expect, it } from "vitest";
import { createSearch } from "../../src";

const greekProfile = {
  id: "test-greek",
  scripts: ["Greek"],
  supports(character: string) {
    return /\p{Script=Greek}/u.test(character);
  },
  transliterate(text: string) {
    return text.replaceAll("α", "a").replaceAll("β", "b").replaceAll("γ", "g");
  },
};

describe("Custom language profiles", () => {
  for (const indexStrategy of ["exhaustive", "optimized"] as const) {
    it(`supports custom profiles in ${indexStrategy}`, () => {
      const engine = createSearch({
        profiles: [greekProfile],
        indexStrategy,
      });

      engine.add({ id: "a", text: "αβγ" });

      expect(engine.search("abg")[0]?.document.id).toBe("a");

      expect(engine.search("abg")[0]?.match).toBe("canonical");
    });
  }

  it("rejects duplicate profile IDs", () => {
    expect(() =>
      createSearch({
        profiles: [greekProfile, greekProfile],
      }),
    ).toThrow();
  });

  it("isolates different profile configurations", () => {
    const custom = createSearch({
      profiles: [greekProfile],
    });

    const standard = createSearch({
      profiles: [],
    });

    for (const engine of [custom, standard]) {
      engine.add({ id: "a", text: "αβγ" });
    }

    expect(custom.search("abg")[0]?.document.id).toBe("a");

    expect(standard.search("abg")).toEqual([]);
  });
});
