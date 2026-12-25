# Final Competitive Leaderboard

## Frozen dataset

- Version: 0.2.0
- Documents: 129
- Queries: 541
- Entity categories: 6
- Query categories: 9
- Development: 87 documents, 359 queries
- Held-out: 42 documents, 182 queries
- Development positive queries: 328
- Development negative queries: 31
- Competitive configurations: 79
- Top-level search operations: 28361
- Tests: 237 passed

## Development results

| Engine                                  | Recall@1 | Recall@5 |    FPR |
| --------------------------------------- | -------: | -------: | -----: |
| unidecode+orama                         |   67.99% |   98.78% | 83.87% |
| multi-transliteration+minisearch+rrf    |   92.23% |   98.78% | 87.10% |
| original+multi-transliteration+fuse+rrf |   93.75% |   97.56% | 58.06% |
| transliteration+fuse                    |   93.29% |   96.95% | 51.61% |
| unidecode+levenshtein-relative          |   93.29% |   94.82% | 22.58% |
| any-ascii+osa-adaptive                  |   92.68% |   93.60% | 25.81% |
| any-ascii+ufuzzy                        |   76.98% |   78.66% |  0.00% |

## Conclusion

None of the evaluated configurations simultaneously
achieved Recall@5 >= 97% and FPR <= 10%.

The observed trade-off justifies experimental algorithm
development for cross-script entity-name retrieval.

## Limitations

- Synthetic corpus.
- Smaller than the initial corpus size target.
- No independent linguistic review.
- Only 31 development and 14 held-out negative queries.
- Limited ambiguous and mixed-script coverage.
- Held-out results have not been evaluated.
- Production superiority and market demand remain unverified.

## Decision

Proceed to experimental algorithm development.
Keep the frozen dataset unchanged.
Do not tune against held-out results.
