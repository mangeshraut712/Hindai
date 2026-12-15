import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { scriptureCatalog } from "@/lib/scripture-catalog";

// Every internal href on the stotra library cards must land on a real route:
// an app/<segment> folder, or a [slug] page generated from scriptureCatalog.
test("stotra library card links resolve to a real route", () => {
  const source = readFileSync(
    join(process.cwd(), "src/components/stotras/stotra-library.tsx"),
    "utf8"
  );
  const hrefs = [...source.matchAll(/href:\s*"(\/[^"]*)"/g)].map((match) => match[1]);
  assert.ok(hrefs.length > 0);

  const slugs = new Set(scriptureCatalog.map((item) => item.slug));
  const dead = hrefs.filter((href) => {
    const segment = href.split("/")[1];
    return !existsSync(join(process.cwd(), "app", segment)) && !slugs.has(segment);
  });
  assert.deepEqual(dead, []);
});
