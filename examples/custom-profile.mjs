import assert from "node:assert/strict";
import { createSearch, defaultProfiles } from "../dist/index.js";

const greekDemo = {
  id: "greek-demo",
  scripts: ["Greek"],
  supports(character) {
    return /[\u0370-\u03ff]/u.test(character);
  },
  transliterate(text) {
    return text.replace(/[αβγ]/gu, (character) => {
      return { α: "a", β: "b", γ: "g" }[character];
    });
  },
};

const search = createSearch({
  profiles: [...defaultProfiles, greekDemo],
});

search.add({
  id: "demo",
  text: "αβγ",
});

assert.equal(search.search("abg")[0]?.document.id, "demo");

console.log("Custom profile: PASS");
