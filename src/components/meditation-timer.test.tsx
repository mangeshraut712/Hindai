import "@/test/dom";

import assert from "node:assert/strict";
import { after, mock, test } from "node:test";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MeditationTimer } from "./meditation-timer";

after(() => {
  cleanup();
  mock.timers.reset();
});

function displayedTime() {
  const node = screen.getByText(/^\d+:\d{2}$/);
  return node.textContent;
}

test("toggling the bell while a session is running does not restart the countdown", async () => {
  mock.timers.enable({ apis: ["setTimeout", "setInterval"] });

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
