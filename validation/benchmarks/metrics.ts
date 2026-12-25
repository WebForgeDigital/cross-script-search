export interface QueryObservation {
  readonly queryId: string;
  readonly category: string;
  readonly relevantIds: readonly string[];
  readonly returnedIds: readonly string[];
}

export function wilsonInterval(
  successes: number,
  total: number,
  z = 1.959963984540054,
): readonly [number, number] | null {
  if (
    !Number.isSafeInteger(successes) ||
    !Number.isSafeInteger(total) ||
    successes < 0 ||
    total < successes ||
    !Number.isFinite(z) ||
    z <= 0
  ) {
    throw new RangeError("Invalid interval parameters");
  }

  if (total === 0) return null;

  const p = successes / total;
  const z2 = z * z;
  const denominator = 1 + z2 / total;

  const center = (p + z2 / (2 * total)) / denominator;

  const margin = (z * Math.sqrt((p * (1 - p)) / total + z2 / (4 * total * total))) / denominator;

  return [Math.max(0, center - margin), Math.min(1, center + margin)];
}

function ratio(numerator: number, denominator: number): number | null {
  return denominator === 0 ? null : numerator / denominator;
}

export function summarize(observations: readonly QueryObservation[]) {
  let positive = 0;
  let negative = 0;
  let hit1 = 0;
  let hit5 = 0;
  let falsePositive = 0;
  let recall1 = 0;
  let recall5 = 0;
  let reciprocalRank = 0;
  let fixedPrecision5 = 0;
  let returned = 0;
  let relevantReturned = 0;
  let nonempty = 0;
  let macroPrecision = 0;
  let positiveReturned = 0;
  let positiveIrrelevant = 0;

  for (const row of observations) {
    const relevant = new Set(row.relevantIds);
    const results = row.returnedIds;

    if (
      relevant.size !== row.relevantIds.length ||
      new Set(results).size !== results.length ||
      results.length > 5
    ) {
      throw new Error("Invalid query observation");
    }

    const hits = results.filter((id) => relevant.has(id)).length;

    returned += results.length;
    relevantReturned += hits;

    if (results.length > 0) {
      nonempty++;
      macroPrecision += hits / results.length;
    }

    if (relevant.size === 0) {
      negative++;

      if (results.length > 0) {
        falsePositive++;
      }

      continue;
    }

    positive++;

    positiveReturned += results.length;
    positiveIrrelevant += results.length - hits;

    const firstHit = results[0] !== undefined && relevant.has(results[0]);

    const firstRank = results.findIndex((id) => relevant.has(id));

    hit1 += Number(firstHit);
    hit5 += Number(hits > 0);

    recall1 += Number(firstHit) / relevant.size;
    recall5 += hits / relevant.size;
    fixedPrecision5 += hits / 5;

    reciprocalRank += firstRank === -1 ? 0 : 1 / (firstRank + 1);
  }

  return {
    queries: observations.length,
    positive,
    negative,
    hit1,
    hit5,
    falsePositive,
    returned,
    relevantReturned,
    positiveIrrelevant,

    hitRateAt1: ratio(hit1, positive),
    hitRateAt5: ratio(hit5, positive),

    recallAt1: ratio(recall1, positive),
    recallAt5: ratio(recall5, positive),

    precisionAt5: ratio(fixedPrecision5, positive),

    meanReciprocalRank: ratio(reciprocalRank, positive),

    microPrecision: ratio(relevantReturned, returned),

    macroPrecision: ratio(macroPrecision, nonempty),

    positiveIrrelevantRate: ratio(positiveIrrelevant, positiveReturned),

    falsePositiveRate: ratio(falsePositive, negative),

    confidence95: {
      hitRateAt1: wilsonInterval(hit1, positive),
      hitRateAt5: wilsonInterval(hit5, positive),
      falsePositiveRate: wilsonInterval(falsePositive, negative),
    },
  };
}
