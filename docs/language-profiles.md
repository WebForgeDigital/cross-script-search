# Language profiles

Built-in profiles cover Armenian, Russian Cyrillic and Latin text.

Writing-system detection does not imply support for every language
using that writing system.

## Custom profile interface

```typescript
interface LanguageProfile {
  readonly id: string;
  readonly scripts: readonly string[];
  supports(character: string): boolean;
  transliterate(text: string): string;
}
```

Profiles should use unique IDs and deterministic transformations.

The transliterate method receives complete text, not only an
individual character.

Custom profiles are trusted executable code. They are not sandboxed.

See [custom profile example](../examples/custom-profile.mjs).
