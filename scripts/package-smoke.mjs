import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium, firefox, webkit } from "playwright";

const root = process.cwd();

const temp = mkdtempSync(join(tmpdir(), "cross-script-consumer-"));

function run(command, args) {
  execFileSync(command, args, {
    cwd: temp,
    stdio: "inherit",
  });
}

try {
  const packed = JSON.parse(
    execFileSync("npm", ["pack", "--ignore-scripts", "--json", "--pack-destination", temp], {
      encoding: "utf8",
      cwd: root,
    }),
  );

  const archive = join(temp, packed[0].filename);

  writeFileSync(
    join(temp, "package.json"),
    JSON.stringify({
      name: "external-consumer",
      version: "1.0.0",
      private: true,
      type: "module",
    }),
  );

  run("npm", ["install", "--ignore-scripts", "--no-audit", archive]);

  const name = "@webforge-digital/cross-script-search";

  const checks = `
    const search = createSearch();

    search.addAll([
      { id: "hy", text: "Արմենպրես" },
      { id: "ru", text: "Москва" },
      { id: "en", text: "Samsung Galaxy S24" }
    ]);

    assert.equal(search.size, 3);
    assert.equal(search.search("Armenpress")[0]?.document.id, "hy");
    assert.equal(search.search("Moskva")[0]?.document.id, "ru");
    assert.equal(search.search("Samsung Galaxy S24")[0]?.document.id, "en");

    search.update({ id: "en", text: "Samsung Galaxy S25" });

    assert.equal(search.search("Samsung Galaxy S25")[0]?.document.id, "en");
    assert.equal(search.remove("ru"), true);
    assert.equal(search.size, 2);

    search.clear();
    assert.equal(search.size, 0);
  `;

  writeFileSync(
    join(temp, "consumer.mjs"),
    `import assert from "node:assert/strict";
     import { createSearch } from "${name}";
     ${checks}`,
  );

  writeFileSync(
    join(temp, "consumer.cjs"),
    `const assert = require("node:assert/strict");
     const { createSearch } = require("${name}");
     ${checks}`,
  );

  run("node", ["consumer.mjs"]);
  console.log("External ESM: PASS");

  run("node", ["consumer.cjs"]);
  console.log("External CommonJS: PASS");

  const types = `
    import {
      createSearch,
      type SearchDocument,
    } from "${name}";

    interface Product extends SearchDocument {
      readonly price: number;
    }

    const search = createSearch<Product>();

    search.add({
      id: "product",
      text: "Samsung",
      price: 100,
    });

    const price: number | undefined =
      search.search("Samsung")[0]?.document.price;

    console.log(price);
  `;

  writeFileSync(join(temp, "consumer.mts"), types);
  writeFileSync(join(temp, "consumer.cts"), types);

  run(process.execPath, [
    resolve(root, "node_modules/typescript/bin/tsc"),
    "--noEmit",
    "--strict",
    "--target",
    "ES2022",
    "--module",
    "NodeNext",
    "--moduleResolution",
    "NodeNext",
    "consumer.mts",
    "consumer.cts",
  ]);

  console.log("TypeScript NodeNext ESM/CJS: PASS");

  const browserSource = readFileSync(join(temp, "node_modules", name, "dist/index.js"), "utf8");

  for (const [browserName, launcher] of [
    ["Chromium", chromium],
    ["Firefox", firefox],
    ["WebKit", webkit],
  ]) {
    const selected = process.env.SMOKE_BROWSERS?.toLowerCase()
      .split(",")
      .map((value) => value.trim());

    if (selected && !selected.includes(browserName.toLowerCase())) {
      console.log(`${browserName}: NOT RUN (browser filter)`);
      continue;
    }

    const browser = await launcher.launch({
      headless: true,
    });

    try {
      const page = await browser.newPage();

      const result = await page.evaluate(async (source) => {
        const url = URL.createObjectURL(
          new Blob([source], {
            type: "text/javascript",
          }),
        );

        try {
          const { createSearch } = await import(url);

          const results = [];

          for (const indexStrategy of ["exhaustive", "optimized"]) {
            const search = createSearch({
              indexStrategy,
            });

            search.addAll([
              { id: "hy", text: "Արմենպրես" },
              { id: "ru", text: "Москва" },
              { id: "en", text: "Samsung Galaxy S24" },
            ]);

            results.push([
              search.search("Armenpress")[0]?.document.id,
              search.search("Moskva")[0]?.document.id,
              search.search("Samsung Galaxy S24")[0]?.document.id,
            ]);
          }

          return results;
        } finally {
          URL.revokeObjectURL(url);
        }
      }, browserSource);

      assert.deepEqual(result, [
        ["hy", "ru", "en"],
        ["hy", "ru", "en"],
      ]);

      console.log(`${browserName}: PASS`);
    } finally {
      await browser.close();
    }
  }

  console.log("ALL SELECTED PACKAGE SMOKE TESTS PASSED");
} finally {
  rmSync(temp, {
    recursive: true,
    force: true,
  });
}
