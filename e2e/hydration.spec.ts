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

for (const operation of ["getItem", "setItem"] as const) {
  test(`language selection survives a blocked ${operation} and can save again`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript((method) => {
      if (sessionStorage.getItem("storage-tested")) return;
      sessionStorage.setItem("storage-tested", "1");
      const original = Storage.prototype[method];
      const blocked = new Proxy(original, {
        apply(target, storage, args) {
          if (storage === localStorage && args[0] === "hindai-language") {
            Reflect.set(Storage.prototype, method, original);
            throw new DOMException("Language storage blocked", "SecurityError");
          }
          return Reflect.apply(target, storage, args);
        },
      });
      Reflect.set(Storage.prototype, method, blocked);
    }, operation);
    await page.goto("/guide");
    const header = page.locator("header").first();
    await header.getByRole("button", { name: "Marathi", exact: true }).click();
    await page.getByRole("menuitem", { name: "Hindi", exact: true }).click({ timeout: 5000 });
    await header.getByRole("button", { name: "Hindi", exact: true }).click();
    await page.getByRole("menuitem", { name: "Tamil", exact: true }).click();
    await page.reload();
    await expect(header.getByRole("button", { name: "Tamil", exact: true })).toBeVisible();
    expect(errors.filter((message) => message.includes("Language storage blocked"))).toEqual([]);
  });
}

test("language choices remain usable when every write fails across reloads", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (this === localStorage && key === "hindai-language") {
        document.documentElement.dataset.blockedLanguage = value;
        throw new DOMException("Language storage blocked", "QuotaExceededError");
      }
      write.call(this, key, value);
    };
  });
  await page.goto("/guide");
  const header = page.locator("header").first();
  for (const language of ["Hindi", "Tamil"]) {
    await header.getByRole("button", { name: "Marathi", exact: true }).click();
    await page.getByRole("menuitem", { name: language, exact: true }).click();
    await expect(header.getByRole("button", { name: language, exact: true })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-blocked-language", language);
    await page.reload();
    await expect(header.getByRole("button", { name: "Marathi", exact: true })).toBeVisible();
  }
});

test("language choices stay in view after scrolling to the Sanskrit tools", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/sanskrit-tools");
  const trigger = page
    .locator("header")
    .first()
    .getByRole("button", { name: "Marathi", exact: true });
  await expect(trigger).toBeVisible();
  await page.evaluate(() => window.scrollTo({ top: 550, behavior: "instant" }));
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(200);
  await trigger.click();
  const hindi = page.getByRole("menuitem", { name: "Hindi", exact: true });
  await expect(hindi).toBeInViewport();
  const before = await page.evaluate(() => scrollY);
  await page.evaluate(() => window.scrollBy({ top: -200, behavior: "instant" }));
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(before);
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(trigger).toBeInViewport();
  await expect(hindi).toBeInViewport();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await hindi.click();
  await expect(
    page.locator("header").first().getByRole("button", { name: "Hindi", exact: true })
  ).toBeVisible();
});
