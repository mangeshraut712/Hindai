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

test("scripture search clears matches and empty results without losing keyboard focus", async ({
  page,
}) => {
  await page.goto("/contents");
  const field = page.getByRole("textbox", { name: "Search scriptures", exact: true });
  const clear = page.getByRole("button", { name: "Clear search", exact: true });
  await field.fill("ऋग्वेद");
  const result = page.locator("a.group").filter({ hasText: "Rigveda" }).first();
  await expect(result).toBeVisible();
  await field.press("Tab");
  await expect(clear).toBeFocused();
  await clear.press("Enter");
  await expect(field).toBeFocused();
  await expect(field).toHaveValue("");
  await expect(result).toBeHidden();

  await field.fill("no-such-scripture");
  await expect(page.getByText("No scriptures found")).toBeVisible();
  await clear.click();
  await expect(field).toBeFocused();
  await expect(field).toHaveValue("");
  await expect(page.getByText("No scriptures found")).toBeHidden();
});

test("library shortcuts leave composition to the input method", async ({ page }) => {
  await page.goto("/");
  const search = page.getByRole("textbox", { name: "Search the library" });
  await page.getByRole("button", { name: "Open search dialog" }).click();
  await search.press("Escape");
  await expect(search).toBeHidden();
  await page.evaluate(() => {
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "k", ctrlKey: true, isComposing: true })
    );
  });
  await expect(search).toBeHidden();
  await page.keyboard.press("Control+k");
  await search.fill("shivpuran");
  await search.dispatchEvent("keydown", { key: "Enter", isComposing: true });
  await expect(search).toHaveValue("shivpuran");
  await search.press("Enter");
  await expect(page).toHaveURL(/\/shiva-purana\/?$/);
});
