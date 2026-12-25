import { describe, expect, it } from "vitest";

import {
  armenian,
  russian,
  latin,
  defaultProfiles,
  createProfileRegistry,
} from "../../src/profiles";

import { createCanonicalizer } from "../../src/core/canonicalize";

describe("Language profiles", () => {
  it("registers default profiles", () => {
    const registry = createProfileRegistry(defaultProfiles);

    expect(registry.profiles).toHaveLength(3);
    expect(registry.get("hy")?.id).toBe("hy");
    expect(registry.get("ru")?.id).toBe("ru");
    expect(registry.get("latin")?.id).toBe("latin");
  });

  it("resolves Armenian characters", () => {
    const registry = createProfileRegistry(defaultProfiles);

    expect(registry.resolve("Ե")?.id).toBe("hy");
  });

  it("resolves Cyrillic characters", () => {
    const registry = createProfileRegistry(defaultProfiles);

    expect(registry.resolve("М")?.id).toBe("ru");
  });

  it("resolves Latin characters", () => {
    const registry = createProfileRegistry(defaultProfiles);

    expect(registry.resolve("é")?.id).toBe("latin");
  });

  it("returns undefined for unsupported characters", () => {
    const registry = createProfileRegistry(defaultProfiles);

    expect(registry.resolve("ა")).toBeUndefined();
  });

  it("rejects duplicate profile IDs", () => {
    expect(() => createProfileRegistry([armenian, armenian])).toThrow();
  });

  it("rejects blank profile IDs", () => {
    expect(() => createProfileRegistry([{ ...latin, id: " " }])).toThrow();
  });

  it("supports custom profile subsets", () => {
    const normalize = createCanonicalizer([russian]);

    expect(normalize("Москва")).toBe("moskva");
    expect(normalize("Երևան")).toBe("երեւան");
  });

  it("supports custom transliteration rules", () => {
    const normalize = createCanonicalizer([
      {
        id: "custom",
        scripts: ["Latin"],
        supports: (char) => char === "x",
        transliterate: (text) => text.replace(/x/gu, "ks"),
      },
    ]);

    expect(normalize("Xenia")).toBe("ksenia");
  });

  it("preserves registration order", () => {
    const registry = createProfileRegistry([russian, armenian, latin]);

    expect(registry.profiles.map((profile) => profile.id)).toEqual(["ru", "hy", "latin"]);
  });

  it("isolates the profile array", () => {
    const input = [armenian];

    const registry = createProfileRegistry(input);

    input.push(russian);

    expect(registry.profiles).toHaveLength(1);
  });
});
