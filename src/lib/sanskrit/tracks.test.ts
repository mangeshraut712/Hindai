import assert from "node:assert/strict";
import { test } from "node:test";
import { getLocalizedSanskritTracks, sanskritTracks } from "./tracks";

test("every track has a unique slug and a Hindi version for each field and plan step", () => {
  const slugs = sanskritTracks.map((track) => track.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const track of sanskritTracks) {
    assert.match(track.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, track.slug);
    for (const key of ["title", "level", "duration", "focus"] as const) {
      assert.ok(track[key].trim(), track.slug + " " + key);
      assert.ok(track[(key + "Hi") as "titleHi"].trim(), track.slug + " " + key + "Hi");
    }
    assert.ok(track.plan.length > 0, track.slug);
    assert.equal(track.planHi.length, track.plan.length, track.slug + " plan length");
  }
});

test("Hindi returns the Hindi fields in the same order", () => {
  const localized = getLocalizedSanskritTracks("hi");
  assert.deepEqual(
    localized,
    sanskritTracks.map((track) => ({
      slug: track.slug,
      title: track.titleHi,
      level: track.levelHi,
      duration: track.durationHi,
      focus: track.focusHi,
      plan: track.planHi,
    }))
  );
});

test("any other or missing language falls back to English", () => {
  const english = sanskritTracks.map((track) => ({
    slug: track.slug,
    title: track.title,
    level: track.level,
    duration: track.duration,
    focus: track.focus,
    plan: track.plan,
  }));
  for (const lang of [null, "en", "mr", "HI", ""]) {
    assert.deepEqual(getLocalizedSanskritTracks(lang), english, String(lang));
  }
});
