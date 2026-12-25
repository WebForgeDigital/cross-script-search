# Challenge Person Corpus Pilot

## Scope

- 60 synthetic person documents
- 260 total queries
- 42 development documents
- 182 development queries
- 168 positive queries
- 14 negative queries
- 79 competitive configurations
- 14378 top-level search operations
- Held-out split not evaluated

## Results

| Configuration                        | Recall@1 | Recall@5 |    FPR |
| ------------------------------------ | -------: | -------: | -----: |
| unidecode+orama                      |   57.74% |   99.40% | 92.86% |
| multi-transliteration+minisearch+rrf |   94.05% |   98.21% |   100% |
| multi-transliteration+fuse+rrf       |   94.05% |   97.62% | 64.29% |
| unidecode+levenshtein-relative       |   95.24% |   97.02% | 28.57% |
| transliteration+fuse                 |   93.45% |   96.43% |    50% |
| transliteration+osa-adaptive         |   92.26% |   92.86% | 42.86% |
| any-ascii+ufuzzy                     |   75.60% |   76.79% |     0% |

## Findings

The person corpus exposes a recall versus false-positive
trade-off not observed as strongly in the original city corpus.

High recall alone is insufficient for entity-name retrieval.

Candidate research directions:

- Token-level matching
- Full-query coverage
- Language-aware normalization
- Length-aware acceptance thresholds
- Exact-match priority
- Near-neighbor discrimination

## Limitations

Only fourteen negative development queries were evaluated.
One negative query changes FPR by approximately 7.14
percentage points.

The corpus is synthetic and lacks independent linguistic review.

The pilot does not establish production superiority.

The initial runner displayed stale informational corpus counts.
The actual evaluation used the challenge development split.

No held-out tuning or evaluation has been performed.
