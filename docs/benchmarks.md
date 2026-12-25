# Benchmarks and research

## Frozen synthetic challenge

- 168 positive held-out queries.
- 14 negative held-out queries.
- Recall@1: 98.21%.
- Recall@5: 98.21%.
- Observed negative-query FPR: 0%.

## Real-world pilot

- 91 entities.
- 409 queries.
- Recall@5: 84.68%.
- Returned-result micro precision: 100%.
- Observed negative-query FPR: 0%.

The real-world pilot did not meet the original recall acceptance
targets.

The corpus includes multilingual translations, automatically
assigned relevance labels and relatively simple negative queries.

The results do not establish universal superiority over competing
libraries.

See [research conclusion](../validation/reports/conclusion.md)
and [performance](performance.md).

The real-world raw corpus and detailed reports are not currently
distributed in this repository.
