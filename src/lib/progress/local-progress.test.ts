import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { getLocalStreak, toLocalDateKey } from "./local-progress";

test("computes a consecutive local study streak", () => {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  const dates = [toLocalDateKey(yesterday), toLocalDateKey(today)];
  assert.equal(getLocalStreak(dates), 2);
});

test("resets the streak when the newest review is older than yesterday", () => {
  assert.equal(getLocalStreak(["2020-01-01"]), 0);
  assert.equal(getLocalStreak([]), 0);
});

test("keeps yesterday's review when the local day lasts 25 hours", () => {
  const result = spawnSync(
    process.execPath,
    [
      "--import",
      "tsx",
      "--eval",
      `
        import assert from "node:assert/strict";
        import { getLocalStreak } from "./src/lib/progress/local-progress.ts";
        const now = new Date(2026, 10, 2, 12, 0, 0);
        const newest = new Date(2026, 10, 1, 0, 0, 0);
        const today = new Date(now);
        today.setHours(0, 0, 0, 0);
        assert.ok(
          today.getTime() - newest.getTime() > 86_400_000,
          "this zone did not produce a 25-hour fallback day"
        );
        assert.equal(getLocalStreak(["2026-11-01"], now), 1);
        assert.equal(getLocalStreak(["2026-11-01", "2026-11-02"], now), 2);
      `,
    ],
    {
      cwd: process.cwd(),
      env: { ...process.env, TZ: "America/New_York" },
      encoding: "utf8",
    }
  );
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
});

test("toLocalDateKey uses the local calendar day, not the UTC date", () => {
  // 19:30 UTC is 1:00 AM IST the next calendar day. The key must follow
  // local getFullYear/getMonth/getDate, not toISOString().
  const earlyMorning = new Date("2026-11-10T19:30:00.000Z");
  const expected = [
    earlyMorning.getFullYear(),
    String(earlyMorning.getMonth() + 1).padStart(2, "0"),
    String(earlyMorning.getDate()).padStart(2, "0"),
  ].join("-");
  assert.equal(toLocalDateKey(earlyMorning), expected);
  assert.equal(earlyMorning.toISOString().slice(0, 10), "2026-11-10");
});

test("counts a local day once and ignores invalid or future reviews", () => {
  const now = new Date(2026, 2, 2, 10);
  const dates = ["2026-03-01", "2026-03-02", "2026-03-02", "2026-03-03", "2026-02-28"];
  assert.equal(getLocalStreak(dates, now), 3);
  assert.equal(getLocalStreak(["2026-03-03"], now), 0);
  assert.equal(getLocalStreak(["bad", "2026-03-01", "2026-02-31", "2026-02-28"], now), 2);
  assert.equal(getLocalStreak(["2026-02-28", "2026-03-02"], now), 1);
  assert.equal(dates.length, 5);
});

test("returns zero for an unusable study clock", () => {
  for (const now of [null, "2026-03-01", new Date(NaN)]) {
    // Exercise the runtime boundary used by untyped callers.
    assert.equal(Reflect.apply(getLocalStreak, undefined, [["2026-03-01"], now]), 0);
  }
});
