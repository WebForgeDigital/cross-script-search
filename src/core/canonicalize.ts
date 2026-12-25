import { normalizeOriginal } from "./unicode";

import { defaultProfiles, createProfileRegistry } from "../profiles";

import type { LanguageProfile } from "../profiles/types";

export function createCanonicalizer(
  profiles: readonly LanguageProfile[] = defaultProfiles,
): (text: string) => string {
  const registry = createProfileRegistry(profiles);

  return (text: string): string => {
    let prepared = text.normalize("NFKC").toLowerCase();

    if (prepared.length > 4096) {
      throw new RangeError("Normalized input is too long");
    }

    for (const profile of registry.profiles) {
      const result = profile.transliterate(prepared);

      if (typeof result !== "string") {
        throw new TypeError(`Invalid transliteration result: ${profile.id}`);
      }

      if (result.length > 4096) {
        throw new RangeError(`Transliteration output is too long: ${profile.id}`);
      }

      prepared = result;
    }

    return normalizeOriginal(prepared);
  };
}

export const canonicalize = createCanonicalizer();
