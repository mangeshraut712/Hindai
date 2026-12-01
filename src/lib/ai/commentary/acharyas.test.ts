import assert from "node:assert/strict";
import { test } from "node:test";
import { getAcharyaProfile } from "./acharyas";
import type { AcharyaPerspective } from "./types";

test("getAcharyaProfile returns the requested profile when it exists", () => {
  assert.equal(getAcharyaProfile("shankara").id, "shankara");
});

test("getAcharyaProfile falls back to the general profile for an unknown perspective", () => {
  // The commentary route forwards client strings such as school names ("advaita")
  // without a runtime check, so the lookup must never return undefined.
  const perspective = "advaita" as unknown as AcharyaPerspective;
  assert.equal(getAcharyaProfile(perspective).id, "general");
});
