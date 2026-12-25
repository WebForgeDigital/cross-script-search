import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { generateChallengeCorpus } from "./corpus";
import { challengeSources } from "./corpus/sources";
import { buildChallengeDataset } from "./build";

const dataset = buildChallengeDataset(generateChallengeCorpus(), challengeSources);

const path = "research/datasets/frozen/challenge-v0.2.0.json";
const manifestPath = "research/datasets/frozen/challenge-v0.2.0.manifest.json";

const content = JSON.stringify(dataset, null, 2) + "\n";
const sha256 = createHash("sha256").update(content).digest("hex");

const manifest =
  JSON.stringify(
    {
      version: dataset.version,
      sha256,
      documents: dataset.documents.length,
      queries: dataset.queries.length,
      developmentDocuments: dataset.documents.filter((d) => d.split === "development").length,
      developmentQueries: dataset.queries.filter((q) => q.split === "development").length,
      heldOutDocuments: dataset.documents.filter((d) => d.split === "held-out").length,
      heldOutQueries: dataset.queries.filter((q) => q.split === "held-out").length,
    },
    null,
    2,
  ) + "\n";

if (process.argv.includes("--verify")) {
  if (readFileSync(path, "utf8") !== content || readFileSync(manifestPath, "utf8") !== manifest) {
    throw new Error("Frozen challenge integrity mismatch");
  }

  console.log("Challenge integrity: OK");
} else {
  if (existsSync(path) || existsSync(manifestPath)) {
    throw new Error("Frozen challenge already exists");
  }

  writeFileSync(path, content, { flag: "wx" });
  writeFileSync(manifestPath, manifest, { flag: "wx" });

  console.log("Challenge dataset frozen");
}

console.log(manifest);
