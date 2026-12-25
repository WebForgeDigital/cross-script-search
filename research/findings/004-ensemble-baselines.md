# Multi-representation competitive baselines

## Scope

- Dataset: v0.1.0
- Split: development
- Documents: 56
- Queries: 280
- Total competitive configurations: 63
- Ensemble configurations: 10

## Results

| Configuration                                 | Recall@5 |    FPR | P95 latency |
| --------------------------------------------- | -------: | -----: | ----------: |
| Multi-transliteration + Fuse + RRF            |   98.21% |  0.00% |   0.3901 ms |
| Original + multi-transliteration + Fuse + RRF |   98.21% |  0.00% |   0.5935 ms |
| Transliteration + Fuse                        |   97.77% |  0.00% |   0.1423 ms |
| AnyAscii + Fuse                               |   97.77% |  0.00% |   0.1321 ms |
| Multi-transliteration + MiniSearch + RRF      |   96.88% | 98.21% |   0.0247 ms |

## Findings

Multi-transliterator rank fusion improves observed
Recall@5 by approximately 0.44 percentage points
relative to the strongest single-transliterator baseline.

Adding the original representation does not improve
aggregate recall in the tested ensemble configurations.

Rank fusion does not resolve the high false positive
rate observed in the tested MiniSearch configurations.

## Candidate efficiency hypothesis

A specialized language-aware transformation layer
may reduce the need for multiple general-purpose
transliteration dependencies and repeated searches.

This hypothesis remains unvalidated.

## Limitations

- Small synthetic development dataset.
- Fixed RRF constant and equal representation weights.
- No parameter optimization.
- No memory or browser bundle measurements.
- Single-pass latency measurements.
- No independent or held-out evaluation.

The observed results do not establish production
performance or general superiority.
