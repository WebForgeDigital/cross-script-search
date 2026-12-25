import { corpus } from "./corpus";
import type { CorpusEntry } from "./corpus";
import { validateDataset } from "./validate";

import type {
  BenchmarkDataset,
  BenchmarkDocument,
  BenchmarkQuery,
  DatasetSplit,
  QueryCategory,
} from "./types";

const SOURCE_ID = "manual-corpus-v1";

function normalizedKey(value: string): string {
  return value.normalize("NFC").toLowerCase().trim();
}

function typo(value: string): string {
  const chars = Array.from(value);

  if (chars.length <= 3) {
    return `${value}${chars[chars.length - 1] ?? "x"}`;
  }

  const index = Math.floor(chars.length / 2);

  chars.splice(index, 1);

  return chars.join("");
}

function mixedScript(entry: CorpusEntry): string {
  const original = Array.from(entry.text);
  const romanized = Array.from(entry.romanization);

  return romanized.slice(0, 2).join("") + original.slice(2).join("");
}

function assignSplits(): Map<string, DatasetSplit> {
  const splits = new Map<string, DatasetSplit>();

  const groups = [
    {
      entries: corpus.filter((entry) => entry.language === "hy"),
      heldOut: 11,
    },
    {
      entries: corpus.filter((entry) => entry.language === "ru"),
      heldOut: 10,
    },
    {
      entries: corpus.filter((entry) => entry.language === "en"),
      heldOut: 3,
    },
  ];

  for (const group of groups) {
    const sorted = [...group.entries].sort((a, b) => a.id.localeCompare(b.id, "en"));

    const heldOutIds = new Set(
      Array.from({ length: group.heldOut }, (_, index) => {
        const position = Math.floor(((index + 0.5) * sorted.length) / group.heldOut);

        return sorted[position]!.id;
      }),
    );

    for (const entry of sorted) {
      splits.set(entry.id, heldOutIds.has(entry.id) ? "held-out" : "development");
    }
  }

  return splits;
}

export function generateDataset(): BenchmarkDataset {
  const splits = assignSplits();

  const documents: BenchmarkDocument[] = [];
  const queries: BenchmarkQuery[] = [];

  const knownTexts = new Set(
    corpus.flatMap((entry) =>
      [entry.text, entry.romanization, entry.alternative].map(normalizedKey),
    ),
  );

  for (const entry of corpus) {
    const assignedSplit = splits.get(entry.id);

    if (!assignedSplit) {
      throw new Error(`Missing split: ${entry.id}`);
    }

    const split: DatasetSplit = assignedSplit;

    const documentId = `doc-${entry.id}`;

    documents.push({
      id: documentId,
      entityGroup: entry.id,
      text: entry.text,
      language: entry.language,
      script: entry.script,
      category: entry.category,
      split,
      sourceId: SOURCE_ID,
    });

    const seen = new Set<string>();

    function addQuery(text: string, category: QueryCategory, relevant: boolean): boolean {
      const key = normalizedKey(text);

      if (!key || seen.has(key)) {
        return false;
      }

      if (!relevant && knownTexts.has(key)) {
        return false;
      }

      seen.add(key);

      queries.push({
        id: `q-${entry.id}-${seen.size}`,
        text,
        language: /\p{Script=Latin}/u.test(text) ? "en" : entry.language,
        category,
        split,
        relevantDocumentIds: relevant ? [documentId] : [],
        sourceId: SOURCE_ID,
      });

      return true;
    }

    addQuery(entry.text, "original-script", true);

    addQuery(entry.romanization, entry.script === "Latin" ? "diacritic" : "cross-script", true);

    addQuery(entry.alternative, "alternative-romanization", true);

    const candidates: readonly [string, QueryCategory][] = [
      [typo(entry.romanization), "typographical-error"],
      [mixedScript(entry), "mixed-script"],
      [typo(entry.text), "typographical-error"],
      [`${entry.romanization}x`, "typographical-error"],
    ];

    for (const [text, category] of candidates) {
      if (seen.size >= 4) {
        break;
      }

      addQuery(text, category, true);
    }

    if (seen.size !== 4) {
      throw new Error(`Insufficient positive queries: ${entry.id}`);
    }

    const negative = `zzq-${entry.id}-unknown`;

    if (!addQuery(negative, "no-match", false)) {
      throw new Error(`Invalid negative query: ${entry.id}`);
    }
  }

  // Explicitly model ambiguous search intent.
  const kapanQuery = queries.find((query) => query.id === "q-kapan-4");

  const kazanQuery = queries.find((query) => query.id === "q-kazan-4");

  if (
    !kapanQuery ||
    !kazanQuery ||
    normalizedKey(kapanQuery.text) !== "kaan" ||
    normalizedKey(kazanQuery.text) !== "kaan" ||
    kapanQuery.split !== kazanQuery.split
  ) {
    throw new Error("Expected ambiguity fixture not found");
  }

  const kapanIndex = queries.indexOf(kapanQuery);
  const kazanIndex = queries.indexOf(kazanQuery);

  queries[kapanIndex] = {
    ...kapanQuery,
    category: "ambiguous",
    relevantDocumentIds: ["doc-kapan", "doc-kazan"],
  };

  queries[kazanIndex] = {
    ...kazanQuery,
    text: "Kzan",
    category: "typographical-error",
  };

  // Replace half of the easy negatives with entity-level
  // hard negatives, preserving the split distribution.
  const suffixes = [
    "Airport",
    "University",
    "Hospital",
    "Museum",
    "Station",
    "Hotel",
    "Restaurant",
    "Stadium",
  ] as const;

  for (const split of ["development", "held-out"] as const) {
    const negatives = queries.filter(
      (query) => query.split === split && query.category === "no-match",
    );

    const count = Math.floor(negatives.length / 2);

    for (let index = 0; index < count; index++) {
      const query = negatives[index * 2];

      if (!query) {
        throw new Error("Missing negative query");
      }

      const entry = corpus.find((candidate) => query.id === `q-${candidate.id}-5`);

      if (!entry) {
        throw new Error(`Missing corpus entry: ${query.id}`);
      }

      const suffix = suffixes[index % suffixes.length];

      if (!suffix) {
        throw new Error("Missing hard-negative suffix");
      }

      const text = `${entry.romanization} ${suffix}`;

      if (
        knownTexts.has(normalizedKey(text)) ||
        queries.some((candidate) => normalizedKey(candidate.text) === normalizedKey(text))
      ) {
        throw new Error(`Hard-negative collision: ${text}`);
      }

      queries[queries.indexOf(query)] = {
        ...query,
        text,
        category: "hard-negative",
      };
    }
  }

  // Expand mixed-script coverage without increasing dataset size.
  const mixedTargets = [
    { split: "development", target: 28 },
    { split: "held-out", target: 12 },
  ] as const;

  for (const { split, target } of mixedTargets) {
    let count = queries.filter(
      (query) => query.split === split && query.category === "mixed-script",
    ).length;

    const candidates = queries.filter(
      (query) =>
        query.split === split &&
        query.category === "typographical-error" &&
        query.relevantDocumentIds.length === 1,
    );

    for (const query of candidates) {
      if (count >= target) {
        break;
      }

      const entry = corpus.find(
        (candidate) => `doc-${candidate.id}` === query.relevantDocumentIds[0],
      );

      if (!entry || entry.script === "Latin") {
        continue;
      }

      if (entry.id === "kapan" || entry.id === "kazan") {
        continue;
      }

      const original = Array.from(entry.text);
      const romanized = Array.from(entry.romanization);

      const variants = [
        romanized.slice(0, 1).join("") + original.slice(1).join(""),
        original.slice(0, 1).join("") + romanized.slice(1).join(""),
        mixedScript(entry),
      ];

      const text = variants.find((variant) => {
        const key = normalizedKey(variant);

        return (
          /\p{Script=Latin}/u.test(variant) &&
          /[\p{Script=Armenian}\p{Script=Cyrillic}]/u.test(variant) &&
          !knownTexts.has(key) &&
          !queries.some((candidate) => normalizedKey(candidate.text) === key)
        );
      });

      if (!text) {
        continue;
      }

      queries[queries.indexOf(query)] = {
        ...query,
        text,
        language: "en",
        category: "mixed-script",
      };

      count++;
    }

    if (count !== target) {
      throw new Error(`Mixed-script coverage target not reached: ${split} (${count}/${target})`);
    }
  }

  const dataset: BenchmarkDataset = {
    version: "0.1.0",
    sources: [
      {
        id: SOURCE_ID,
        description:
          "Manually authored geographic names and synthetic search variants. Not collected from user search logs.",
        license: "MIT",
      },
    ],
    documents,
    queries,
  };

  validateDataset(dataset);

  return dataset;
}
