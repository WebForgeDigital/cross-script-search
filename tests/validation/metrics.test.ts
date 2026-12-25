import { describe, expect, it } from "vitest";

import { summarize, wilsonInterval } from "../../validation/benchmarks/metrics";

describe("Independent validation metrics", () => {
  it("distinguishes recall from hit rate", () => {
    const result = summarize([
      {
        queryId: "q1",
        category: "ambiguous",
        relevantIds: ["a", "b"],
        returnedIds: ["a", "b"],
      },
    ]);

    expect(result.hitRateAt1).toBe(1);
    expect(result.recallAt1).toBe(0.5);
    expect(result.recallAt5).toBe(1);
  });

  it("measures irrelevant returned results", () => {
    const result = summarize([
      {
        queryId: "q1",
        category: "cross-script",
        relevantIds: ["a"],
        returnedIds: ["b", "a"],
      },
    ]);

    expect(result.microPrecision).toBe(0.5);
    expect(result.positiveIrrelevantRate).toBe(0.5);
    expect(result.meanReciprocalRank).toBe(0.5);
    expect(result.precisionAt5).toBe(0.2);
  });

  it("counts false positives on negative queries", () => {
    const result = summarize([
      {
        queryId: "q1",
        category: "hard-negative",
        relevantIds: [],
        returnedIds: ["a"],
      },
      {
        queryId: "q2",
        category: "no-match",
        relevantIds: [],
        returnedIds: [],
      },
    ]);

    expect(result.falsePositiveRate).toBe(0.5);
    expect(result.falsePositive).toBe(1);
    expect(result.recallAt1).toBeNull();
  });

  it("does not treat missing observations as zero", () => {
    const result = summarize([]);

    expect(result.microPrecision).toBeNull();
    expect(result.falsePositiveRate).toBeNull();
    expect(result.confidence95.hitRateAt1).toBeNull();
  });

  it("rejects duplicate returned IDs", () => {
    expect(() =>
      summarize([
        {
          queryId: "q1",
          category: "original-script",
          relevantIds: ["a"],
          returnedIds: ["a", "a"],
        },
      ]),
    ).toThrow();
  });

  it("computes a nonzero upper bound for zero failures", () => {
    const interval = wilsonInterval(0, 14)!;

    expect(interval[0]).toBeCloseTo(0);
    expect(interval[1]).toBeCloseTo(0.2153, 3);
  });

  it("reduces uncertainty with more observations", () => {
    expect(wilsonInterval(0, 300)![1]).toBeLessThan(wilsonInterval(0, 14)![1]);
  });

  it("rejects invalid interval parameters", () => {
    expect(() => wilsonInterval(2, 1)).toThrow();
    expect(() => wilsonInterval(-1, 10)).toThrow();
    expect(() => wilsonInterval(1, 10, 0)).toThrow();
  });
});
