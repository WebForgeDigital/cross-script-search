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

  const strata = new Map<string, string[]>();

  for (const group of groups) {
    const categories = [
      ...new Set(
        corpus.entities
          .filter((entity) => entity.leakageGroup === group)
          .map((entity) => entity.category),
      ),
    ].sort();

    const key = categories.join("+");
    const members = strata.get(key) ?? [];
    members.push(group);
    strata.set(key, members);
  }

  const assignments: ChallengeSplitAssignment[] = [];

  for (const [, members] of [...strata.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const ranked = members
      .map((group) => ({
        group,
        rank: hash(JSON.stringify([seed, group])),
      }))
      .sort((a, b) => a.rank.localeCompare(b.rank) || a.group.localeCompare(b.group));

    const heldOutCount =
      members.length === 1
        ? 0
        : Math.min(members.length - 1, Math.max(1, Math.round(members.length * heldOutRatio)));

    assignments.push(
      ...ranked.map(({ group }, index) => ({
        leakageGroup: group,
        split: index < heldOutCount ? ("held-out" as const) : ("development" as const),
      })),
    );
  }

  if (!assignments.some((item) => item.split === "held-out")) {
    const ranked = [...groups]
      .map((group) => ({
        group,
        rank: hash(JSON.stringify([seed, group])),
      }))
      .sort((a, b) => a.rank.localeCompare(b.rank) || a.group.localeCompare(b.group));

    const heldOutCount = Math.min(
      groups.length - 1,
      Math.max(1, Math.round(groups.length * heldOutRatio)),
    );

    return ranked.map(({ group }, index) => ({
      leakageGroup: group,
      split: index < heldOutCount ? "held-out" : "development",
    }));
  }

  return assignments;
}
