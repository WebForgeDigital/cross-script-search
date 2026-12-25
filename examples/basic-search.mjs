import assert from "node:assert/strict";
import { createSearch } from "../dist/index.js";

const search = createSearch();

search.addAll([
  { id: "hy", text: "Արմենպրես" },
  { id: "ru", text: "Москва" },
  { id: "en", text: "Samsung Galaxy S24" },
]);

for (const [query, expected] of [
  ["Armenpress", "hy"],
  ["Moskva", "ru"],
  ["Samsung Galaxy S24", "en"],
]) {
  const results = search.search(query);

  assert.equal(results[0]?.document.id, expected);
  console.log(query, results);
}
