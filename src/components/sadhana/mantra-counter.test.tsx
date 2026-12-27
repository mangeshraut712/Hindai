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

const historyKey = "hind-ai-sadhana-history";
const counterKey = "hind-ai-sadhana-counter";

function startSession() {
  cleanup();
  window.localStorage.clear();
  render(<MantraCounter />);
  fireEvent.click(screen.getByRole("button", { name: /Add one chant/i }));
  return screen.getByRole("button", { name: /Save session/i });
}

test("a rejected history write keeps the count for a single retry", (t) => {
  const save = startSession();
  const store = window.localStorage;
  const write = store.setItem.bind(store);
  const mock = t.mock.method(window.Storage.prototype, "setItem", (key: string, value: string) => {
    if (key === historyKey) throw new Error("quota");
    write(key, value);
  });
  fireEvent.click(save);
  assert.equal(screen.getByTestId("sadhana-count").textContent, "1");
  assert.match(screen.getByRole("alert").textContent ?? "", /not saved/i);
  mock.mock.restore();
  fireEvent.click(save);
  assert.equal(screen.getByTestId("sadhana-count").textContent, "0");
  assert.equal(screen.queryByRole("alert"), null);
  assert.equal(JSON.parse(store.getItem(historyKey) ?? "[]").length, 1);
});

test("saving uses the latest eight sessions, including saves from another tab", () => {
  const save = startSession();
  const recent = Array.from({ length: 8 }, (_, i) => ({
    id: String(i),
    mantraId: "gayatri",
    mantraName: "Gayatri Mantra",
    count: 10 + i,
    goal: 108,
    completedAt: "2026-12-25T12:00:00.000Z",
  }));
  window.localStorage.setItem(historyKey, JSON.stringify(recent));
  fireEvent.click(save);
  const sessions = JSON.parse(window.localStorage.getItem(historyKey) ?? "[]");
  assert.deepEqual(sessions.slice(1), recent.slice(0, 7));
  assert.equal(sessions[0].count, 1);
});

test("counter storage failures leave counting usable and recover on the next chant", (t) => {
  cleanup();
  window.localStorage.clear();
  const mock = t.mock.method(window.Storage.prototype, "setItem", () => {
    throw new Error("blocked");
  });
  render(<MantraCounter />);
  const chant = screen.getByRole("button", { name: /Add one chant/i });
  fireEvent.click(chant);
  assert.equal(screen.getByTestId("sadhana-count").textContent, "1");
  assert.match(screen.getByRole("alert").textContent ?? "", /counter/i);
  mock.mock.restore();
  fireEvent.click(chant);
  assert.equal(screen.queryByRole("alert"), null);
  assert.equal(JSON.parse(window.localStorage.getItem(counterKey) ?? "{}").count, 2);
});

test("unreadable history is not replaced on mount or save", () => {
  cleanup();
  window.localStorage.clear();
  window.localStorage.setItem(historyKey, "[null]");
  render(<MantraCounter />);
  fireEvent.click(screen.getByRole("button", { name: /Add one chant/i }));
  fireEvent.click(screen.getByRole("button", { name: /Save session/i }));
  assert.equal(window.localStorage.getItem(historyKey), "[null]");
  assert.equal(screen.getByTestId("sadhana-count").textContent, "1");
  assert.match(screen.getByRole("alert").textContent ?? "", /not saved/i);
});

test("transient read failure must not replace existing progress with a new count", (t) => {
  cleanup();
  const store = window.localStorage;
  store.clear();
  const original = JSON.stringify({ selectedMantraId: "gayatri", count: 54, goal: 108 });
  store.setItem(counterKey, original);
  const get = window.Storage.prototype.getItem;
  const mock = t.mock.method(
    window.Storage.prototype,
    "getItem",
    function (this: Storage, key: string) {
      if (key === counterKey) throw new Error("read unavailable");
      return get.call(this, key);
    }
  );
  render(<MantraCounter />);
  mock.mock.restore();
  fireEvent.click(screen.getByRole("button", { name: /Add one chant/i }));
  assert.equal(store.getItem(counterKey), original);
  assert.match(screen.getByRole("alert").textContent ?? "", /counter/i);
});

test("saving a session does not reset newer counter progress from a second tab", () => {
  cleanup();
  const store = window.localStorage;
  store.clear();
  render(<MantraCounter />);
  fireEvent.click(screen.getByRole("button", { name: /Add one chant/i }));
  const newer = JSON.stringify({ selectedMantraId: "gayatri", count: 54, goal: 108 });
  store.setItem(counterKey, newer);
  fireEvent.click(screen.getByRole("button", { name: /Save session/i }));
  assert.equal(JSON.parse(store.getItem(historyKey) ?? "[]")[0].count, 1);
  assert.equal(store.getItem(counterKey), newer);
  assert.match(screen.getByRole("alert").textContent ?? "", /counter/i);
});

test("a failed counter reset cannot replay an already saved session on reload", (t) => {
  cleanup();
  const store = window.localStorage;
  store.clear();
  render(<MantraCounter />);
  fireEvent.click(screen.getByRole("button", { name: /Add one chant/i }));
  const write = window.Storage.prototype.setItem;
  const mock = t.mock.method(
    window.Storage.prototype,
    "setItem",
    function (this: Storage, key: string, value: string) {
      if (key === counterKey && JSON.parse(value).count === 0) throw new Error("reset failed");
      write.call(this, key, value);
    }
  );
  fireEvent.click(screen.getByRole("button", { name: /Save session/i }));
  mock.mock.restore();
  assert.equal(JSON.parse(store.getItem(historyKey) ?? "[]").length, 1);
  cleanup();
  render(<MantraCounter />);
  assert.equal(screen.getByTestId("sadhana-count").textContent, "0");
  fireEvent.click(screen.getByRole("button", { name: /Save session/i }));
  assert.equal(JSON.parse(store.getItem(historyKey) ?? "[]").length, 1);
  fireEvent.click(screen.getByRole("button", { name: /Add one chant/i }));
  fireEvent.click(screen.getByRole("button", { name: /Save session/i }));
  assert.equal(JSON.parse(store.getItem(historyKey) ?? "[]").length, 2);
});

test("two tabs saving the same persisted draft create one history entry", () => {
  cleanup();
  window.localStorage.clear();
  render(<MantraCounter />);
  fireEvent.click(screen.getByRole("button", { name: /Add one chant/i }));
  render(<MantraCounter />);
  const buttons = screen.getAllByRole("button", { name: /Save session/i });
  fireEvent.click(buttons[0]);
  fireEvent.click(buttons[1]);
  assert.equal(JSON.parse(window.localStorage.getItem(historyKey) ?? "[]").length, 1);
});

test("a failed count write and reset cannot replay the last persisted draft", (t) => {
  const save = startSession();
  const store = window.localStorage;
  const write = store.setItem.bind(store);
  const mock = t.mock.method(window.Storage.prototype, "setItem", (key: string, value: string) => {
    if (key === counterKey) throw new Error("full");
    write(key, value);
  });
  fireEvent.click(screen.getByRole("button", { name: /Add one chant/i }));
  fireEvent.click(save);
  mock.mock.restore();
  assert.equal(JSON.parse(store.getItem(historyKey) ?? "[]")[0].count, 2);
  cleanup();
  render(<MantraCounter />);
  assert.equal(screen.getByTestId("sadhana-count").textContent, "0");
});

test("changing a goal does not turn a shared count into a second session", () => {
  const save = startSession();
  render(<MantraCounter />);
  fireEvent.click(screen.getAllByRole("button", { name: "54" })[1]);
  fireEvent.click(save);
  fireEvent.click(screen.getAllByRole("button", { name: /Save session/i })[1]);
  assert.equal(JSON.parse(window.localStorage.getItem(historyKey) ?? "[]").length, 1);
});

test("a tab recognizing a completed draft can persist its next chant", () => {
  const save = startSession();
  render(<MantraCounter />);
  fireEvent.click(save);
  fireEvent.click(screen.getAllByRole("button", { name: /Save session/i })[1]);
  fireEvent.click(screen.getAllByRole("button", { name: /Add one chant/i })[1]);
  assert.equal(JSON.parse(window.localStorage.getItem(counterKey) ?? "{}").count, 1);
  assert.equal(screen.queryByRole("alert"), null);
});
