import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";

import { generateDataset } from "./generate";
import { validateDataset } from "./validate";

const dataset = generateDataset();

validateDataset(dataset);

const directory = new URL("./frozen/", import.meta.url);

mkdirSync(directory, { recursive: true });

const serialized = JSON.stringify(dataset, null, 2) + "\n";

const sha256 = createHash("sha256").update(serialized, "utf8").digest("hex");

const filename = `dataset-v${dataset.version}.json`;

const manifest = {
  version: dataset.version,
  filename,
  sha256,
  documents: dataset.documents.length,
  queries: dataset.queries.length,
  development: {
    documents: dataset.documents.filter((document) => document.split === "development").length,
    queries: dataset.queries.filter((query) => query.split === "development").length,
  },
  heldOut: {
    documents: dataset.documents.filter((document) => document.split === "held-out").length,
    queries: dataset.queries.filter((query) => query.split === "held-out").length,
  },
};

writeFileSync(new URL(filename, directory), serialized);

writeFileSync(new URL("manifest.json", directory), JSON.stringify(manifest, null, 2) + "\n");

console.log(JSON.stringify(manifest, null, 2));
