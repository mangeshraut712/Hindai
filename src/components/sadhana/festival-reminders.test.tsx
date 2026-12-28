import "@/test/dom";

import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { FestivalReminders } from "./festival-reminders";

const key = "hind-ai-festival-reminders";
beforeEach((t) => {
  if (!("mock" in t)) throw new Error("Expected test context");
  t.mock.timers.enable({ apis: ["Date"], now: Date.UTC(2026, 0, 1) });
});
afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

test("failed saves keep the last confirmed reminder and allow retry", (t) => {
  render(<FestivalReminders />);
  const button = screen.getAllByText("Set Reminder")[0].closest("button")!;
  const write = t.mock.method(window.Storage.prototype, "setItem", () => {
    throw new Error("quota");
  });
  fireEvent.click(button);
  assert.match(button.textContent!, /Set Reminder/);
  assert.match(screen.getByRole("alert").textContent!, /try again/i);
  write.mock.restore();
  fireEvent.click(button);
  assert.equal(button.getAttribute("aria-pressed"), "true");
  assert.equal(screen.queryByRole("alert"), null);
  cleanup();
  render(<FestivalReminders />);
  fireEvent.click(screen.getByText("Reminder On"));
  assert.equal(screen.queryByText("Reminder On"), null);
});

test("another tab's reminder survives a stale save", () => {
  render(<FestivalReminders />);
  window.localStorage.setItem(key, '{"other":true}');
  fireEvent.click(screen.getAllByText("Set Reminder")[0]);
  assert.deepEqual(Object.values(JSON.parse(window.localStorage.getItem(key)!)), [true, true]);
});

for (const raw of ["null", "[]", '{"old":"false"}', "{"]) {
  test(`preserves unreadable reminders (${raw})`, () => {
    window.localStorage.setItem(key, raw);
    render(<FestivalReminders />);
    fireEvent.click(screen.getAllByText("Set Reminder")[0]);
    assert.equal(window.localStorage.getItem(key), raw);
    assert.ok(screen.getByRole("alert"));
  });
}
