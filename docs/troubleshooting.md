# Troubleshooting

## No result for a translated name

The engine performs cross-script matching, not translation.
Add application-specific aliases where needed.

## Too many irrelevant results

Review threshold, tokenFloor and the selected language profiles.

## Product model numbers do not match

Numeric protection may intentionally reject differing identifiers.

## Search is slow

Measure the actual workload. Compare exhaustive and optimized indexes.

Consider running synchronous searches inside a worker for large
or latency-sensitive browser workloads.

## Browser installation problems

Install the required Playwright browsers before package smoke tests.
