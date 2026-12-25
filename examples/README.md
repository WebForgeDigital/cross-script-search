# Examples

Build the library before running examples:

```bash
npm ci
npm run build
npm run test:examples
```

- basic-search.mjs: cross-script retrieval.
- product-catalog.mjs: numeric protection and document updates.
- custom-profile.mjs: minimal custom profile demonstration.

The Greek demonstration is illustrative and is not a complete
Greek language profile.

Examples import the local build. External applications should import
@webforge-digital/cross-script-search.
