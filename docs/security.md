# Security and Resource Boundaries

Cross-Script Search is a synchronous, in-process search library.

## Implemented protections

- Runtime configuration and input validation.
- Validation of language profile structures.
- Raw text limit of 1024 UTF-16 code units.
- Normalized text limit of 4096 UTF-16 code units.
- Intermediate profile expansion validation.
- Duplicate document ID rejection.
- Batch validation before index mutation.
- Sparse batch rejection.
- Safe handling of prototype-like identifiers.
- Shallow immutable document snapshots.
- Reentrant operation protection per engine instance.
- Exception recovery for validation and profile failures.
- Bounded Top-K result ranking.
- Deterministic result ordering.
- Zero runtime package dependencies.

## Trust model

Custom language profiles are trusted executable JavaScript.

They are not sandboxed and must be deterministic.

Documents should be plain records with enumerable fields.
Nested metadata is not deeply cloned or frozen.

The operation guard prevents nested operations on the same
engine instance. Independent instances remain usable.

## Resource limitations

Top-K ranking bounds retained ranking entries by the
requested result limit.

It does not bound total index memory, candidate retrieval
memory, or fuzzy matching CPU consumption.

Edit distance remains quadratic in the worst case.

The library does not enforce a collection size limit,
execution deadline, or cancellation mechanism.

Applications processing untrusted workloads should apply
request limits and appropriate worker or process isolation.

## Security validation

Security validation includes malformed inputs, profile
failures, mutation consistency, Unicode boundaries,
reentrant operations, ranking parity and dependency audits.

Automated tests and dependency audits do not constitute
an independent security assessment.
