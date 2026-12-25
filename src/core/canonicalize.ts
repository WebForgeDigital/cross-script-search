import { normalizeOriginal } from "./unicode";

import { defaultProfiles, createProfileRegistry } from "../profiles";

import type { LanguageProfile } from "../profiles/types";

export function createCanonicalizer(
  profiles: readonly LanguageProfile[] = defaultProfiles,
): (text: string) => string {
  const registry = createProfileRegistry(profiles);

  return (text: string): string => {
    let prepared = text.normalize("NFKC").toLowerCase();

    for (const profile of registry.profiles) {
      prepared = profile.transliterate(prepared);
    }

    return normalizeOriginal(prepared);
  };
}

export const canonicalize = createCanonicalizer();
