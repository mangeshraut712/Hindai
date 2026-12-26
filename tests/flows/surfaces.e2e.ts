import { test } from "@e2e-dev/web";
import { expect } from "e2e";

// Every public top-level route has a render assertion; dedicated journeys prove state changes.
const routes = [
  "/contents",
  "/katha",
  "/stotras",
  "/recite",
  "/audio",
  "/pilgrimage",
  "/festivals",
  "/ganeshotsav",
  "/ganesh-aarti",
  "/sadhana",
  "/panchanga",
  "/daily",
  "/quiz",
  "/study-paths",
  "/ai-guide",
  "/guide",
  "/vision",
  "/preface",
  "/structure",
  "/dharma",
  "/mahadev",
  "/sanskrit-tools",
  "/sanskrit-nova",
  "/durga-saptashati",
  "/shivlilamrit",
  "/harivijay",
  "/haripaat",
  "/devi-mahatmyam",
  "/community",
  "/ramvijay",
  "/frameworks",
  "/philosophies",
  "/learning",
  "/projects",
  "/devi",
  "/vishnu",
  "/ganesha",
  "/developer-agent",
  "/satyanarayan-puja",
];
for (const route of routes) {
  test(`public surface ${route} renders content and a return path`, async ({
    app,
    screen,
    browser,
  }) => {
    await app.open(route);
    await expect(browser.locator("main")).toBeVisible();
    await expect(browser.locator("main h1").first()).toHaveText(/\S/);
    await expect(screen.getByRole("link", "Hind AI home")).toBeVisible();
    expect(await browser.title()).not.toContain("404");
    expect(await browser.evaluate(() => document.body.innerText)).not.toContain(
      "This page could not be found"
    );
  });
}

test("unknown scripture provides a recovery link", async ({ app, screen, browser }) => {
  await app.open("/nonexistent-scripture-regression");
  await expect(browser.locator("#main-content")).toContainText(/not found|404/i);
  await screen
    .getByRole("link", /home|library/i)
    .first()
    .tap();
  await expect(browser).not.toHaveURL(/nonexistent-scripture/);
});

test("mobile navigation and theme remain usable on the library", async ({
  app,
  screen,
  browser,
}) => {
  await browser.setViewport({ width: 375, height: 812 });
  await app.open("/contents");
  // A streamed copy of the library can remain hidden briefly during hydration.
  const libraryHeading = screen
    .getByRole("main")
    .getByRole("heading", "Hindusthan granthalay.", { level: 1, exact: true });
  await expect(libraryHeading).toBeVisible();
  expect(
    await browser.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
  ).toBe(true);
  // The site intentionally defaults to dark; establish light before checking the toggle.
  if (await browser.evaluate(() => document.documentElement.classList.contains("dark"))) {
    await screen.getByRole("button", "Toggle theme").tap();
  }
  await expect(browser.locator("html")).toHaveAttribute("class", /light/);
  await app.screenshot("library-mobile-light");
  await screen.getByRole("button", "Toggle theme").tap();
  await expect(browser.locator("html")).toHaveAttribute("class", /dark/);
  await browser.reload();
  await expect(browser.locator("html")).toHaveAttribute("class", /dark/);
  await expect(libraryHeading).toBeVisible();
  await app.screenshot("library-mobile-dark");
  await screen.getByRole("button", "Open navigation menu").tap();
  await expect(screen.getByRole("dialog")).toBeVisible();
  await screen
    .getByRole("dialog")
    .getByRole("link", /^Panchanga/)
    .tap();
  await expect(browser).toHaveURL(/\/panchanga/);
  await browser.setViewport({ width: 1440, height: 900 });
  await app.open("/contents");
  await app.screenshot("library-desktop-dark");
  await screen.getByRole("button", "Toggle theme").tap();
  await expect(browser.locator("html")).toHaveAttribute("class", /light/);
  await app.screenshot("library-desktop-light");
});
