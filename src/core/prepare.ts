import type { TextNormalizer, PreparedText } from "./normalization";

import type { ResolvedSearchConfig } from "./options";

import { createCanonicalizer } from "./canonicalize";
import { normalizeOriginal } from "./unicode";
import { phoneticKey, extendedKey } from "./phonetics";

export function createNormalizer(config: ResolvedSearchConfig): TextNormalizer {
  const canonicalize = createCanonicalizer(config.profiles);

  return {
    prepare(text: string): PreparedText {
      const canonical = canonicalize(text);

      const phonetic = config.extendedPhonetics ? extendedKey(canonical) : phoneticKey(canonical);

      return {
        original: normalizeOriginal(text),
        canonical,
        phonetic,
        tokens: canonical.split(" ").filter(Boolean),
        phoneticTokens: phonetic.split(" ").filter(Boolean),
        numbers: canonical.match(/\d+/gu) ?? [],
      };
    },
  };
}
