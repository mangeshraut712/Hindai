import { test } from "@e2e-dev/web";
import { expect } from "e2e";

test("legacy Devi Mahatmyam bookmark names the text and continues to Durga", async ({
  app,
  screen,
  browser,
}) => {
  await app.open("/devi-mahatmyam");
  await expect(screen.getByRole("heading", "Devi Mahatmyam", { level: 1 })).toBeVisible();
  await expect(browser.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /\/durga-saptashati\/?$/
  );
  await app.screenshot("devi-mahatmyam-alias");
  await screen.getByRole("link", /Continue to.*दुर्गा सप्तशती/).tap();
  await expect(browser).toHaveURL(/\/durga-saptashati/);
  await expect(browser.locator("main h1")).toHaveText("Devi Mahatmya as a living Chandi patha");
});
