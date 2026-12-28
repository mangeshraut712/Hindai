import { test, expect } from "@playwright/test";

test("ebook links retain the site prefix after client navigation", async ({ page, baseURL }) => {
  await page.route("**/*", (route) =>
    new URL(route.request().url()).hostname === "127.0.0.1" ? route.continue() : route.abort()
  );
  const home = new URL(baseURL!);
  expect(home.pathname).toBe("/Hindai/");
  const prefix = home.pathname.replace(/\/$/, "");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(home.href);
  await expect
    .poll(() => page.evaluate(() => sessionStorage.getItem("hindai.bootSplash.seen")))
    .toBe("true");
  await page.evaluate(() => {
    document.documentElement.dataset.navigation = "client";
  });
  const link = page
    .locator(`a[href="${prefix}/shivlilamrit/"], a[href="${prefix}/shivlilamrit"]`)
    .first();
  await link.evaluate((anchor: HTMLAnchorElement) => anchor.click());
  await expect(page.getByTestId("ebook-pdf-en")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-navigation", "client");
  for (const id of ["ebook-pdf-hero", "ebook-pdf-en", "ebook-pdf-mr"]) {
    await expect(page.getByTestId(id)).toHaveAttribute(
      "href",
      `${prefix}/ebook/Shivlilamrut_Kathasar_Adhyay_1_to_15.pdf`
    );
  }
});
