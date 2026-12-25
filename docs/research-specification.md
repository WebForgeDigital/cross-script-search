# WebForge Cross-Script Search

## Project status

Experimental research. No production release.

Created by Kirill Bereznev, founder of WebForge Digital.

## Problem

Conventional search systems may fail to match equivalent
names written using different scripts or romanization conventions.

Examples:

- Երևան / Yerevan / Erevan
- Москва / Moskva
- Գյումրի / Gyumri
- Хачатурян / Khachaturyan / Khachaturian

## Objective

Evaluate whether a reusable cross-script text preparation
and matching layer can improve search relevance and reduce
integration complexity.

## Initial language scope

- Armenian: hy
- Russian: ru
- English and Latin-script matching: en

## Future language profiles

- Georgian: ka
- Ukrainian: uk
- Greek: el
- Spanish: es
- German: de
- French: fr
- Turkish: tr
- Portuguese: pt

Additional scripts require independent linguistic validation.

## Candidate capabilities

- Unicode normalization
- Script detection
- Language-aware text normalization
- Transliteration variant generation
- Configurable aliases
- Query expansion
- Match scoring
- Search engine integration

## Design constraints

- TypeScript-first
- Framework-agnostic
- Browser and Node.js compatibility
- Deterministic behavior
- No mandatory external services
- No mandatory AI models
- Extensible language profiles
- MIT license
- Preserve original text
- Bounded variant generation
- Avoid uncontrolled false matches

## Non-goals

- General-purpose translation
- Universal linguistic correctness
- Replacing full-text search engines
- Semantic search or RAG
- Identity verification
- Automatic entity equivalence without evidence

## Competitor baselines

- Fuse.js
- MiniSearch
- FlexSearch
- uFuzzy
- Orama
- transliteration
- AnyAscii
- Unidecode

Evaluate both default and optimized configurations.

Include combinations of transliteration and fuzzy search.

## Dataset requirements

- Original-script queries
- Latin-script queries
- Alternative romanization
- Mixed-script queries
- Typographical errors
- Diacritic differences
- Ambiguous names
- Hard negatives
- No-match queries

Separate development and held-out evaluation data
by entity to reduce leakage.

Record dataset provenance and licensing.

## Evaluation metrics

- Recall@1
- Recall@5
- Precision@5
- Mean Reciprocal Rank
- False positive rate on no-match queries
- Query latency
- Index construction time
- Memory consumption
- Bundle size
- Integration complexity

## Preliminary acceptance criteria

- Reproducible benchmark results
- Target improvement of 10 percentage points in Recall@5
  over the strongest comparable baseline
- No material regression in precision
- Bounded false positive rate
- Practical integration advantages
- No test-set-specific alias tuning

Acceptance thresholds must be finalized before
held-out evaluation.

## Release gate

Do not publish a production package until its practical
advantage has been demonstrated.

If the experiment fails, narrow the scope or archive
the research rather than publish a redundant library.
