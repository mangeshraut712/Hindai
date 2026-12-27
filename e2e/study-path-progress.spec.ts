import { expect, test } from "@playwright/test";

test("saving a path preserves steps completed in another tab before its storage event", async ({
  context,
  page,
}) => {
  const second = await context.newPage();
  await second.addInitScript(() =>
    window.addEventListener("storage", (event) => event.stopImmediatePropagation(), true)
  );
  await Promise.all([page.goto("/study-paths"), second.goto("/study-paths")]);
  const path = "#student-foundations";
  await page.locator(path).getByRole("button", { name: "Mark complete" }).first().click();
  await expect(page.locator(path).getByText("Undo")).toBeVisible();
  await second.locator(path).getByRole("button", { name: "Save path" }).click();
  await expect(second.locator(path).getByText("Saved", { exact: true })).toBeVisible();
  await expect(page.locator(path).getByText("Saved", { exact: true })).toBeVisible();
  await second.locator(path).getByText("Undo").click();
  await expect(page.locator(path).getByText("Undo")).toHaveCount(0);
  await page.reload();
  await expect(page.locator(path).getByText("Saved", { exact: true })).toBeVisible();
  await expect(page.locator(path).getByText("Undo")).toHaveCount(0);
});

test("failed study path writes keep the last saved progress and allow retry", async ({ page }) => {
  await page.goto("/study-paths");
  const path = page.locator("#student-foundations");
  await page.evaluate(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === "hindai.study-path-progress") {
        Storage.prototype.setItem = write;
        throw new DOMException("Full", "QuotaExceededError");
      }
      return write.call(this, key, value);
    };
  });
  const save = path.getByRole("button", { name: "Save path" });
  await save.click();
  await expect(path.getByRole("alert")).toBeVisible();
  await expect(save).toBeVisible();
  await save.click();
  await expect(path.getByRole("alert")).toHaveCount(0);
  await page.reload();
  await expect(path.getByText("Saved", { exact: true })).toBeVisible();
});
