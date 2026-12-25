const armenian: Record<string, string> = {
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

const cyrillic: Record<string, string> = {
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

export function normalizeOriginal(text: string): string {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .normalize("NFC")
    .replace(/['’`]/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/gu, " ");
}

export function canonicalize(text: string): string {
  const prepared = text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/ու/gu, "u")
    .replace(/եւ/gu, "ev")
    .replace(/եվ/gu, "ev")
    .replace(/(^|[^\p{L}])ե/gu, "$1ye")
    .replace(/(^|[^\p{L}])ո/gu, "$1vo")
    .replace(/(^|[^\p{L}])е/gu, "$1ye");

  const transliterated = Array.from(prepared)
    .map((char) => armenian[char] ?? cyrillic[char] ?? char)
    .join("");

  return normalizeOriginal(transliterated);
}

export function phoneticKey(text: string): string {
  return canonicalize(text)
    .replace(/shch/gu, "sch")
    .replace(/tch/gu, "ch")
    .replace(/kh/gu, "h")
    .replace(/ph/gu, "f")
    .replace(/ck/gu, "k")
    .replace(/q/gu, "k")
    .replace(/w/gu, "v")
    .replace(/ou/gu, "u")
    .replace(/iy\b/gu, "i")
    .replace(/yy\b/gu, "y")
    .replace(/(.)\1+/gu, "$1");
}
