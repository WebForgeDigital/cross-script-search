# Matching and ranking

The search pipeline combines:

- Unicode normalization.
- Language profile transformations.
- Canonical and phonetic representations.
- Numeric identifier checks.
- Token-aware prefix matching.
- Unicode-aware edit distance.
- Configurable fuzzy matching.
- Deterministic Top-K ranking.

Exact original, canonical and phonetic matches receive different
ranking scores.

Equal scores are ordered by document ID.

Numeric protection helps distinguish product identifiers, but is not
a substitute for application-specific identifier validation.

Transliteration can collapse different names into similar forms.
