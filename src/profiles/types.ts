export interface LanguageProfile {
  readonly id: string;

  readonly scripts: readonly string[];

  supports(character: string): boolean;

  transliterate(text: string): string;
}

export interface ProfileRegistry {
  readonly profiles: readonly LanguageProfile[];

  get(id: string): LanguageProfile | undefined;

  resolve(character: string): LanguageProfile | undefined;
}
