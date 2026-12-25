import { createExperimentalV2 } from "./engine-v2";

export const selectedOptions = Object.freeze({
  name: "webforge-v2-selected",
  threshold: 0.82,
  tokenFloor: 0.65,
  extendedPhonetics: true,
  prefixMatching: true,
  numericGuard: true,
  shortTolerance: true,
});

export function createSelectedEngine() {
  return createExperimentalV2(selectedOptions);
}
