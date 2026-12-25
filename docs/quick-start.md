# Quick start

```typescript
import { createSearch } from "@webforge-digital/cross-script-search";

const search = createSearch();

search.addAll([
  { id: "hy", text: "Արմենպրես" },
  { id: "ru", text: "Москва" },
  { id: "en", text: "Samsung Galaxy S24" },
]);

console.log(search.search("Armenpress"));
console.log(search.search("Moskva"));
console.log(search.search("Samsung Galaxy S24"));
```

Results are ranked by score. Each result contains the original
document snapshot, score and match kind.
