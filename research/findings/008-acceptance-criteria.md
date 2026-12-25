# Experimental Algorithm Acceptance Criteria

## Scope

Entity-name retrieval across Armenian, Cyrillic and Latin scripts.

The challenge dataset is synthetic and publicly inspectable.
Held-out evaluation is not a blind independent evaluation.

## Primary quality targets

- Recall@1 >= 95%
- Recall@5 >= 97%
- False positive rate <= 10%

## Comparative gate

Compare against the strongest applicable development-selected
competitive baselines on the same frozen held-out split.

Report absolute counts and percentage-point differences.

A quality-based GO requires meeting the primary targets
and demonstrating a better recall versus false-positive
trade-off than the evaluated competitive baselines.

Report positive-query irrelevant results separately
from negative-query false positives.

## Engineering constraints

- Deterministic behavior
- No external services
- No corpus-specific hardcoded aliases
- No held-out tuning
- Bounded query expansion
- Zero runtime dependencies as a production design target

## Limitations

A successful synthetic benchmark supports further engineering,
not a universal multilingual accuracy claim.

Independent linguistic review, realistic production queries,
larger indexes and developer demand remain unverified.

If the quality gate fails, narrow the scope or stop.
