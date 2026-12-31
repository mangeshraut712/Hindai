import { test, expect } from "@playwright/test";

test.describe("Festival encyclopedia", () => {
  test("festivals hub and deep Maha Shivaratri article", async ({ page }) => {
    await page.goto("/festivals");
    await expect(page.getByRole("heading", { name: /Hindu festivals with origin/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /Month by month/i })).toBeVisible();
    const march = page.locator("#march");
    await expect(march.getByRole("link", { name: /Maha Shivaratri/i })).toContainText("2027");
    await expect(page.locator("#february").getByText("Maha Shivaratri")).toHaveCount(0);
    await expect(page.getByRole("link", { name: /Onam/i }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /Chhath Puja/i }).first()).toBeVisible();
    await page
      .getByRole("link", { name: /Maha Shivaratri/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/festivals\/maha-shivaratri/);
    const dates = page.locator("article section").first().locator("time");
    await expect(dates).toHaveText([/15 February 2026/, /6 March 2027/]);
    await expect(dates.nth(0)).toHaveAttribute("datetime", "2026-02-15");
    await expect(dates.nth(1)).toHaveAttribute("datetime", "2027-03-06");
    await expect(page.getByRole("heading", { name: "Origin / katha" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "In the temple" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Do", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Don’t", exact: true })).toBeVisible();
    await expect(page.getByText(/Tradition — Purāṇa/i)).toBeVisible();
  });
});

test.describe("Katha grantha", () => {
  test("katha hub and Mahadeva chapters", async ({ page }) => {
    await page.goto("/katha");
    await expect(page.getByRole("heading", { name: /Book-depth god stories/i })).toBeVisible();
    await page
      .getByRole("link", { name: /Mahadeva Katha/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/katha\/mahadev/);
    await expect(page.getByRole("heading", { name: "Chapters" })).toBeVisible();
    await expect(page.getByRole("heading", { name: /Linga of light/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Open tirtha home/i })).toBeVisible();
  });
});
