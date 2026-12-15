import "./dom";

import assert from "node:assert/strict";
import { test } from "node:test";

test(
  "animation frames run asynchronously and support cancellation",
  { timeout: 2000 },
  async () => {
    const calls: string[] = [];
    const cancelled = requestAnimationFrame(() => calls.push("cancelled"));
    window.cancelAnimationFrame(cancelled);
    const other = window.requestAnimationFrame(() => calls.push("also cancelled"));
    cancelAnimationFrame(other);

    const frame = new Promise<number>((resolve) => {
      requestAnimationFrame((time) => {
        calls.push("frame");
        resolve(time);
      });
    });
    assert.deepEqual(calls, []);
    assert.ok(Number.isFinite(await frame));
    assert.deepEqual(calls, ["frame"]);
  }
);
