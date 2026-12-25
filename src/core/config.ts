import type { SearchConfig, ResolvedSearchConfig } from "./options";

import { defaultProfiles } from "../profiles";

export function resolveConfig(config: SearchConfig = {}): ResolvedSearchConfig {
  const threshold = config.threshold ?? 0.82;
  const tokenFloor = config.tokenFloor ?? 0.65;

  for (const value of [threshold, tokenFloor]) {
    if (!Number.isFinite(value) || value < 0 || value > 1) {
      throw new RangeError("Invalid matching threshold");
    }
  }

  return Object.freeze({
    profiles: Object.freeze([...(config.profiles ?? defaultProfiles)]),
    threshold,
    tokenFloor,
    prefixMatching: config.prefixMatching ?? true,
    numericGuard: config.numericGuard ?? true,
    shortTolerance: config.shortTolerance ?? true,
    extendedPhonetics: config.extendedPhonetics ?? true,
  });
}
