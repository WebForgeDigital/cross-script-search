export type WritingScript = "Armenian" | "Cyrillic" | "Latin" | "Other" | "Common";

export type DetectedScript = WritingScript | "Mixed";

export function detectCharacterScript(character: string): WritingScript {
  if (/^\p{Script=Armenian}$/u.test(character)) {
    return "Armenian";
  }

  if (/^\p{Script=Cyrillic}$/u.test(character)) {
    return "Cyrillic";
  }

  if (/^\p{Script=Latin}$/u.test(character)) {
    return "Latin";
  }

  if (/^\p{L}$/u.test(character)) {
    return "Other";
  }

  return "Common";
}

export function detectScripts(text: string): readonly WritingScript[] {
  const scripts = new Set<WritingScript>();

  for (const character of text.normalize("NFKC")) {
    const script = detectCharacterScript(character);

    if (script !== "Common") {
      scripts.add(script);
    }
  }

  return [...scripts];
}

export function detectScript(text: string): DetectedScript {
  const scripts = detectScripts(text);

  if (scripts.length === 0) {
    return "Common";
  }

  if (scripts.length > 1) {
    return "Mixed";
  }

  return scripts[0]!;
}
