# WebForge Cross-Script Search Architecture

## Status

Architecture draft for v0.1.0.

## Scope

Specialized cross-script entity-name retrieval.

Initial profiles:

- Armenian
- Russian
- Latin

## Principles

- Zero runtime dependencies.
- Deterministic local execution.
- Browser and Node.js compatibility.
- Explicit language profiles.
- Bounded normalization and matching.
- Preserve original document text.
- No external services.
- No corpus-specific matching rules.

## Layers

1. Public API
2. Search engine orchestration
3. Language profile registry
4. Unicode normalization
5. Candidate retrieval
6. Matching and acceptance
7. Deterministic ranking

## Dependency direction

Public API depends on the core.

Core depends on abstract contracts.

Language profiles implement normalization contracts.

Indexing and matching implement core contracts.

Production code must not import research modules.

## Search pipeline

1. Validate input.
2. Normalize query.
3. Generate bounded representations.
4. Retrieve candidates.
5. Evaluate matching evidence.
6. Apply acceptance policy.
7. Rank accepted candidates.
8. Return original documents.

## Index strategy

The exhaustive index is the correctness reference.

Optimized candidate retrieval must be evaluated
against exhaustive retrieval before becoming default.

## Research preservation

Experimental V2 remains an unchanged reference.

The selected research configuration uses:

- Similarity threshold: 0.82
- Token floor: 0.65

Production changes require regression evaluation.

## Limitations

The library is not a translation engine, semantic
search engine or identity verification system.

Language support does not guarantee linguistic
equivalence across all names and transliterations.
