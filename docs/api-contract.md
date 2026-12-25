# Public API Contract

## Status

Proposed API for v0.1.0.

## Factory

createSearch<T>(config?: SearchConfig): SearchEngine<T>

The factory is implemented in the implementation phase.

## Documents

Documents require a non-empty string ID and text.

Additional application-specific fields are supported
through the generic document type.

Document text is preserved in search results.

## Mutation

- add: reject duplicate IDs.
- addAll: validate the entire batch before mutation.
- update: replace an existing document.
- update: reject unknown IDs.
- remove: return false for unknown IDs.
- clear: remove all documents.

Indexed fields must be snapshotted so that caller
mutation cannot silently invalidate the index.

## Search

- Default limit: 10.
- Limit must be a non-negative safe integer.
- Zero limit returns an empty result.
- Empty normalized queries return an empty result.
- Results contain the original document and match evidence.
- Equal-ranked results use deterministic ID ordering.

## Scores

Scores are ranking values, not probabilities.

Their exact range and calibration will be finalized
during implementation.

## Language profiles

Profiles provide deterministic transliteration.

Profile IDs must be unique.

Profile ordering and overlapping script support
must have documented deterministic resolution.

Built-in profiles are Armenian, Russian and Latin.

## Compatibility

- TypeScript
- Modern browsers
- Node.js
- ESM and CommonJS release targets

No network access is required.

## Non-goals

- Semantic retrieval
- General-purpose full-text indexing
- Translation
- Identity verification
- Guaranteed equivalence of personal names
