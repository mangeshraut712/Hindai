import "@/test/dom";

import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { SadhanaGenerator } from "./sadhana-generator";

afterEach(cleanup);

function generate() {
  fireEvent.click(screen.getByText("Generate Custom Routine"));
}

const reply = 'data: {"content":"First practice"}\n\n';

for (const when of ["during generation", "after generation"]) {
  test(`changing deity ${when} preserves the submitted heading and mantra`, async (t) => {
    t.mock.method(globalThis, "fetch", async () => new Response(reply));
    render(<SadhanaGenerator />);
    generate();
    if (when === "after generation") await screen.findByText("Use Mantra");
    fireEvent.change(screen.getAllByRole("combobox")[0], { target: { value: "krishna" } });
    await screen.findByText("First practice");
    assert.ok(screen.getByText("Your Guided Lord Shiva Sadhana"));
    let mantra;
    window.addEventListener(
      "set-active-mantra",
      (event) => {
        mantra = (event as CustomEvent).detail.mantraId;
      },
      { once: true }
    );
    fireEvent.click(screen.getByText("Use Mantra"));
    assert.equal(mantra, "om-namah-shivaya");
    generate();
    assert.ok(await screen.findByText("Your Guided Lord Krishna Sadhana"));
  });
}

test("an empty response offers a retry instead of silently ending", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response("data: [DONE]\n\n"));
  render(<SadhanaGenerator />);
  generate();
  await screen.findByText("Generate Custom Routine");
  assert.ok(screen.getByRole("alert"));
  assert.equal(screen.queryByText("Use Mantra"), null);
});

test("an unfinished stream has no copy or mantra actions", async (t) => {
  let finish!: () => void;
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(reply));
      finish = () => controller.close();
    },
  });
  t.mock.method(globalThis, "fetch", async () => new Response(stream));
  render(<SadhanaGenerator />);
  generate();
  await screen.findByText("First practice");
  assert.equal(Boolean(screen.queryByText("Copy")), false);
  assert.equal(Boolean(screen.queryByText("Use Mantra")), false);
  finish();
  await screen.findByText("Use Mantra");
});

test("delayed clipboard success belongs only to the copied routine", async (t) => {
  let resolve!: () => void;
  const pending = new Promise<void>((done) => {
    resolve = done;
  });
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText: () => pending },
  });
  t.after(() => {
    Reflect.deleteProperty(navigator, "clipboard");
  });
  t.mock.method(globalThis, "fetch", async () => new Response(reply));
  render(<SadhanaGenerator />);
  generate();
  fireEvent.click(await screen.findByText("Copy"));
  generate();
  await screen.findByText("Use Mantra");
  await act(async () => resolve());
  assert.equal(Boolean(screen.queryByText("Copied")), false);
  Reflect.deleteProperty(navigator, "clipboard");
  fireEvent.click(screen.getByText("Copy"));
  assert.match(screen.getByRole("alert").textContent!, /manually/);
});
