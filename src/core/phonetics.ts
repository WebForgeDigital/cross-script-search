export function phoneticKey(canonical: string): string {
  return canonical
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

export function extendedKey(canonical: string): string {
  return phoneticKey(canonical)
    .replace(/yo/gu, "e")
    .replace(/io/gu, "e")
    .replace(/ey/gu, "e")
    .replace(/ay/gu, "ai")
    .replace(/iy/gu, "i")
    .replace(/ian\b/gu, "yan")
    .replace(/ks/gu, "x")
    .replace(/th/gu, "t")
    .replace(/c(?=[aeiou])/gu, "k")
    .replace(/c\b/gu, "ts");
}
