# WebForge Cross-Script Search

[![CI](https://github.com/WebForgeDigital/cross-script-search/actions/workflows/ci.yml/badge.svg)](https://github.com/WebForgeDigital/cross-script-search/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![Runtime dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)

A lightweight, zero-dependency TypeScript search engine for matching names and short text across Armenian, Cyrillic and Latin writing systems.

Built by [WebForge Digital](https://webforge.am).

[![npm version](https://img.shields.io/npm/v/@webforge-digital/cross-script-search)](https://www.npmjs.com/package/@webforge-digital/cross-script-search)
[![npm downloads](https://img.shields.io/npm/dw/@webforge-digital/cross-script-search)](https://www.npmjs.com/package/@webforge-digital/cross-script-search)
[![TypeScript](https://img.shields.io/badge/TypeScript-supported-blue.svg)](https://www.typescriptlang.org/)

## Why?

Users often search for the same name using different alphabets, romanization conventions or spelling variations.

For example:

- Armenian: Արմենպրես
- Cyrillic: Арменпресс
- Latin: Armenpress

Cross-Script Search combines Unicode normalization, transliteration, phonetic normalization and fuzzy matching in a single local search engine.

No external APIs, AI models or runtime dependencies are required.

## Features

- Armenian, Russian Cyrillic and Latin profiles.
- Cross-script matching.
- Unicode-aware normalization.
- Phonetic matching.
- Typographical error tolerance.
- Token-aware prefix matching.
- Numeric identifier protection.
- Deterministic ranking.
- Exhaustive and optimized candidate retrieval.
- Extensible language profiles.
- Mutable in-memory search index.
- TypeScript generics.
- ESM and CommonJS distributions.
- Browser-compatible ES2022 bundle.

## Installation

After the initial npm release:

```bash
npm install @webforge-digital/cross-script-search
```

## Quick start

```typescript
import { createSearch } from "@webforge-digital/cross-script-search";

const search = createSearch();

search.addAll([
  { id: "1", text: "Արմենպրես" },
  { id: "2", text: "Москва" },
  { id: "3", text: "Samsung Galaxy S24" },
]);

console.log(search.search("Armenpress"));
console.log(search.search("Moskva"));
console.log(search.search("Samsung Galaxy S24"));
```

## Typed documents

```typescript
import { createSearch, type SearchDocument } from "@webforge-digital/cross-script-search";

interface Product extends SearchDocument {
  readonly price: number;
}

const search = createSearch<Product>();

search.add({
  id: "phone",
  text: "Samsung Galaxy S24",
  price: 500,
});

const results = search.search("Samsung Galaxy S24", {
  limit: 5,
});
```

Additional document fields are preserved in search results.

## API

| Method                    | Description                  |
| ------------------------- | ---------------------------- |
| `add(document)`           | Insert a document            |
| `addAll(documents)`       | Insert a batch               |
| `update(document)`        | Replace an existing document |
| `remove(id)`              | Remove a document            |
| `clear()`                 | Clear the index              |
| `search(query, options?)` | Return ranked matches        |
| `size`                    | Number of indexed documents  |

Each search result contains a document, a score and a match kind.

Scores are ranking values, not probabilities.

## Configuration

```typescript
const search = createSearch({
  indexStrategy: "optimized",
  threshold: 0.82,
  tokenFloor: 0.65,
  prefixMatching: true,
  numericGuard: true,
  shortTolerance: true,
  extendedPhonetics: true,
});
```

The default exhaustive strategy prioritizes simplicity and lower index memory overhead.

The optimized strategy reduces candidate evaluation while preserving ranked-result parity in the tested workloads.

## Research and evaluation

The project includes reproducible synthetic research datasets, competitive baselines and regression tests.

### Frozen challenge evaluation

| Metric                      | Result |
| --------------------------- | -----: |
| Positive queries            |    168 |
| Negative queries            |     14 |
| Recall@1                    | 98.21% |
| Recall@5                    | 98.21% |
| Observed negative-query FPR |     0% |

### Real-world pilot

| Metric                          | Result |
| ------------------------------- | -----: |
| Entities                        |     91 |
| Queries                         |    409 |
| Recall@5                        | 84.68% |
| Returned-result micro precision |   100% |
| Observed negative-query FPR     |     0% |
| Typographical-error recall      | 97.67% |

The real-world pilot did not meet the original recall acceptance targets. Multilingual labels include translations that are outside the intended transliteration task.

The pilot uses automatically generated relevance labels and relatively simple negative queries. These results do not establish universal accuracy or superiority over competing libraries.

See [the research conclusion](validation/reports/conclusion.md).

## Performance

The optimized index has been evaluated against the exhaustive strategy on synthetic workloads containing up to 100,000 documents.

Performance depends on document length, query distribution, runtime and hardware.

See [performance documentation](docs/performance.md).

## Compatibility

- Node.js 22 or newer.
- ES2022-compatible browsers.
- ESM and CommonJS.
- TypeScript declarations for both module formats.

See CI results for tested runtime and browser combinations.

## Development

```bash
npm ci
npm run typecheck
npm test
npm run build
```

For package and browser smoke tests:

```bash
npx playwright install chromium firefox webkit
npm run test:package
```

## Limitations

This is an experimental v0.1.0 library.

- It is not a translation engine.
- It is not a semantic search engine.
- It is not a full-text search server.
- Transliteration can be ambiguous.
- Language coverage is intentionally limited.
- Custom profiles are trusted executable code.
- Search runs synchronously in memory.
- No independent security audit has been performed.

See [security documentation](docs/security.md).

## Documentation

- [Architecture](docs/architecture.md)
- [API contract](docs/api-contract.md)
- [Performance](docs/performance.md)
- [Security](docs/security.md)
- [Research specification](docs/research-specification.md)
- [Contributing](CONTRIBUTING.md)
- [Changelog](CHANGELOG.md)

## Examples

- [Basic cross-script search](examples/basic-search.mjs)
- [Product catalog](examples/product-catalog.mjs)
- [Custom language profile](examples/custom-profile.mjs)

Run the examples using `npm run build` followed by
`npm run test:examples`.

## Documentation index

See the [complete documentation index](docs/README.md).

## Machine-readable documentation

- [llms.txt](llms.txt): documentation index.
- [llms-full.txt](llms-full.txt): consolidated technical documentation.

Regenerate using `npm run docs:llms`.

## Community and maintenance

- [Support](SUPPORT.md)
- [Security policy](SECURITY.md)
- [Code of conduct](CODE_OF_CONDUCT.md)
- [Software citation](CITATION.cff)

## Author

Kirill Bereznev — Founder of WebForge Digital.

- [WebForge Digital](https://webforge.am)
- [GitHub organization](https://github.com/WebForgeDigital)

## Creator & Maintainer

<img src="https://raw.githubusercontent.com/WebForgeDigital/cross-script-search/main/assets/kirill-bereznev.jpg" alt="Kirill Bereznev, Founder of WebForge Digital" width="120" align="left" />

**Kirill Bereznev**

Founder & Software Engineer at WebForge Digital.

Creator of WebForge Cross-Script Search and WebForge Widget SDK.

[Official website](https://webforge.am) ·
[GitHub Organization](https://github.com/WebForgeDigital)

<br clear="all" />

## License

MIT.
