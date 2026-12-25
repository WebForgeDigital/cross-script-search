# Candidate Retrieval Architecture

## Reference implementation

The exhaustive index returns every indexed document.

It provides a correctness reference for optimized
candidate retrieval implementations.

## Complexity

- Storage: O(N) entries, excluding text storage.
- Add: expected O(1).
- Remove: expected O(1).
- Candidate enumeration: O(N).

Matching cost additionally depends on text length
and the edit-distance implementation.

## Future optimization

Candidate retrieval may use:

- Exact original-text lookup.
- Canonical representation lookup.
- Phonetic representation lookup.
- Token inverted indexes.
- Character n-gram indexes.
- Length-based filtering.

These optimizations are proposals, not implemented
production capabilities.

## Correctness requirements

Optimized retrieval must preserve relevant matches
from the exhaustive reference.

Exact, phonetic and prefix matching must not be
silently excluded by approximate candidate filtering.

Index mutations must keep all representations
consistent.

The core owns document validation and snapshotting.

Internal index entries must not be mutated after
insertion.

Candidate iteration must not overlap index mutation.

## Performance evaluation

Evaluate document collections of:

- 100
- 1000
- 10000
- 100000

Measure:

- Index build time.
- Median query latency.
- P95 query latency.
- P99 query latency.
- Memory consumption.
- Candidate reduction.
- Recall relative to exhaustive retrieval.
- Mutation cost.

Use warm-up runs and repeated measurements.

## Release policy

The exhaustive implementation remains the reference.

Optimized retrieval becomes default only after
correctness and performance validation.
