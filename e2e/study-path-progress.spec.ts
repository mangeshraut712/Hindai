import { expect, test, type Page } from "@playwright/test";

async function failNextProgressWrite(page: Page) {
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
}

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
  await failNextProgressWrite(page);
  const save = path.getByRole("button", { name: "Save path" });
  await save.click();
  await expect(path.getByRole("alert")).toBeVisible();
  await expect(save).toBeVisible();
  await save.click();
  await expect(path.getByRole("alert")).toHaveCount(0);
  await page.reload();
  await expect(path.getByText("Saved", { exact: true })).toBeVisible();
});

test("progress counts only distinct steps in the current path without rewriting storage", async ({
  page,
}) => {
  const saved = JSON.stringify({
    "student-foundations": {
      saved: true,
      completedStepIds: ["student-structure", "student-structure", "retired", "older"],
    },
  });
  await page.addInitScript(
    (value) => localStorage.setItem("hindai.study-path-progress", value),
    saved
  );
  await page.goto("/study-paths");
  const path = page.locator("#student-foundations");
  await expect(path.getByText("Undo")).toHaveCount(1);
  await expect(path.getByText("Progress: 33% complete")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("hindai.study-path-progress"))).toBe(saved);
});

test("a save from another tab retires the failed action prompt", async ({ page, context }) => {
  const other = await context.newPage();
  await Promise.all([page.goto("/study-paths"), other.goto("/study-paths")]);
  const path = page.locator("#student-foundations");
  await failNextProgressWrite(page);
  await path.getByRole("button", { name: "Save path" }).click();
  await expect(path.getByRole("alert")).toBeVisible();
  await other.locator("#student-foundations").getByRole("button", { name: "Save path" }).click();
  await expect(path.getByText("Saved", { exact: true })).toBeVisible();
  await expect(path.getByRole("alert")).toHaveCount(0);
});
