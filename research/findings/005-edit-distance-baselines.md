# Edit distance competitive baselines

## Scope

- Dataset: v0.1.0
- Split: development
- Documents: 56
- Queries: 280
- Competitive configurations: 79
- Edit distance configurations: 16
- Total query evaluations: 22120

## Results

| Configuration                      | Recall@1 | Recall@5 |   FPR | P95 latency |
| ---------------------------------- | -------: | -------: | ----: | ----------: |
| Transliteration + OSA adaptive     |   98.88% |   99.11% | 0.00% |   0.1469 ms |
| AnyAscii + OSA adaptive            |   98.44% |   98.66% | 0.00% |   0.1450 ms |
| Unidecode + OSA adaptive           |   97.99% |   98.21% | 0.00% |   0.1461 ms |
| Multi-transliteration + Fuse + RRF |   97.10% |   98.21% | 0.00% |   0.3875 ms |
| Transliteration + Fuse             |   96.65% |   97.77% | 0.00% |   0.1415 ms |

## Findings

Adaptive OSA combined with transliteration achieves
the strongest observed retrieval quality.

It improves Recall@5 by approximately 0.90 percentage
points over the strongest ensemble baseline.

Its observed P95 latency is lower than that of
the multi-transliterator Fuse ensemble.

Simple full-string distance is a strong competitive
baseline for short entity-name search.

## Ceiling effect

The strongest observed Recall@5 is 99.11%.

The remaining theoretical improvement is only
0.89 percentage points on this development dataset.

The original dataset is insufficient for establishing
a substantial retrieval-quality advantage.

## Limitations

- Small synthetic city-name corpus.
- No independent linguistic validation.
- No production search logs.
- Single-pass performance measurements.
- No large-index scalability measurements.
- Full dynamic programming matrix implementation.
- OSA is not unrestricted Damerau-Levenshtein.
- No held-out evaluation.
- Zero observed false positives does not establish
  zero population false positive risk.

## Decision

Complete the initial competitive baseline matrix.

Preserve dataset v0.1.0 without modifications.

Construct a separate challenge dataset with realistic
ambiguity, alternative romanization, near-neighbor
entities, mixed scripts and hard negatives.

Do not tune the experimental algorithm against
held-out relevance labels.

No production superiority or market demand has
been established.
