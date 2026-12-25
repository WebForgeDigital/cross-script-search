import type { SearchConfig, ResolvedSearchConfig } from "./options";

import { defaultProfiles } from "../profiles";

export function resolveConfig(config: SearchConfig = {}): ResolvedSearchConfig {
  if (config === null || typeof config !== "object" || Array.isArray(config)) {
    throw new TypeError("Invalid search configuration");
  }

  for (const key of [
    "prefixMatching",
    "numericGuard",
    "shortTolerance",
    "extendedPhonetics",
  ] as const) {
    if (config[key] !== undefined && typeof config[key] !== "boolean") {
      throw new TypeError(`Invalid boolean option: ${key}`);
    }
  }

  for (const key of ["threshold", "tokenFloor"] as const) {
    if (config[key] !== undefined && typeof config[key] !== "number") {
      throw new TypeError(`Invalid numeric option: ${key}`);
    }
  }

  if (config.profiles !== undefined && !Array.isArray(config.profiles)) {
    throw new TypeError("Profiles must be an array");
  }

  if (config.indexStrategy === null) {
    throw new TypeError("Invalid index strategy");
  }

  const threshold = config.threshold ?? 0.82;
  const tokenFloor = config.tokenFloor ?? 0.65;

  for (const value of [threshold, tokenFloor]) {
    if (!Number.isFinite(value) || value < 0 || value > 1) {
      throw new RangeError("Invalid matching threshold");
    }
  }

  const indexStrategy = config.indexStrategy ?? "exhaustive";

  if (indexStrategy !== "exhaustive" && indexStrategy !== "optimized") {
    throw new RangeError("Invalid index strategy");
  }

  return Object.freeze({
    indexStrategy,
    profiles: Object.freeze([...(config.profiles ?? defaultProfiles)]),
    threshold,
    tokenFloor,
    prefixMatching: config.prefixMatching ?? true,
    numericGuard: config.numericGuard ?? true,
    shortTolerance: config.shortTolerance ?? true,
    extendedPhonetics: config.extendedPhonetics ?? true,
  });
}
