# Contributing

Contributions are welcome.

## Development

```bash
npm ci
npm run typecheck
npm test
npm run format:check
npm run build
```

## Pull requests

- Explain the problem and proposed solution.
- Add regression tests for behavioral changes.
- Preserve deterministic search behavior.
- Avoid unnecessary runtime dependencies.
- Document changes to matching policies.
- Do not modify frozen evaluation datasets to improve reported results.
- Include reproducible evidence for performance or accuracy claims.

Language profile contributions should include examples, known ambiguities and tests.
