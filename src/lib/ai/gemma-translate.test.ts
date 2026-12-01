import assert from "node:assert/strict";
import { test } from "node:test";
import { translateSanskrit } from "./gemma";

test("translateSanskrit rejects text beyond the model character cap instead of truncating", async () => {
  // Previously the source was sliced to 4000 chars silently, so the caller got a
  // partial translation with no signal that the tail was dropped.
  await assert.rejects(translateSanskrit("a".repeat(4001), "en"), /too long/i);
});
