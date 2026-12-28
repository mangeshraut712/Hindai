import { test, expect } from "@playwright/test";
import { isHydrationMessage } from "./hydration-message";

const routes = [
  "/",
  "/contents",
  "/ai-guide",
  "/shivlilamrit",
  "/ganesh-aarti",
  "/panchanga",
  "/sadhana",
  "/guide",
  "/quiz",
  "/stotras",
];

test("recognizes React hydration diagnostics in development and production", () => {
  for (const message of [
    "Warning: Text content does not match server-rendered HTML.",
    "The server rendered HTML did not match the client.",
    "Warning: Prop id did not match.",
    "Hydration failed",
    "Minified React error #418;",
  ]) {
    expect(isHydrationMessage(message), message).toBe(true);
  }
  expect(isHydrationMessage("Minified React error #4180;")).toBe(false);
  expect(isHydrationMessage("Resource preload was unused")).toBe(false);
});

for (const route of routes) {
  test(`no hydration mismatch on ${route}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (["error", "warning"].includes(message.type())) {
        errors.push(message.text());
      }
    });
    page.on("pageerror", (error) => {
      errors.push(error.message);
    });

    await page.goto(route, { waitUntil: "domcontentloaded" });
    await expect(page.locator("header").first()).toBeVisible();

    const hydrationErrors = errors.filter(isHydrationMessage);
    expect(hydrationErrors, hydrationErrors.join("\n\n")).toEqual([]);
  });
}
