import { personGroups } from "./person";
import { extendedGroups } from "./extended";
import { assembleCorpus } from "./builder";

export function generateChallengeCorpus() {
  return assembleCorpus([...personGroups, ...extendedGroups]);
}
