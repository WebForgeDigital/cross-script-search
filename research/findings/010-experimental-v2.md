# WebForge Experimental V2

## Development results

- 260 automated tests passed.
- 21 experimental configurations evaluated.
- 7 configurations passed the quality gate.
- Recall@1: 97.41%.
- Recall@5: 97.87%.
- False positive rate: 0/31.
- MRR: 0.9787.
- P95 latency: 0.3282 ms.

## Selected configuration

- Threshold: 0.82
- Token floor: 0.65
- Extended phonetics: enabled
- Prefix matching: enabled
- Numeric guard: enabled
- Short tolerance: enabled

The configuration is selected using development data only.

## Decision

Freeze the selected configuration before held-out evaluation.
Do not modify the algorithm using held-out results.

## Limitations

Synthetic dataset, limited negative queries, experimental
phonetic rules, linear document scanning and single-pass
latency measurements.

Zero observed false positives does not imply zero
production false positives.
