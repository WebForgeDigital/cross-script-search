import assert from "node:assert/strict";
import { createSearch } from "../dist/index.js";

const search = createSearch({
  indexStrategy: "optimized",
});

search.addAll([
  { id: "s24", text: "Samsung Galaxy S24", price: 500 },
  { id: "s25", text: "Samsung Galaxy S25", price: 700 },
]);

const results = search.search("Samsung Galaxy S24");

assert.equal(results[0]?.document.id, "s24");
assert.equal(results[0]?.document.price, 500);
assert.ok(!results.some((result) => result.document.id === "s25"));

search.update({
  id: "s24",
  text: "Samsung Galaxy S24",
  price: 450,
});

assert.equal(search.search("Samsung Galaxy S24")[0]?.document.price, 450);

console.log("Product catalog: PASS");
