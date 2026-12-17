import assert from "node:assert/strict";
import { test } from "node:test";
import type { ScriptureVerse } from "@/types/scripture";
import { toVerseWithLayers } from "./verse-adapter";

function verse(overrides: Partial<ScriptureVerse> = {}): ScriptureVerse {
  return {
    id: "bg-2-47",
    scriptureId: "bhagavad-gita",
    chapter: 2,
    verse: 47,
    sanskrit: "कर्मण्येवाधिकारस्ते",
    transliteration: "karmaṇy evādhikāras te",
    translation: { en: "You have a right to action alone." },
    keyTerms: [],
    ...overrides,
  };
}

test("maps core verse fields and defaults book to 1 when there is no mandala", () => {
  const layered = toVerseWithLayers(verse({ meter: "anuṣṭubh" }));
  assert.equal(layered.id, "bg-2-47");
  assert.equal(layered.scripture_id, "bhagavad-gita");
  assert.equal(layered.book, 1);
  assert.equal(layered.chapter, 2);
  assert.equal(layered.verse_num, 47);
  assert.equal(layered.text_devanagari, "कर्मण्येवाधिकारस्ते");
  assert.equal(layered.text_iast, "karmaṇy evādhikāras te");
  assert.equal(layered.meter, "anuṣṭubh");
  assert.equal(layered.verified, true);
  assert.equal(layered.created_at.getTime(), 0);
  assert.deepEqual(layered.audio, []);
});

test("uses the Rigveda mandala as the book number", () => {
  assert.equal(toVerseWithLayers(verse({ scriptureId: "rigveda", mandala: 10 })).book, 10);
});

test("prefers padaArtha over wordByWord and numbers words from 1", () => {
  const layered = toVerseWithLayers(
    verse({
      padaArtha: [
        { word: "कर्मणि", iast: "karmaṇi", meaning: "in action" },
        { word: "एव", iast: "eva", meaning: "only" },
      ],
      wordByWord: [{ sanskrit: "ignored", iast: "ignored", meaning: "ignored" }],
    })
  );
  assert.deepEqual(
    (layered.word_analysis ?? []).map((w) => [
      w.id,
      w.position,
      w.word_devanagari,
      w.word_iast,
      w.lemma,
      w.meaning_en,
    ]),
    [
      ["bg-2-47-w-1", 1, "कर्मणि", "karmaṇi", "karmaṇi", "in action"],
      ["bg-2-47-w-2", 2, "एव", "eva", "eva", "only"],
    ]
  );
  assert.ok((layered.word_analysis ?? []).every((w) => w.verse_id === "bg-2-47"));
});

test("falls back to wordByWord when padaArtha is empty, and to no words at all", () => {
  const fromWbw = toVerseWithLayers(
    verse({ padaArtha: [], wordByWord: [{ sanskrit: "ते", iast: "te", meaning: "your" }] })
  );
  assert.deepEqual(
    (fromWbw.word_analysis ?? []).map((w) => [w.word_devanagari, w.word_iast, w.meaning_en]),
    [["ते", "te", "your"]]
  );
  assert.deepEqual(toVerseWithLayers(verse()).word_analysis, []);
});

test("adds a Hindi translation and a commentary only when the verse has them", () => {
  const bare = toVerseWithLayers(verse());
  assert.deepEqual(
    (bare.translations ?? []).map((t) => [t.id, t.lang, t.text]),
    [["bg-2-47-en", "en", "You have a right to action alone."]]
  );
  assert.deepEqual(bare.commentaries, []);

  const full = toVerseWithLayers(
    verse({
      translation: { en: "Action alone.", hi: "कर्म पर ही अधिकार है।" },
      commentary: "Nishkama karma.",
    })
  );
  assert.deepEqual(
    (full.translations ?? []).map((t) => [t.id, t.lang, t.text]),
    [
      ["bg-2-47-en", "en", "Action alone."],
      ["bg-2-47-hi", "hi", "कर्म पर ही अधिकार है।"],
    ]
  );
  assert.equal((full.commentaries ?? []).length, 1);
  assert.equal((full.commentaries ?? [])[0]?.id, "bg-2-47-note");
  assert.equal((full.commentaries ?? [])[0]?.text_en, "Nishkama karma.");
  assert.equal((full.commentaries ?? [])[0]?.source, "local-index");
});
