import assert from "node:assert/strict";
import { test } from "node:test";
import { getVersesByScripture } from "@/lib/data/scriptures";
import { listMandalas, suktasInMandala, versesInSukta } from "./rigveda-navigation";

test("every stored Rigveda verse is reachable through the mandala/sukta navigator", () => {
  const verses = getVersesByScripture("rigveda");
  assert.ok(verses.length > 100);

  const reachable = new Set<string>();
  for (const mandala of listMandalas(verses)) {
    for (const sukta of suktasInMandala(verses, mandala)) {
      for (const verse of versesInSukta(verses, mandala, sukta)) reachable.add(verse.id);
    }
  }
  assert.equal(reachable.size, verses.length);
});

test("switching mandala lands on a sukta that exists in that mandala", () => {
  const verses = getVersesByScripture("rigveda");
  assert.deepEqual(listMandalas(verses), [1, 3, 10]);
  assert.ok(suktasInMandala(verses, 1).length > 1);
  assert.deepEqual(suktasInMandala(verses, 3), [62]);
  assert.ok(versesInSukta(verses, 3, suktasInMandala(verses, 3)[0]).length > 0);
});
