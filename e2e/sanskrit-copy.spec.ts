import { expect, test } from "@playwright/test";

for (const studio of ["sanskrit-tools", "sanskrit-nova"]) {
  test(studio + " keeps results available after copy fails and allows retry", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.addInitScript(() => {
      let attempts = 0;
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          async writeText(text: string) {
            if (!attempts++) throw new DOMException("Denied", "NotAllowedError");
            document.body.dataset.copied = text;
          },
        },
      });
    });
    await page.goto("/" + studio);
    const nova = studio === "sanskrit-nova";
    if (nova) await page.getByRole("button", { name: "Transliteration Lab" }).click();
    await page.locator("main textarea").first().fill("योग");
    await page
      .getByRole("button", { name: nova ? "Transliterate" : "Process", exact: true })
      .click();
    const copy = page.getByRole("button", { name: "Copy", exact: true });
    await copy.click();
    await expect(page.getByRole("alert").filter({ hasText: "manually" })).toBeVisible();
    await copy.click();
    await expect(page.getByRole("button", { name: "Copied", exact: true })).toBeVisible();
    await expect(page.locator("body")).toHaveAttribute("data-copied", /yoga/i);
    expect(errors).toEqual([]);
  });

  test(studio + " ignores a delayed copy after replacing the output", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: () =>
            new Promise<void>((resolve) => {
              window.addEventListener("finish-copy", () => resolve(), { once: true });
            }),
        },
      });
    });
    await page.goto("/" + studio);
    const nova = studio === "sanskrit-nova";
    if (nova) await page.getByRole("button", { name: "Transliteration Lab" }).click();
    const input = page.locator("main textarea").first();
    const processText = page.getByRole("button", {
      name: nova ? "Transliterate" : "Process",
      exact: true,
    });
    const copy = page.getByRole("button", { name: "Copy", exact: true });
    await input.fill("योग");
    await processText.click();
    await copy.click();
    await expect(page.getByRole("button", { name: "Copying…" })).toBeDisabled();
    await input.fill("राम");
    await processText.click();
    await expect(copy).toBeEnabled();
    await page.evaluate(() => {
      window.dispatchEvent(new Event("finish-copy"));
      Object.defineProperty(navigator, "clipboard", { value: undefined });
    });
    await copy.click();
    await expect(page.getByRole("alert").filter({ hasText: "manually" })).toBeVisible();
  });
}
