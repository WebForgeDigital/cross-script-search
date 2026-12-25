# Final Held-Out Evaluation

## Reproducibility

- Algorithm commit: 42f65ce
- Dataset: challenge v0.2.0
- SHA-256: aeb743dd0553bb2a8240d9c5c143f24b726483e4474359ae083c2d3ea6f3347a
- Held-out documents: 42
- Held-out queries: 182
- Positive queries: 168
- Negative queries: 14
- Competitive configurations: 79
- WebForge configurations: 2
- Search operations: 14742
- Automated tests: 260 passed

## Selected algorithm

- Threshold: 0.82
- Token floor: 0.65
- Configuration frozen before held-out evaluation.

## Results

| Engine                         | Recall@1 | Recall@5 |    FPR |
| ------------------------------ | -------: | -------: | -----: |
| WebForge V2                    |   98.21% |   98.21% |  0.00% |
| WebForge V1                    |   99.40% |  100.00% | 28.57% |
| Transliteration + Fuse         |   98.21% |   99.40% | 35.71% |
| AnyAscii + Orama               |   82.74% |   99.40% | 85.71% |
| MiniSearch RRF                 |   94.05% |   98.81% | 78.57% |
| Transliteration + OSA relative |   95.24% |   95.83% | 28.57% |
| AnyAscii + uFuzzy              |   77.98% |   79.17% |  0.00% |

## WebForge V2 metrics

- Recall@1: 0.9821428571428571
- Recall@5: 0.9821428571428571
- Precision@5: 0.196428571428571
- MRR: 0.9821428571428571
- False positives: 0/14
- P95 latency: 0.212208 ms
- Index build time: 0.529125 ms

## Quality gate

- Recall@1 >= 95%: PASS
- Recall@5 >= 97%: PASS
- FPR <= 10%: PASS

No evaluated competitive configuration passed all
three quality thresholds simultaneously.

## Limitations

- Synthetic dataset.
- No independent linguistic review.
- Only 14 held-out negative queries.
- Public held-out corpus is not a blind external benchmark.
- Precision@5 uses a fixed denominator.
- Returned-result precision requires separate evaluation.
- Limited language and entity coverage.
- Single-pass performance measurements.
- Linear document scanning.
- Large-scale performance remains unverified.
- Competitors were evaluated with selected configurations,
  not every possible configuration.
- Production superiority is not established.

No further algorithm tuning may use this held-out
dataset as an independent validation set.
