import "@/test/dom";

import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { OfflineLibraryButton } from "./offline-library-button";

const mode = process.env.NODE_ENV;
const original = Object.getOwnPropertyDescriptor(navigator, "serviceWorker");

beforeEach(() => {
  Object.assign(process.env, { NODE_ENV: "production" });
  mock.timers.enable({ apis: ["setTimeout"] });
});

afterEach(() => {
  cleanup();
  mock.timers.reset();
  Reflect.deleteProperty(navigator, "serviceWorker");
  if (original) Object.defineProperty(navigator, "serviceWorker", original);
  if (mode === undefined) Reflect.deleteProperty(process.env, "NODE_ENV");
  else Object.assign(process.env, { NODE_ENV: mode });
});

function setup() {
  const postMessage = mock.fn();
  const active = { postMessage };
  let activate!: (registration: { scope: string; active: typeof active }) => void;
  const ready = new Promise<{ scope: string; active: typeof active }>((resolve) => {
    activate = resolve;
  });
  const workers = Object.assign(new window.EventTarget(), {
    ready,
    getRegistration: mock.fn(async () => undefined),
    register: mock.fn(async () => ({ active: null })),
  });
  Object.defineProperty(navigator, "serviceWorker", { configurable: true, value: workers });
  const { unmount } = render(<OfflineLibraryButton />);
  fireEvent.click(screen.getByRole("button", { name: "Save full library offline" }));
  return {
    workers,
    postMessage,
    activate: () =>
      activate({
        scope: window.location.origin + (process.env.NEXT_PUBLIC_BASE_PATH ?? "") + "/",
        active,
      }),
    unmount,
  };
}

test("a stalled startup allows retry without starting two downloads on late activation", async () => {
  const { workers, postMessage, activate } = setup();
  await act(async () => {});
  await act(async () => mock.timers.tick(30000));
  assert.match(screen.getByRole("status").textContent ?? "", /try again/i);
  const retry = screen.getByRole("button");
  assert.equal(retry.hasAttribute("disabled"), false);
  fireEvent.click(retry);
  await act(async () => activate());
  assert.equal(workers.register.mock.callCount(), 2);
  assert.equal(postMessage.mock.callCount(), 1);
  assert.deepEqual(postMessage.mock.calls[0].arguments, [{ type: "SAVE_OFFLINE_LIBRARY" }]);
});

test("leaving Contents before activation does not start a hidden download", async () => {
  const { activate, postMessage, unmount } = setup();
  await act(async () => {});
  unmount();
  await act(async () => activate());
  assert.equal(postMessage.mock.callCount(), 0);
});

test("startup timeout stops once a download has begun", async () => {
  const { workers, postMessage, activate } = setup();
  await act(async () => activate());
  assert.equal(postMessage.mock.callCount(), 1);
  await act(async () => mock.timers.tick(60000));
  assert.equal(screen.getByRole("button").hasAttribute("disabled"), true);
  act(() => {
    workers.dispatchEvent(
      new window.MessageEvent("message", {
        data: { type: "OFFLINE_LIBRARY_PROGRESS", done: true, total: 1, saved: 1, failed: 0 },
      })
    );
  });
  assert.match(screen.getByRole("status").textContent ?? "", /All exported site files/);
});
