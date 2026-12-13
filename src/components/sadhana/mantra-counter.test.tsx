import "@/test/dom";

import assert from "node:assert/strict";
import { after, test } from "node:test";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MantraCounter } from "./mantra-counter";

after(() => {
  cleanup();
  window.localStorage.clear();
});

test("applying the mantra already being counted does not clear the mala", (t) => {
  const listener = t.mock.method(window, "addEventListener");
  window.localStorage.clear();
  render(<MantraCounter />);

  const chant = screen.getByRole("button", { name: /Add one chant for Om Namah Shivaya/i });
  fireEvent.click(chant);
  fireEvent.click(chant);
  fireEvent.click(chant);
  assert.equal(screen.getByTestId("sadhana-count").textContent, "3");

  act(() => {
    window.dispatchEvent(
      new window.CustomEvent("set-active-mantra", {
        detail: { mantraId: "om-namah-shivaya" },
      })
    );
  });
  assert.equal(screen.getByTestId("sadhana-count").textContent, "3");

  act(() => {
    window.dispatchEvent(
      new window.CustomEvent("set-active-mantra", {
        detail: { mantraId: "gayatri" },
      })
    );
  });
  assert.equal(screen.getByTestId("sadhana-count").textContent, "0");
  assert.match(
    screen.getByRole("button", { name: /Add one chant/i }).getAttribute("aria-label") ?? "",
    /Gayatri Mantra/
  );
  fireEvent.click(screen.getByRole("button", { name: /Add one chant/i }));
  act(() => {
    window.dispatchEvent(
      new window.CustomEvent("set-active-mantra", { detail: { mantraId: "gayatri" } })
    );
  });
  assert.equal(screen.getByTestId("sadhana-count").textContent, "1");
  const registrations = listener.mock.calls.filter(
    (call) => call.arguments[0] === "set-active-mantra"
  );
  assert.equal(registrations.length, 1);
});
