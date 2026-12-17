import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { getLocalStorageItem, removeLocalStorageItem, setLocalStorageItem } from "./utils";

type G = { window?: unknown };
const g = globalThis as G;

afterEach(() => {
  delete g.window;
});

function installStorage(overrides: Partial<Storage> = {}) {
  const data = new Map<string, string>();
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
    ...overrides,
  };
  g.window = { localStorage: storage };
  return data;
}

test("storage helpers are no-ops on the server", () => {
  delete g.window;
  assert.equal(getLocalStorageItem("k"), null);
  assert.doesNotThrow(() => setLocalStorageItem("k", 1));
  assert.doesNotThrow(() => removeLocalStorageItem("k"));
});

test("values round-trip as JSON and can be removed", () => {
  const data = installStorage();
  setLocalStorageItem("goal", { mantra: "om", count: 108 });
  assert.equal(data.get("goal"), '{"mantra":"om","count":108}');
  assert.deepEqual(getLocalStorageItem<{ mantra: string; count: number }>("goal"), {
    mantra: "om",
    count: 108,
  });
  removeLocalStorageItem("goal");
  assert.equal(getLocalStorageItem("goal"), null);
});

test("missing, empty and corrupt entries read as null", () => {
  const data = installStorage();
  data.set("empty", "");
  data.set("corrupt", "{not json");
  assert.equal(getLocalStorageItem("missing"), null);
  assert.equal(getLocalStorageItem("empty"), null);
  assert.equal(getLocalStorageItem("corrupt"), null);
});

test("storage errors such as a full quota or blocked access are swallowed", () => {
  const fail = () => {
    throw new Error("QuotaExceededError");
  };
  installStorage({ getItem: fail, setItem: fail, removeItem: fail });
  assert.equal(getLocalStorageItem("k"), null);
  assert.doesNotThrow(() => setLocalStorageItem("k", "v"));
  assert.doesNotThrow(() => removeLocalStorageItem("k"));
});
