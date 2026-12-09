import { expect, test } from "@playwright/test";

test("library search exposes a named field and a named clear control", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open search dialog" }).click();
  const search = page.getByRole("textbox", { name: "Search the library" });
  await expect(search).toBeVisible();
  await search.fill("gita");
  await expect(page.getByRole("button", { name: "Clear search" })).toBeVisible();
});

test("clearing the search cancels pending results", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open search dialog" }).click();
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 100));
  const search = page.getByRole("textbox", { name: "Search the library" });

  await search.fill("Bhagavad Gita");
  await page.getByRole("button", { name: "Clear search" }).click();
  await page.clock.runFor(250);

  await expect(search).toHaveValue("");
  await expect(page.getByRole("option")).toHaveCount(0);
  await expect(page.getByText("Start typing to search across all scriptures")).toBeVisible();

  await search.fill("Bhagavad Gita");
  await page.clock.runFor(250);
  await expect(page.getByRole("option").first()).toBeVisible();
});
