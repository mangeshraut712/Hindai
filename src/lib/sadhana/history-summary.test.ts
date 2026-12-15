import assert from "node:assert/strict";
import { test } from "node:test";
import { summarizeSadhanaHistory } from "./history-summary";

test("non-array history has empty totals", () => {
  for (const value of [null, {}, "history", true, 108]) {
    assert.deepEqual(summarizeSadhanaHistory(value), {
      totalChants: 0,
      totalMalas: 0,
      totalSessions: 0,
    });
  }
});

test("invalid entries cannot crash or concatenate the totals", () => {
  assert.deepEqual(
    summarizeSadhanaHistory([
      { count: 108 },
      { count: 108 },
      { count: "108" },
      { count: true },
      { count: -1 },
      { count: 1.5 },
      { count: NaN },
      { count: Infinity },
      { count: Number.MAX_SAFE_INTEGER + 1 },
      null,
      {},
      [],
    ]),
    { totalChants: 216, totalMalas: 2, totalSessions: 2 }
  );
});

test("sessions on one day remain separate and input is not rewritten", () => {
  const entries = [
    { count: 54, completedAt: "2026-12-14T01:00:00Z" },
    { count: 54, completedAt: "2026-12-14T02:00:00Z" },
    { count: 0 },
  ];
  const original = structuredClone(entries);
  assert.deepEqual(summarizeSadhanaHistory(entries), {
    totalChants: 108,
    totalMalas: 1,
    totalSessions: 3,
  });
  assert.deepEqual(entries, original);
});

test("an overflowing entry does not corrupt subsequent valid counts", () => {
  assert.deepEqual(
    summarizeSadhanaHistory([{ count: 108 }, { count: Number.MAX_SAFE_INTEGER }, { count: 108 }]),
    { totalChants: 216, totalMalas: 2, totalSessions: 2 }
  );
});
