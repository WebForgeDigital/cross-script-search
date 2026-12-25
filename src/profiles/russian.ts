import type { LanguageProfile } from "./types";

const mapping: Record<string, string> = {
  а: "a",
  б: "b",
  в: "v",
  г: "g",
  д: "d",
  е: "e",
  ё: "yo",
  ж: "zh",
  з: "z",
  и: "i",
  й: "y",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ф: "f",
  х: "kh",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  щ: "shch",
  ъ: "",
  ы: "y",
  ь: "",
  э: "e",
  ю: "yu",
  я: "ya",
};

export const russian: LanguageProfile = Object.freeze({
  id: "ru",
  scripts: Object.freeze(["Cyrillic"]),

  supports(character: string): boolean {
    return /^\p{Script=Cyrillic}$/u.test(character);
  },

  transliterate(text: string): string {
    const prepared = text.replace(/(^|[^\p{L}])е/gu, "$1ye");

    return Array.from(prepared)
      .map((char) => mapping[char] ?? char)
      .join("");
  },
});
