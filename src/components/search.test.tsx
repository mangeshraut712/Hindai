import "@/test/dom";

import assert from "node:assert/strict";
import { afterEach, before, mock, test } from "node:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement, type ComponentType, type ReactNode } from "react";

afterEach(() => {
  cleanup();
  destinations.length = 0;
});

function wait(ms: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function passthrough({ children }: { children?: ReactNode }) {
  return createElement("div", null, children);
}

const destinations: string[] = [];

before(() => {
  mock.module("next/navigation", {
    namedExports: {
      useRouter: () => ({
        push(href: string) {
          destinations.push(href);
        },
        replace() {},
        prefetch() {},
        back() {},
        forward() {},
        refresh() {},
      }),
    },
  });
  const Command = Object.assign(
    ({ children }: { children?: ReactNode }) => createElement("div", null, children),
    {
      List: ({ children }: { children?: ReactNode }) => createElement("div", null, children),
      Item: ({ children, onSelect }: { children?: ReactNode; onSelect?: () => void }) =>
        createElement("button", { type: "button", onClick: () => onSelect?.() }, children),
    }
  );
  mock.module("cmdk", { namedExports: { Command } });
  mock.module("@/components/ui/dialog", {
    namedExports: {
      Dialog: ({ children, open }: { children?: ReactNode; open?: boolean }) =>
        open === false ? null : createElement("div", null, children),
      DialogContent: passthrough,
      DialogHeader: passthrough,
      DialogTitle: ({ children }: { children?: ReactNode }) => createElement("h2", null, children),
      DialogDescription: ({ children }: { children?: ReactNode }) =>
        createElement("p", null, children),
    },
  });
});

test("a search timeout does not apply results after the query changed", async () => {
  const searchModule = await import("./search");
  const SearchDialog = searchModule.SearchDialog as ComponentType<{
    open: boolean;
    onOpenChange: (open: boolean) => void;
  }>;

  render(<SearchDialog open onOpenChange={() => {}} />);
  const input = screen.getByLabelText("Search the library");
  fireEvent.change(input, { target: { value: "Hanuman" } });
  await wait(100);
  fireEvent.change(input, { target: { value: "zzzz-not-a-real-page" } });
  await wait(60);

  assert.equal((input as HTMLInputElement).value, "zzzz-not-a-real-page");
  const text = document.body.textContent ?? "";
  assert.equal(text.includes("Ramayana"), false);
});

test("accepting an input method candidate keeps the library search open", async () => {
  const { SearchDialog } = await import("./search");
  const changes: boolean[] = [];
  render(<SearchDialog open onOpenChange={(open) => changes.push(open)} />);
  const input = screen.getByLabelText("Search the library");
  fireEvent.change(input, { target: { value: "shivpuran" } });
  fireEvent.keyDown(input, { key: "Enter", isComposing: true });
  fireEvent.keyDown(input, { key: "Enter", keyCode: 229 });
  fireEvent.keyDown(input, { key: "k", ctrlKey: true, isComposing: true });
  assert.deepEqual(changes, []);
  assert.deepEqual(destinations, []);
  fireEvent.keyDown(input, { key: "Enter" });
  assert.deepEqual(changes, [false]);
  assert.deepEqual(destinations, ["/shiva-purana"]);
  fireEvent.keyDown(document, { key: "k", ctrlKey: true });
  assert.deepEqual(changes, [false, true]);
});

test("clearing a voice result returns focus and prevents Enter from opening the old match", async () => {
  const { SearchDialog } = await import("./search");
  const changes: boolean[] = [];
  render(<SearchDialog open voiceQuery="shivpuran" onOpenChange={(open) => changes.push(open)} />);
  const input = screen.getByLabelText<HTMLInputElement>("Search the library");
  assert.equal(input.value, "shivpuran");

  const clear = screen.getByRole("button", { name: "Clear search" });
  clear.focus();
  fireEvent.click(clear);
  assert.equal(document.activeElement === input, true);
  assert.equal(input.value, "");
  fireEvent.keyDown(input, { key: "Enter" });
  assert.deepEqual(destinations, []);
  assert.deepEqual(changes, []);
});
