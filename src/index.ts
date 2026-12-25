export type { SearchDocument, SearchEngine, SearchOptions, SearchResult, MatchKind } from "./types";

export type { LanguageProfile } from "./profiles/types";

export type { SearchConfig, IndexStrategy } from "./core/options";

export { armenian, russian, latin, defaultProfiles } from "./profiles";

export { detectScript, detectScripts } from "./core/scripts";

export type { WritingScript, DetectedScript } from "./core/scripts";

export { createSearch } from "./core/search";
