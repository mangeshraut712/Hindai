import assert from "node:assert/strict";
import { before, test } from "node:test";

// Mirror the GitHub Pages build (npm run build:pages): base path set, no explicit site URL.
// The constants are read when the module loads, so set the environment before importing it.
process.env.NEXT_PUBLIC_BASE_PATH = "/Hindai";
delete process.env.NEXT_PUBLIC_SITE_URL;

let site: typeof import("./site");

before(async () => {
  site = await import("./site");
});

test("the Pages build derives its site URL from the Pages origin and base path", () => {
  assert.equal(site.BASE_PATH, "/Hindai");
  assert.equal(site.SITE_URL, "https://mangeshraut712.github.io/Hindai");
});

test("publicUrl prefixes the base path exactly once", () => {
  assert.equal(site.publicUrl("/icons/om.svg"), "/Hindai/icons/om.svg");
  assert.equal(site.publicUrl("icons/om.svg"), "/Hindai/icons/om.svg");
  assert.equal(site.publicUrl("/Hindai/icons/om.svg"), "/Hindai/icons/om.svg");
  assert.equal(site.publicUrl("/Hindai"), "/Hindai");
  // A sibling path that only starts with the same letters still gets the prefix.
  assert.equal(site.publicUrl("/HindaiExtra/x.png"), "/Hindai/HindaiExtra/x.png");
});

test("publicUrl leaves empty and absolute URLs alone", () => {
  assert.equal(site.publicUrl(""), "");
  assert.equal(site.publicUrl("https://cdn.example.com/a.png"), "https://cdn.example.com/a.png");
  assert.equal(site.publicUrl("http://example.com"), "http://example.com");
});

test("absolutePageUrl always returns one trailing slash", () => {
  const root = "https://mangeshraut712.github.io/Hindai";
  assert.equal(site.absolutePageUrl(), root + "/");
  assert.equal(site.absolutePageUrl(""), root + "/");
  assert.equal(site.absolutePageUrl("/"), root + "/");
  assert.equal(site.absolutePageUrl("/gita"), root + "/gita/");
  assert.equal(site.absolutePageUrl("gita/2/"), root + "/gita/2/");
});
