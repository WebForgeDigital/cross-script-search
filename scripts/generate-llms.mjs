import { readFileSync, writeFileSync, readdirSync } from "node:fs";

const repository = "https://github.com/WebForgeDigital/cross-script-search";

const packageJson = JSON.parse(readFileSync("package.json", "utf8"));

const docs = readdirSync("docs")
  .filter((name) => name.endsWith(".md"))
  .sort()
  .map((name) => `docs/${name}`);

const files = [
  "README.md",
  ...docs,
  "examples/README.md",
  "CHANGELOG.md",
  "SECURITY.md",
  "SUPPORT.md",
  "validation/reports/conclusion.md",
];

const header = [
  "# WebForge Cross-Script Search",
  "",
  "> Experimental zero-dependency TypeScript cross-script search.",
  "",
  `Package: ${packageJson.name}`,
  `Version: ${packageJson.version}`,
  "License: MIT",
  `Repository: ${repository}`,
  "",
  "The independent pilot did not meet its original recall targets.",
  "This library does not perform translation or semantic retrieval.",
  "",
];

const index = [
  ...header,
  "## Documentation",
  "",
  ...files.map((file) => `- [${file}](${repository}/blob/main/${file})`),
  "",
].join("\n");

const full = [
  ...header,
  ...files.flatMap((file) => [
    `## Source: ${file}`,
    "",
    readFileSync(file, "utf8").trim(),
    "",
    "---",
    "",
  ]),
].join("\n");

writeFileSync("llms.txt", index);
writeFileSync("llms-full.txt", full);

console.log(`Generated AI documentation from ${files.length} files.`);
