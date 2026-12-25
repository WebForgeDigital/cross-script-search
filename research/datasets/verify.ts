import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

import { generateDataset } from "./generate";

const directory = new URL("./frozen/", import.meta.url);

const manifest = JSON.parse(readFileSync(new URL("manifest.json", directory), "utf8")) as {
  filename: string;
  sha256: string;
  version: string;
};

const frozen = readFileSync(new URL(manifest.filename, directory), "utf8");

const actualHash = createHash("sha256").update(frozen, "utf8").digest("hex");

if (actualHash !== manifest.sha256) {
  throw new Error("Frozen dataset checksum mismatch");
}

const generated = generateDataset();

const expected = JSON.stringify(generated, null, 2) + "\n";

if (expected !== frozen) {
  throw new Error("Generated dataset differs from frozen dataset");
}

if (generated.version !== manifest.version) {
  throw new Error("Dataset version mismatch");
}

console.log("Dataset integrity: OK");
console.log("Dataset version:", manifest.version);
console.log("SHA-256:", actualHash);
console.log("Documents:", generated.documents.length);
console.log("Queries:", generated.queries.length);
