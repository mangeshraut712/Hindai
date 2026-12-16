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
  for (const query of ["  गीता ", "BHAGAVAD-gita", "Yoga", "Gita-", "-Bhagavad"]) {
    assert.ok(matchesScripture(item, query));
  }
  for (const query of ["Rigveda", " - - ", " ", ""]) {
    assert.equal(matchesScripture(item, query), false);
  }
});

test("matches Latin diacritics and Vedic pitch marks without removing vowel signs", () => {
  const item = { name: "Bhagavad Gita", sanskrit: "गीता", description: "" };
  for (const query of ["Bhagavad Gītā", "Gi\u0304ta\u0304", "गी॒ता"]) {
    assert.ok(matchesScripture(item, query), query);
  }
  assert.equal(matchesScripture(item, "गिता"), false);
  assert.equal(matchesScripture(item, "॒"), false);
});

test("finds a work by the alternate name used in its reader link", () => {
  const item = {
    name: "Devi Mahatmyam",
    sanskrit: "देवीमहात्म्यम्",
    description: "",
    href: "/durga-saptashati",
  };
  assert.equal(matchesScripture(item, "/"), false);
  assert.ok(matchesScripture(item, "Durga Saptashati"));
  assert.ok(matchesScripture(item, "devī māhātmyam"));
});
