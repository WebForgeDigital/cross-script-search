# Independent Quality Validation

## Objective

Evaluate the production search engine against previously
unseen real-world entity names and independently assigned
relevance labels.

## Target dataset

- 500 real-world entities.
- 2000 positive queries.
- 300 negative queries.
- Armenian, Cyrillic and Latin writing systems.
- Business names, people, geographic names and products.

These are collection targets, not completed dataset counts.

## Data requirements

- Document provenance must be recorded.
- Redistribution rights must be verified.
- Query labels must not be generated from engine results.
- Real-world entities and synthetic query variants must
  be identified separately.
- Duplicate entities and aliases must be reviewed.
- Negative queries must be checked against the entire corpus.
- Existing research datasets must remain unchanged.

## Evaluation protocol

- Freeze the evaluation dataset before running benchmarks.
- Preserve the selected production configuration.
- Select competitor configurations using development data.
- Evaluate all engines against the same frozen corpus.
- Use identical result limits and relevance labels.
- Record unsuccessful configurations and errors.
- Do not tune against the independent evaluation set.

## Acceptance targets

- Recall@1 >= 0.95.
- Recall@5 >= 0.97.
- Negative query false positive rate <= 0.10.
- No regression against previous frozen datasets.
- Zero runtime dependencies.

Report ambiguous queries separately because recall at rank
one cannot reach one when multiple documents are relevant.

## Additional metrics

- Hit Rate@1 and Hit Rate@5.
- Mean Reciprocal Rank.
- Precision@5.
- Micro precision among returned results.
- Macro precision among nonempty result sets.
- Positive query irrelevant result rate.
- Negative query false positive rate.
- Wilson 95% confidence intervals for binary metrics.
- Per-category results.
- Detailed failure records.

## Limitations

Real-world entity names do not automatically make generated
queries representative of real user behavior.

Independent human relevance review is required before
claiming independently validated search quality.

Confidence intervals are descriptive when queries are
correlated or not randomly sampled.
