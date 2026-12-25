import type { LanguageProfile } from "./types";

const mapping: Record<string, string> = {
  ա: "a",
  բ: "b",
  գ: "g",
  դ: "d",
  ե: "e",
  զ: "z",
  է: "e",
  ը: "y",
  թ: "t",
  ժ: "zh",
  ի: "i",
  լ: "l",
  խ: "kh",
  ծ: "ts",
  կ: "k",
  հ: "h",
  ձ: "dz",
  ղ: "gh",
  ճ: "ch",
  մ: "m",
  յ: "y",
  ն: "n",
  շ: "sh",
  ո: "o",
  չ: "ch",
  պ: "p",
  ջ: "j",
  ռ: "r",
  ս: "s",
  վ: "v",
  տ: "t",
  ր: "r",
  ց: "ts",
  ւ: "v",
  փ: "p",
  ք: "k",
  օ: "o",
  ֆ: "f",
  և: "ev",
};

export const armenian: LanguageProfile = Object.freeze({
  id: "hy",
  scripts: Object.freeze(["Armenian"]),

  supports(character: string): boolean {
    return /^\p{Script=Armenian}$/u.test(character);
  },

  transliterate(text: string): string {
    const prepared = text
      .replace(/ու/gu, "u")
      .replace(/եւ/gu, "ev")
      .replace(/եվ/gu, "ev")
      .replace(/(^|[^\p{L}])ե/gu, "$1ye")
      .replace(/(^|[^\p{L}])ո/gu, "$1vo");

    return Array.from(prepared)
      .map((char) => mapping[char] ?? char)
      .join("");
  },
});
