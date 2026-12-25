# Extended Challenge Benchmark

## Scope

- 123 documents
- 529 queries
- Six entity categories
- 87 development documents
- 373 development queries
- 344 positive development queries
- 29 negative development queries
- 79 competitive configurations
- 29467 top-level search operations

## Results

| Engine                               | Recall@1 | Recall@5 |    FPR |
| ------------------------------------ | -------: | -------: | -----: |
| multi-transliteration+minisearch+rrf |   92.73% |   98.84% | 86.21% |
| multi-transliteration+fuse+rrf       |   95.06% |   97.67% | 51.72% |
| transliteration+fuse                 |   94.77% |   97.38% | 48.28% |
| unidecode+levenshtein-relative       |   94.77% |   96.22% | 24.14% |
| any-ascii+osa-adaptive               |   94.48% |   95.35% | 27.59% |
| any-ascii+ufuzzy                     |   80.23% |   81.40% |  0.00% |

## Findings

The recall versus false-positive trade-off persists
across the extended synthetic corpus.

None of the 79 evaluated configurations simultaneously
achieved Recall@5 >= 97% and FPR <= 10%.

## Limitations

- Synthetic corpus without independent linguistic review.
- Only 29 negative development queries.
- No business documents in the held-out split.
- Missing ambiguous and mixed-script queries.
- Some query categories require semantic review.
- Runner displays stale informational counts.
- Held-out split has not been evaluated.
- Dataset is not yet frozen.
- Production superiority has not been demonstrated.
