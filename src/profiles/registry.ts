import type { LanguageProfile, ProfileRegistry } from "./types";

export function createProfileRegistry(input: readonly LanguageProfile[]): ProfileRegistry {
  const byId = new Map<string, LanguageProfile>();

  const profiles = Object.freeze(
    input.map((profile) => {
      if (
        !profile ||
        typeof profile !== "object" ||
        typeof profile.id !== "string" ||
        !Array.isArray(profile.scripts) ||
        !profile.scripts.every(
          (script) => typeof script === "string" && script.trim().length > 0,
        ) ||
        typeof profile.supports !== "function" ||
        typeof profile.transliterate !== "function"
      ) {
        throw new TypeError("Invalid language profile");
      }

      if (!profile.id.trim()) {
        throw new Error("Profile ID must not be empty");
      }

      if (byId.has(profile.id)) {
        throw new Error(`Duplicate profile ID: ${profile.id}`);
      }

      const snapshot: LanguageProfile = Object.freeze({
        id: profile.id,
        scripts: Object.freeze([...profile.scripts]),
        supports: profile.supports.bind(profile),
        transliterate: profile.transliterate.bind(profile),
      });

      byId.set(snapshot.id, snapshot);

      return snapshot;
    }),
  );

  return Object.freeze({
    profiles,

    get(id: string) {
      return byId.get(id);
    },

    resolve(character: string) {
      return profiles.find((profile) => profile.supports(character));
    },
  });
}
