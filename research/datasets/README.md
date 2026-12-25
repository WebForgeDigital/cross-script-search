# Cross-Script Search Benchmark Dataset

## Version

0.1.0

Status: frozen preliminary research dataset.

## Purpose

Evaluate cross-script entity-name retrieval using
existing search engines and experimental normalization
and matching algorithms.

## Dataset composition

- 80 geographic entities.
- 35 Armenian-script documents.
- 35 Cyrillic-script documents.
- 10 Latin-script documents.
- 400 unique normalized queries.
- 320 positive queries.
- 80 negative queries.

## Query categories

| Category                 | Count |
| ------------------------ | ----: |
| Original script          |    80 |
| Cross-script             |    70 |
| Alternative romanization |    66 |
| Typographical error      |    53 |
| Mixed script             |    40 |
| Hard negative            |    40 |
| No match                 |    40 |
| Diacritic                |    10 |
| Ambiguous                |     1 |

## Evaluation splits

Development:

- 56 documents.
- 280 queries.
- 224 positive queries.
- 56 negative queries.

Held-out:

- 24 documents.
- 120 queries.
- 96 positive queries.
- 24 negative queries.

Entities do not overlap between splits.

The held-out split is public and is not a blind test set.

## Relevance model

The benchmark evaluates entity-name matching rather
than general full-text retrieval.

Multiple relevant documents are permitted.

Negative queries have no relevant document in the
corresponding evaluation corpus.

Hard-negative queries represent synthetic entity
names that contain a known city name.

These labels are not necessarily appropriate for
general-purpose document search.

## Provenance

Geographic names and romanization variants were
manually assembled for this research project.

Typographical errors, mixed-script queries and
negative queries are synthetically generated.

No private user search logs were used.

Project-authored dataset material is distributed
under the repository MIT license.

## Limitations

- Small geographic corpus.
- Synthetic query distribution.
- No independent linguistic review.
- No real user query logs.
- Public held-out labels.
- Only one ambiguous query.
- No held-out ambiguous queries.
- Mechanically generated mixed-script variants.
- Latin-script documents use the temporary en label.
- Separate indexes are constructed for each split.
- Entity-level relevance assumptions may differ
  from ordinary full-text search expectations.

This dataset is suitable for preliminary algorithm
comparison, not production quality certification.

## Benchmark integrity

- Do not modify version 0.1.0 after freezing.
- Dataset changes require a new dataset version.
- Do not tune algorithms against held-out results.
- Do not use entity IDs or relevance labels as
  search algorithm inputs.
- Do not use corpus romanization fields as hidden
  index aliases.
- Any external dictionaries must be documented
  and evaluated under comparable baseline conditions.
- Report results separately by query category.
- Evaluate hard negatives separately from easy negatives.
- Independent evaluation is required before claiming
  generalizable search quality improvements.

## Reproducibility

The frozen JSON file and SHA-256 manifest are
stored in the frozen directory.

The verification command checks both the checksum
and deterministic dataset regeneration.
