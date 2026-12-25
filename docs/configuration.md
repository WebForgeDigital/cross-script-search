# Configuration

| Option            | Default         |
| ----------------- | --------------- |
| indexStrategy     | exhaustive      |
| threshold         | 0.82            |
| tokenFloor        | 0.65            |
| prefixMatching    | true            |
| numericGuard      | true            |
| shortTolerance    | true            |
| extendedPhonetics | true            |
| profiles          | defaultProfiles |

Threshold and tokenFloor accept finite numbers between zero and one.

Lower thresholds may increase recall and irrelevant matches.

The optimized strategy is optional and can consume more memory.

Custom profiles replace the default profile list when explicitly supplied.

```typescript
import { createSearch } from "@webforge-digital/cross-script-search";

const search = createSearch({
  indexStrategy: "optimized",
  threshold: 0.82,
  tokenFloor: 0.65,
});
```
