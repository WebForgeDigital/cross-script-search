# Finding 002: Orama Unicode search behavior

## Environment

- Orama: 3.1.18
- Node.js: 26.13.0
- Custom Unicode tokenizer
- NFKC normalization and lowercase conversion

## Observations

The custom tokenizer correctly processes Armenian,
Cyrillic and Latin text.

Inspection of the internal Radix index confirms that
the corresponding Unicode tokens are stored.

| Mode        | Successful self-matches |
| ----------- | ----------------------: |
| Default     |                     5/5 |
| Exact       |                     2/5 |
| Tolerance 1 |                     5/5 |
| Tolerance 2 |                     5/5 |

The exact mode failed to retrieve the indexed Armenian
and Cyrillic examples while retrieving Latin examples.

## Interpretation

The observed limitation occurs after tokenization
and indexing.

The precise implementation-level root cause has not
been established.

This finding does not imply that Orama lacks general
Unicode support.

## Benchmark decision

Include default, exact, tolerance-based and normalized
Unicode configurations, as well as the built-in
Armenian language profile.

Do not modify upstream dependencies.

The custom tokenizer does not perform transliteration
or use dataset-specific aliases.

These observations are version-specific and should be
retested when upgrading Orama.
