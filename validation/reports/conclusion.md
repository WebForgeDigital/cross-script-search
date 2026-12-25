# Independent Pilot Conclusion

## Results

- 91 real-world entities.
- 409 queries: 359 positive and 50 negative.
- Recall@1: 84.68%.
- Recall@5: 84.68%.
- Returned-result micro precision: 100%.
- Negative-query false positive rate: 0%.
- Original-script recall: 100%.
- Typographical-error recall: 97.67%.
- Multilingual-label recall: 70.88%.
- Identical ranked document IDs across both index strategies.

## Competitive validation

81 configurations and 33,129 search operations.

WebForge V2 ranked 12th under the benchmark sorting policy.

Multi-transliteration + MiniSearch + RRF achieved
92.76% recall@5 with 0% observed negative-query FPR.

No configuration passed the original quality gate.

## Release decision

Conditional GO for an experimental v0.1.0 release.

The independent pilot did not meet the original recall targets.
This result must not be represented as a passed quality gate.

The library is a cross-script matching engine, not a
translation or semantic search engine.

## Limitations

- Small, nonrandom corpus.
- Automatically assigned relevance labels.
- Multilingual labels include translations.
- Synthetic negative queries are relatively easy.
- No independent human relevance review.
- No universal superiority claim.
- Source redistribution review remains pending.

The production algorithm remains unchanged.
