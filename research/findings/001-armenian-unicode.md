# Finding 001: Armenian Unicode normalization

## Status

Reproduced in the local Node.js runtime.

## Observation

NFKC normalization followed by lowercase conversion
does not unify all Armenian orthographic variants.

The Armenian ligature U+0587 decomposes into
U+0565 and U+0582.

The uppercase sequence containing U+054E instead
produces a different lowercase representation.

## Example

- Երևան
- ԵՐԵՎԱՆ
- ԵՐԵՒԱՆ

The first and third forms match under the current
Unicode normalization baseline.

The second form does not.

## Implication

Standard Unicode normalization alone is insufficient
for some Armenian entity-name matching scenarios.

Language-aware normalization may improve retrieval.

## Research constraints

- Preserve the standard Unicode baseline.
- Evaluate Armenian-specific rules separately.
- Do not assume universal equivalence of spellings.
- Measure potential false-positive regressions.
- Validate orthographic rules independently.

## Evidence level

Reproducible technical observation.

Not yet evidence of superiority over existing
transliteration or search libraries.
