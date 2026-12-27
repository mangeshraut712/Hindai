import "@/test/dom";

import assert from "node:assert/strict";
import { afterEach, mock, test } from "node:test";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MeditationTimer } from "./meditation-timer";

afterEach(() => {
  cleanup();
  mock.restoreAll();
  mock.timers.reset();
});

function displayedTime() {
  const node = screen.getByText(/^\d+:\d{2}$/);
  return node.textContent;
}

test("toggling the bell while a session is running does not restart the countdown", async () => {
  mock.timers.enable({ apis: ["Date", "setTimeout", "setInterval"] });

  mock.method(performance, "now", () => Date.now());
  render(<MeditationTimer />);
  fireEvent.click(screen.getByRole("button", { name: "Begin" }));

  await act(async () => {
    mock.timers.tick(2500);
  });
  assert.equal(displayedTime(), "4:58");

  fireEvent.click(screen.getByRole("button", { name: "Disable bell sound" }));
  await act(async () => {
    mock.timers.tick(500);
  });

  assert.equal(displayedTime(), "4:57");
});

function click(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

function begin() {
  mock.timers.enable({ apis: ["Date", "setTimeout", "setInterval"], now: 9000 });
  mock.method(performance, "now", () => Date.now());
  render(<MeditationTimer />);
  click("Disable bell sound");
  click("Begin");
}

function advance(ms: number) {
  act(() => mock.timers.tick(ms));
}

test("Begin after completion starts a full session without requiring Reset", () => {
  begin();
  advance(300000);
  assert.equal(displayedTime(), "0:00");
  click("Begin");
  assert.equal(displayedTime(), "5:00");
  advance(1000);
  assert.equal(displayedTime(), "4:59");
});

test("breathing follows active session time across a pause and reset", () => {
  begin();
  advance(100);
  assert.ok(screen.getByText(/^Breathe In/));
  advance(3400);
  assert.ok(screen.getByText(/^Breathe In/));
  click("Pause");
  advance(11000);
  click("Resume");
  advance(500);
  assert.equal(displayedTime(), "4:56");
  assert.ok(screen.getByText(/^Hold/));
  advance(4000);
  assert.ok(screen.getByText(/^Breathe Out/));
  click("Reset");
  assert.equal(displayedTime(), "5:00");
  assert.ok(screen.getByText(/^Breathe In/));
});

test("a delayed tick accounts for elapsed time without replaying every second", () => {
  begin();
  mock.method(performance, "now", () => 20000);
  advance(1000);
  assert.equal(displayedTime(), "4:49");
  assert.ok(screen.getByText(/^Breathe Out/));
});
