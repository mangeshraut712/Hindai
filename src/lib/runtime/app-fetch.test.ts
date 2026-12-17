import assert from "node:assert/strict";
import { afterEach, before, test } from "node:test";

// The runtime flags are read from the environment when the module loads, so pin the
// defaults (public Worker, server API on, no base path) before importing it.
delete process.env.NEXT_PUBLIC_API_BASE;
delete process.env.NEXT_PUBLIC_HAS_SERVER_API;
delete process.env.NEXT_PUBLIC_BASE_PATH;

let mod: typeof import("./app-fetch");
let worker: string;
const realFetch = globalThis.fetch;

before(async () => {
  mod = await import("./app-fetch");
  ({ PUBLIC_GEMMA_WORKER: worker } = await import("./capabilities"));
});

afterEach(() => {
  globalThis.fetch = realFetch;
});

test("appUrl sends API paths to the Worker and keeps page paths on the site", () => {
  assert.equal(mod.appUrl("/api/ai/chat"), worker + "/api/ai/chat");
  assert.equal(mod.appUrl("/api/ai/chat?x=1"), worker + "/api/ai/chat?x=1");
  assert.equal(mod.appUrl("/library"), "/library");
  assert.equal(mod.appUrl("library"), "/library");
  assert.equal(mod.appUrl("api-docs"), "/api-docs");
});

test("assertServerApiRouteAvailable accepts Worker routes and names the feature otherwise", () => {
  assert.doesNotThrow(() => mod.assertServerApiRouteAvailable("/api/ai/translate"));
  assert.doesNotThrow(() => mod.assertServerApiRouteAvailable("/api/ai/chat/"));
  assert.throws(
    () => mod.assertServerApiRouteAvailable("/api/admin/reindex", "Reindexing"),
    /^Error: Reindexing is unavailable from the configured public Worker\.$/
  );
  assert.doesNotThrow(() => mod.assertServerApiAvailable());
});

test("appFetch calls fetch with the resolved Worker URL and passes init through", async () => {
  const calls: [string, RequestInit | undefined][] = [];
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    calls.push([String(input), init]);
    return new Response("ok", { status: 200 });
  }) as typeof fetch;

  const init = { method: "POST", body: "{}" };
  const res = await mod.appFetch("/api/ai/quiz", init);
  assert.equal(await res.text(), "ok");
  assert.deepEqual(calls, [[worker + "/api/ai/quiz", init]]);
});

test("appFetch refuses unsupported routes without calling fetch", () => {
  let called = false;
  globalThis.fetch = (async () => {
    called = true;
    return new Response();
  }) as typeof fetch;

  assert.throws(
    () => mod.appFetch("/api/unknown"),
    /unavailable from the configured public Worker/
  );
  assert.equal(called, false);
});
