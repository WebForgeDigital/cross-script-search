# API reference

## createSearch

```typescript
createSearch<T extends SearchDocument>(
  options?: SearchConfig
): SearchEngine<T>
```

Creates an independent in-memory search engine.

## SearchDocument

```typescript
interface SearchDocument {
  readonly id: string;
  readonly text: string;
}
```

Additional fields can be supplied through generic document types.

## SearchEngine

| Member                  | Return type             | Description                  |
| ----------------------- | ----------------------- | ---------------------------- |
| size                    | number                  | Indexed document count       |
| add(document)           | void                    | Insert a document            |
| addAll(documents)       | void                    | Insert a batch               |
| update(document)        | void                    | Replace an existing document |
| remove(id)              | boolean                 | Remove a document            |
| clear()                 | void                    | Remove all documents         |
| search(query, options?) | readonly SearchResult[] | Retrieve ranked results      |

## SearchOptions

The optional limit is a nonnegative safe integer.
The default is 10.

## SearchResult

Contains document, score and match.

Match kinds:

- original
- canonical
- phonetic
- prefix
- fuzzy

Scores are ranking values, not confidence probabilities.

## Language profiles

The package exports armenian, russian, latin and defaultProfiles.

See [language profiles](language-profiles.md).

## Script detection

detectScript and detectScripts provide Unicode writing-system detection.

See [API contract](api-contract.md) for additional behavioral details.
