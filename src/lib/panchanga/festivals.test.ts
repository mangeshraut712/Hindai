import assert from "node:assert/strict";
import { test } from "node:test";
import { getFestivalsForMonth, getUpcomingFestivals } from "./festivals";

test("upcoming festivals continue past the last date of the catalog year", () => {
  const list = getUpcomingFestivals(4, new Date("2026-11-25T00:00:00"));
  assert.equal(list.length, 4);
  assert.ok(list.every((festival) => festival.date >= new Date("2026-11-25T00:00:00")));
});

test("upcoming festivals list each festival once", () => {
  const list = getUpcomingFestivals(40, new Date("2026-01-01T00:00:00"));
  const ids = list.map((festival) => festival.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("a festival moved to next year does not show this year's date in its blurb", () => {
  const list = getUpcomingFestivals(40, new Date("2026-11-25T00:00:00"));
  for (const festival of list) {
    if (festival.date.getFullYear() === 2027) {
      assert.doesNotMatch(festival.description, /2026/, festival.id);
    }
  }
});

test("month lookup follows the published next occurrence without losing the original", () => {
  for (const year of [2026, 2027]) {
    const list = getFestivalsForMonth(year, 0);
    assert.ok(list.length > 0);
    assert.ok(list.every(({ date }) => date.getFullYear() === year && date.getMonth() === 0));
  }
  const next = getUpcomingFestivals(40, new Date("2027-01-01T00:00:00"));
  const months = Array.from({ length: 12 }, (_, month) => getFestivalsForMonth(2027, month));
  assert.deepEqual(months.flat(), next);
});
