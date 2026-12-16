import assert from "node:assert/strict";
import { test } from "node:test";
import { matchesScripture } from "./catalog-search";

test("finds script titles, normalized English names and concepts offline", () => {
  const item = {
    name: "Bhagavad Gita",
    sanskrit: "भगवद्गीता",
    description: "",
    keyConcepts: ["Yoga"],
  };
  for (const query of ["  गीता ", "BHAGAVAD-gita", "Yoga", " "]) {
    assert.ok(matchesScripture(item, query));
  }
  assert.equal(matchesScripture(item, "Rigveda"), false);
});
