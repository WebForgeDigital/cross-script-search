# Performance Validation

## Methodology

- Node.js 26.13.0
- Synthetic multilingual collections
- Collection sizes: 100, 1,000, 10,000, 100,000
- 10 distinct queries
- 2 warmup rounds
- 100 measured searches per strategy and collection size
- Search result limit: 5 during latency measurements
- Full result parity checked separately
- Heap measurements with exposed garbage collection
- 100 add, update and remove operations per strategy

## Results

| Documents | Exhaustive P95 (ms) | Optimized P95 (ms) | Candidate reduction |
| --------: | ------------------: | -----------------: | ------------------: |
|       100 |               0.135 |              0.076 |              85.90% |
|      1000 |               1.142 |              0.625 |              84.15% |
|     10000 |              11.340 |              6.999 |              82.21% |
|    100000 |             122.493 |             85.338 |              82.02% |

## Large collection results

| Metric           | Exhaustive | Optimized |
| ---------------- | ---------: | --------: |
| P50 latency (ms) |     56.155 |     9.689 |
| P95 latency (ms) |    122.493 |    85.338 |
| P99 latency (ms) |    130.358 |    86.206 |
| Build time (ms)  |    437.051 |   677.038 |
| Heap delta (MiB) |     88.149 |   186.140 |

## Correctness

- 388 automated tests passed.
- 30 test files passed.
- 941 frozen queries checked against the selected V2 reference.
- 11,292 differential comparisons across 12 configurations.
- Full result parity at all four benchmark collection sizes.
- Mutation parity checks passed.
- Both frozen dataset integrity checks passed.

## Reproduction

Run:

    node --expose-gc --import tsx benchmarks/index-comparison.ts

## Limitations

- Synthetic data is not representative of every production workload.
- Repeated names and unique numeric identifiers favor numeric filtering.
- Some fuzzy queries are slower with the optimized strategy.
- Heap measurements are approximate.
- Optimized indexing increases memory consumption and mutation costs.
- Worst-case candidate retrieval remains linear.
- Browser and independent real-world benchmarks remain pending.
- Differential testing does not establish universal equivalence for
  every possible custom profile and configuration.

## Strategy selection

The exhaustive strategy remains the default pending final QA.

The optimized strategy is available through:

    createSearch({ indexStrategy: "optimized" })

The performance gate passed for the measured synthetic workload.
This is not a public release readiness certification.
