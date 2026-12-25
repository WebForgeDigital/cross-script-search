# Competitive failure analysis

## Experimental scope

- Dataset: v0.1.0
- Split: development only
- Documents: 56
- Queries: 280
- Positive queries: 224
- Negative queries: 56
- Selected engines: 6
- Total evaluated query executions: 1680

## Results

| Engine                     | Recall@5 | False positive rate |
| -------------------------- | -------: | ------------------: |
| transliteration+fuse       |   97.77% |               0.00% |
| any-ascii+fuse             |   97.77% |               0.00% |
| transliteration+orama      |   97.77% |              98.21% |
| unidecode+fuse             |   96.88% |               0.00% |
| transliteration+minisearch |   95.98% |              96.43% |
| any-ascii+ufuzzy           |   88.84% |               0.00% |

## Candidate technical gaps

### G01: Alternative romanization

Single-output transliteration does not consistently
represent alternative romanization conventions.

Observed examples:

- Vaiq / Vayk
- Charencavan / Charentsavan
- Lipeck / Lipetsk

Hypothesis: bounded language-aware variant generation
may improve retrieval.

### G02: Context-sensitive normalization

Transliteration punctuation and Unicode normalization
can introduce additional differences.

Hypothesis: context-aware normalization may reduce
unnecessary matching penalties.

### G03: Short-query typo tolerance

Observed missed matches:

- Omk / Omsk
- Tvr / Tver

Hypothesis: length-aware edit distance may improve
short-query recall without excessive false positives.

### G04: Ranking discrimination

Observed ranking errors:

- Sohi: Sochi is not ranked first.
- Tosk: Tomsk is not ranked first.

Hypothesis: full-string similarity and explicit match
priorities may improve ranking.

### G05: False positive rejection

Some token-based configurations return documents
for negative queries containing a known city name.

Hypothesis: query coverage and confidence filtering
may improve rejection in entity-name search.

These results do not imply that partial matching is
undesirable in general-purpose full-text search.

## Collision analysis

No cross-entity exact transliteration collisions
were observed among the 56 development documents
for the three tested transliteration normalizers.

This does not establish general collision resistance.

## Limitations

- Small synthetic city-name dataset.
- Only one ambiguous query.
- Negative queries are mechanically constructed.
- No independent linguistic validation.
- No production search logs.
- No held-out evaluation.
- Selected configurations are not exhaustive.
- Failure analyzer has no dedicated unit tests yet.
- Observed zero false positives does not establish
  a population false positive rate of zero.

## Ceiling effect

The strongest observed Recall@5 is 97.77%.

A ten-percentage-point improvement is mathematically
impossible on this development dataset.

A more challenging independently constructed dataset
is required before finalizing acceptance thresholds.

## Next steps

1. Evaluate original-plus-transliteration baselines.
2. Evaluate multi-transliterator combinations.
3. Evaluate simple normalization and edit-distance baselines.
4. Construct a separate challenge dataset.
5. Freeze evaluation methodology.
6. Implement experimental matching components.
7. Perform ablation and comparative evaluation.

Do not hardcode benchmark entity names or expected answers.

No production superiority or market demand has been
established by this experiment.
