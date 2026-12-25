import type { LanguageProfile } from "./types";

export const latin: LanguageProfile = Object.freeze({
  id: "latin",
  scripts: Object.freeze(["Latin"]),

  supports(character: string): boolean {
    return /^\p{Script=Latin}$/u.test(character);
  },

  transliterate(text: string): string {
    return text;
  },
});
