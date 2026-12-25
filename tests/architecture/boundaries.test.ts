import { readFileSync, readdirSync } from "node:fs";

import { join, resolve, dirname, relative, isAbsolute } from "node:path";

import ts from "typescript";

import { describe, expect, it } from "vitest";

const root = resolve("src");

function collectFiles(directory: string): string[] {
  return readdirSync(directory, {
    withFileTypes: true,
  }).flatMap((entry) => {
    const path = join(directory, entry.name);

    return entry.isDirectory() ? collectFiles(path) : path.endsWith(".ts") ? [path] : [];
  });
}

describe("Production architecture boundaries", () => {
  it("contains production source files", () => {
    expect(collectFiles(root).length).toBeGreaterThan(0);
  });

  it("keeps static imports inside src", () => {
    const violations: string[] = [];

    for (const file of collectFiles(root)) {
      const source = readFileSync(file, "utf8");

      const imports = ts.preProcessFile(source, true, true).importedFiles;

      for (const item of imports) {
        const specifier = item.fileName;

        if (!specifier.startsWith(".")) {
          violations.push(`${file}: ${specifier}`);
          continue;
        }

        const target = resolve(dirname(file), specifier);

        const path = relative(root, target);

        if (
          path === ".." ||
          path.startsWith("../") ||
          path.startsWith("..\\") ||
          isAbsolute(path)
        ) {
          violations.push(`${file}: ${specifier}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it("has no declared runtime dependencies", () => {
    const pkg = JSON.parse(readFileSync("package.json", "utf8"));

    expect(Object.keys(pkg.dependencies ?? {})).toEqual([]);

    expect(Object.keys(pkg.optionalDependencies ?? {})).toEqual([]);
  });
});
