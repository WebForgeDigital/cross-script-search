# Cross-Script Search Challenge Dataset

## Purpose

Evaluate cross-script entity-name retrieval under
more challenging conditions than dataset v0.1.0.

The original dataset remains unchanged.

## Planned scope

- 300 documents
- Approximately 1800 queries
- Armenian, Russian and Latin-script names
- Six entity categories
- Development and held-out splits

## Entity categories

| Category | Target documents |
| -------- | ---------------: |
| Person   |               60 |
| City     |               50 |
| Street   |               50 |
| Business |               60 |
| Product  |               40 |
| Landmark |               40 |

## Query categories

- Original script
- Cross-script
- Alternative romanization
- Mixed script
- Typographical error
- Diacritic variation
- Ambiguous
- Hard negative
- No match

## Construction principles

1. Preserve original document text.
2. Do not generate reference labels using
   the evaluated search algorithms.
3. Record provenance for every corpus entry.
4. Distinguish synthetic and sourced examples.
5. Include realistic near-neighbor entities.
6. Include transliteration collisions.
7. Include multiple relevant documents where justified.
8. Keep related entities and collision groups
   within the same evaluation split.
9. Avoid contradictory relevance labels.
10. Do not expose relevance labels to search engines.
11. Keep translations separate from transliteration.
12. Do not tune algorithms using held-out results.

## Evaluation

Use the existing benchmark engine contract.

Evaluate all 79 initial competitive configurations
on the development split.

Report:

- Recall@1
- Recall@5
- Precision@5
- Mean reciprocal rank
- False positive rate
- Average latency
- P95 latency
- Index build time

Additionally inspect:

- Metrics by query category
- Metrics by entity category
- Metrics by script
- Ambiguous-query retrieval
- Near-neighbor false positives
- Transliteration collisions

## Acceptance criteria

Finalize quantitative acceptance criteria before
evaluating the held-out split.

Compare against the strongest applicable baseline,
not merely default search engine configurations.

A substantial improvement in retrieval quality,
efficiency or integration complexity must be
demonstrated before proceeding to production.

## Limitations

Synthetic queries are not production search logs.

Independent linguistic review has not yet
been performed.

The planned corpus size does not establish
statistical representativeness.

This dataset must not be used to claim universal
multilingual search accuracy.
