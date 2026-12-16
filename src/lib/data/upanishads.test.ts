import assert from "node:assert/strict";
import { test } from "node:test";
import { UPANISHADS, MUKHYA_UPANISHAD_IDS } from "./upanishads";
import { getVersesByScripture } from "./scriptures";
import { COVERAGE_LABEL, scriptureCatalog, scriptureSections } from "../scripture-catalog";

test("Muktika Upanishad catalog keeps 108 titles, with Tripadvibhuti and Mahanarayana listed apart", () => {
  assert.equal(UPANISHADS.length, 109);
  const ids = UPANISHADS.map((item) => item.id);
  assert.equal(new Set(ids).size, 109);
  assert.ok(ids.includes("katharudra-upanishad"));
  assert.equal(ids.filter((id) => id === "katha-upanishad").length, 1);

  const vedaCounts = {
    Rigveda: 0,
    Samaveda: 0,
    "Krishna Yajurveda": 0,
    "Shukla Yajurveda": 0,
    Atharvaveda: 0,
  };
  for (const item of UPANISHADS) {
    assert.match(item.sanskrit, /[\u0900-\u097F]/, item.id);
    assert.doesNotMatch(item.sanskrit, /^[A-Za-z]/, item.id);
    assert.notEqual(item.theme, "unknown");
    assert.ok(item.theme.length > 12, item.id);
    vedaCounts[item.veda] += 1;
  }
  assert.equal(vedaCounts.Rigveda, 10);
  assert.equal(vedaCounts.Samaveda, 16);
  assert.equal(vedaCounts["Krishna Yajurveda"], 32);
  assert.equal(vedaCounts["Shukla Yajurveda"], 19);
  assert.equal(vedaCounts.Atharvaveda, 32);
  assert.equal(MUKHYA_UPANISHAD_IDS.length, 10);
});

test("scripture catalog does not claim a verse generator or Coming Soon", () => {
  const joined = scriptureCatalog
    .map((item) => `${item.description} ${item.readingLens ?? ""}`)
    .join("\n");
  assert.doesNotMatch(joined, /verse generator|generation-ready|Coming Soon/i);
  const upanishads = scriptureCatalog.filter((item) => item.slug.endsWith("-upanishad"));
  assert.equal(upanishads.length, 109);
  for (const item of upanishads) {
    assert.ok(item.coverage);
    assert.ok(COVERAGE_LABEL[item.coverage]);
  }
  const gita = scriptureCatalog.find((item) => item.slug === "bhagavad-gita");
  assert.equal(gita?.coverage, "full");
  const isha = scriptureCatalog.find((item) => item.slug === "isha-upanishad");
  assert.equal(isha?.coverage, "sample");
  assert.match(isha?.readingLens ?? "", /sample/);
  const kena = scriptureCatalog.find((item) => item.slug === "kena-upanishad");
  assert.equal(kena?.coverage, "catalog");
  const vaishno = scriptureCatalog.find((item) => item.slug === "shakti-peethas");
  assert.doesNotMatch(vaishno?.description ?? "", /including Kamakhya, Kalighat, and Vaishno Devi/);
  const jyoti = scriptureCatalog.find((item) => item.slug === "jyotirlingas");
  assert.equal(jyoti?.href, "/mahadev");
});

test("stored Upanishad samples match the verses they claim", () => {
  const isha = getVersesByScripture("isha-upanishad");
  const mantra = isha.find((verse) => verse.verse === 1);
  const shanti = isha.find((verse) => verse.verse === 0);
  assert.ok(mantra?.sanskrit.startsWith("ईशावास्यमिदं"));
  assert.ok(shanti?.sanskrit.startsWith("पूर्णमदः"));
  assert.match(shanti?.commentary ?? "", /not mantra 1/);
  const chandogya = getVersesByScripture("chandogya-upanishad")[0];
  assert.ok(chandogya);
  assert.doesNotMatch(chandogya.sanskrit, /असृज्यत/);
  assert.match(chandogya.sanskrit, /सदेव सोम्य/);
});
test("contents shelves include the ten mukhya Upanishads", () => {
  const section = scriptureSections.find((item) => item.id === "upanishads");
  assert.ok(section);
  assert.deepEqual(
    section?.items.map((item) => item.slug),
    [...MUKHYA_UPANISHAD_IDS]
  );
});
