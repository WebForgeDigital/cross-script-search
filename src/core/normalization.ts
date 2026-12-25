export interface PreparedText {
  readonly original: string;

  readonly canonical: string;

  readonly phonetic: string;

  readonly tokens: readonly string[];

  readonly phoneticTokens: readonly string[];

  readonly numbers: readonly string[];
}

export interface TextNormalizer {
  prepare(text: string): PreparedText;
}
