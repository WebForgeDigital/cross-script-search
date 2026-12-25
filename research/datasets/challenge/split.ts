import { createHash } from "node:crypto";

import type { ChallengeCorpus, ChallengeSplitAssignment } from "./types";

import { validateChallengeCorpus } from "./validate";

function hash(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function createChallengeSplit(
  corpus: ChallengeCorpus,
  seed = "webforge-challenge-v0.2.0",
  heldOutRatio = 0.3,
): ChallengeSplitAssignment[] {
  validateChallengeCorpus(corpus);

  if (!Number.isFinite(heldOutRatio) || heldOutRatio <= 0 || heldOutRatio >= 1) {
    throw new Error("Invalid held-out ratio");
  }

  const groups = [...new Set(corpus.entities.map((entity) => entity.leakageGroup))];

  if (groups.length < 2) {
    throw new Error("At least two leakage groups are required");
  }

  const ranked = groups
    .map((group) => ({
      group,
      rank: hash(JSON.stringify([seed, group])),
    }))
    .sort((a, b) =>
      a.rank < b.rank
        ? -1
        : a.rank > b.rank
          ? 1
          : a.group < b.group
            ? -1
            : a.group > b.group
              ? 1
              : 0,
    );

  const heldOutCount = Math.min(
    groups.length - 1,
    Math.max(1, Math.round(groups.length * heldOutRatio)),
  );

  return ranked.map(({ group }, index) => ({
    leakageGroup: group,
    split: index < heldOutCount ? "held-out" : "development",
  }));
}
