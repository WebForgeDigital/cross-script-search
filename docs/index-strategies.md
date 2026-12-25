# Index strategies

## Exhaustive

The default strategy evaluates indexed documents directly.

It prioritizes simpler retrieval and lower index memory overhead.

## Optimized

Uses posting maps and candidate bounds to reduce matching work.

The optimized and exhaustive strategies produced identical ranked
results in the existing parity regression suite.

This is tested evidence, not a mathematical guarantee for every
possible custom profile or input.

See [performance](performance.md) for synthetic scale measurements.
