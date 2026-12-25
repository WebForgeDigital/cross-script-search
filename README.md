# WebForge Cross-Script Search

![Status](https://img.shields.io/badge/status-experimental-orange)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)

Framework-agnostic TypeScript research project for cross-script
search, multilingual text matching, and search engine integration.

Created by **Kirill Bereznev**, founder of
[WebForge Digital](https://webforge.am).

## Project status

Experimental research and technical validation.

The package is not yet available on npm.
No production API or performance guarantees are provided.

## The problem

Users frequently search for information using a different
writing system or romanization convention from the original data.

| Original text | Example search queries     |
| ------------- | -------------------------- |
| Երևան         | Yerevan, Erevan            |
| Գյումրի       | Gyumri, Gumri              |
| Москва        | Moskva                     |
| Хачатурян     | Khachaturyan, Khachaturian |
| Córdoba       | Cordoba                    |

Conventional search and single-variant transliteration
may not cover all of these scenarios.

## Research objectives

- Unicode-aware text normalization
- Script detection
- Language-aware transliteration variants
- Configurable aliases
- Cross-script text matching
- Query expansion and relevance scoring
- Integration with existing search engines

These are research objectives, not implemented features.

## Initial language scope

| Language | Code | Status  |
| -------- | ---- | ------- |
| Armenian | hy   | Planned |
| Russian  | ru   | Planned |
| English  | en   | Planned |

Additional language profiles will be evaluated independently.

## Research methodology

The project evaluates existing transliteration libraries,
fuzzy search libraries, and full-text search engines.

The objective is to demonstrate measurable improvements
in search relevance and integration simplicity.

See the [Research Specification](docs/research-specification.md).

## Development

```bash
npm ci
npm run typecheck
npm test
npm run format:check
```

## Creator and maintainer

**Kirill Bereznev**

Founder and Software Engineer at WebForge Digital.

- [WebForge Digital](https://webforge.am)
- [GitHub Organization](https://github.com/WebForgeDigital)
- [WebForge Widget SDK](https://github.com/WebForgeDigital/widget-sdk)

## License

MIT. See [LICENSE](LICENSE).
