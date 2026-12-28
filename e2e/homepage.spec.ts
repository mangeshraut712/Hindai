import { test, expect } from "@playwright/test";

test.describe("Homepage Layout Tests", () => {
  test("Bhagavad Gita roadmap opens the scripture page", async ({ page }) => {
    await page.goto("/");
    const heading = page.getByRole("heading", { name: "Bhagavad Gita Core Shlokas" });
    const study = heading
      .locator("xpath=ancestor::div[contains(@class,'rounded-[24px]')][1]")
      .getByRole("link", { name: "Study" });
    await expect(study).toHaveAttribute("href", "/bhagavad-gita");
    await study.click();
    await expect(page).toHaveURL(/\/bhagavad-gita$/);
    await expect(page.getByRole("heading", { level: 1, name: "Bhagavad Gita" })).toBeVisible();
  });

  test("should load homepage successfully", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Hind AI/);
  });

  test("should have proper grid layout for study modes", async ({ page }) => {
    await page.goto("/");

    // Check if study modes section exists
    const studyModesSection = page.locator("section").filter({ hasText: "Modern restraint" });
    await expect(studyModesSection).toBeVisible();

    // Check for grid container
    const gridContainer = studyModesSection.locator(".grid");
    await expect(gridContainer).toBeVisible();

    // Check if cards are visible
    const cards = gridContainer.locator(".surface-panel");
    const cardCount = await cards.count();
    expect(cardCount).toBeGreaterThan(0);
    console.log(`Found ${cardCount} study mode cards`);
  });

  test("should have responsive grid on mobile", async ({ page, isMobile }) => {
    await page.goto("/");

    if (isMobile) {
      // On mobile, study mode cards should be in 2 columns
      const studyModesGrid = page
        .locator("section")
        .filter({ hasText: "Modern restraint" })
        .locator(".grid");
      const gridClass = await studyModesGrid.getAttribute("class");
      console.log("Mobile grid classes:", gridClass);
      expect(gridClass).toContain("sm:grid-cols-2");
    }
  });

  test("should have proper spacing on tablet", async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto("/");

    // Check that sections have proper padding
    const section = page.locator("section").nth(1);
    await expect(section).toBeVisible();
  });

  test("should have proper footer layout", async ({ page }) => {
    await page.goto("/");

    const footer = page.locator("footer");
    await expect(footer).toBeVisible();

    // Check for footer grid - use the main grid container
    const footerGrid = footer.locator(".grid").first();
    await expect(footerGrid).toBeVisible();
  });

  test("should have working navigation", async ({ page }) => {
    await page.goto("/");

    // Check if header is visible
    const header = page.locator("header");
    await expect(header).toBeVisible();

    // Check that navigation links exist in the DOM
    const navLinks = header.locator("a[href]");
    const linkCount = await navLinks.count();
    expect(linkCount).toBeGreaterThan(0);

    // Check that at least one navigation link is visible
    const visibleLinks = navLinks.filter({ visible: true });
    const visibleCount = await visibleLinks.count();
    expect(visibleCount).toBeGreaterThan(0);
  });

  test("should have no console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error" && !msg.text().includes("Failed to fetch RSC payload")) {
        errors.push(msg.text());
      }
    });

    await page.goto("/");
    await page.waitForLoadState("networkidle");

    if (errors.length > 0) {
      console.error("Console errors found:", errors);
    }
    expect(errors.length).toBe(0);
  });

  test("should have proper hero section", async ({ page }) => {
    await page.goto("/");

    const heroSection = page.locator("section").first();
    await expect(heroSection).toBeVisible();

    // Check for hero content
    const heroContent = heroSection.locator("h1, h2");
    await expect(heroContent.first()).toBeVisible();
  });

  test("skip link targets main content", async ({ page }) => {
    await page.goto("/");
    const skip = page.getByRole("link", { name: "Skip to main content" });
    await expect(skip).toHaveAttribute("href", "#main-content");
    await expect(page.locator("#main-content")).toBeVisible();
  });
});

test.describe("Sadhana history dashboard", () => {
  for (const stored of ["null", "{}", "[null]", "{"]) {
    test(`invalid history ${stored} leaves the homepage usable`, async ({ page }) => {
      await page.addInitScript((value) => {
        localStorage.setItem("hind-ai-sadhana-history", value);
      }, stored);
      await page.goto("/");
      await expect(
        page.getByRole("heading", { name: "Track your spiritual progress." })
      ).toBeVisible();
      const chants = page.getByText("Daily Sadhana Chants", { exact: true }).locator("..");
      await expect(chants.locator("p").nth(1)).toHaveText("0");
    });
  }

  test("only valid numeric counts contribute to session totals", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem(
        "hind-ai-sadhana-history",
        JSON.stringify([
          { count: 108 },
          { count: 108 },
          { count: "108" },
          { count: -1 },
          { count: 1.5 },
          null,
        ])
      );
    });
    await page.goto("/");
    const chants = page.getByText("Daily Sadhana Chants", { exact: true }).locator("..");
    await expect(chants.locator("p").nth(1)).toHaveText("216");
    await expect(chants).toContainText("Completed 2 full Malas");
    const sessions = page.getByText("Sadhana Sessions", { exact: true }).locator("..");
    await expect(sessions.locator("p").nth(1)).toHaveText("2");
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem("hind-ai-sadhana-history")))
      .toBe(
        JSON.stringify([
          { count: 108 },
          { count: 108 },
          { count: "108" },
          { count: -1 },
          { count: 1.5 },
          null,
        ])
      );
    await page.reload();
    await expect(chants.locator("p").nth(1)).toHaveText("216");
  });
});

test.describe("Reading shelf keyboard navigation", () => {
  test.use({ reducedMotion: "reduce" });

  test.beforeEach(async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#reading-shelf button[aria-label^='Save ']").first()).toBeEnabled();
  });

  test("both clear controls return focus to the reading shelf search", async ({ page }) => {
    const shelf = page.locator("#reading-shelf");
    const input = shelf.getByRole("textbox", { name: "Search reading shelf" });
    for (const name of ["No matches · Clear search", "Clear shelf search"]) {
      await input.fill("no-such-reading-12345");
      await shelf.getByRole("button", { name, exact: true }).press("Enter");
      await expect(input).toHaveValue("");
      await expect(input).toBeFocused();
    }
  });

  test("showing more titles puts the first new book in keyboard reach", async ({ page }) => {
    const shelf = page.locator("#reading-shelf");
    await shelf.getByRole("button", { name: "All titles" }).click();
    const links = shelf.getByRole("link");
    const count = await links.count();
    await shelf.getByRole("button", { name: "Show more titles" }).press("Enter");
    await expect(links.nth(count)).toBeFocused();
  });

  test("removing the last visible bookmark focuses the title revealed in its place", async ({
    page,
  }) => {
    const shelf = page.locator("#reading-shelf");
    await shelf.getByRole("button", { name: "All titles" }).click();
    const books = shelf.locator("li button");
    const count = await books.count();
    await shelf.getByRole("button", { name: "Show more titles" }).press("Enter");
    const nextTitle = await books.nth(count).getAttribute("aria-label");
    for (let index = 0; index <= count; index++) {
      await books.nth(index).press("Enter");
    }

    await shelf.getByRole("button", { name: /^Saved/ }).press("Enter");
    await expect(books).toHaveCount(count);
    await books.last().press("Space");
    await expect(books.last()).toHaveAttribute("aria-label", nextTitle ?? "");
    await expect(books.last()).toBeFocused();
    await page.keyboard.press("Space");
    await expect(books).toHaveCount(count - 1);
    await expect(books.last()).toBeFocused();
  });

  test("another tab shrinking Saved restores focus only when Show more disappears", async ({
    page,
    context,
  }) => {
    const shelf = page.locator("#reading-shelf");
    const books = shelf.locator("li button");
    const more = shelf.getByRole("button", { name: "Show more titles" });
    await shelf.getByRole("button", { name: "All titles" }).press("Enter");
    const count = await books.count();
    await more.press("Enter");
    for (let i = 0; i < count + 2; i++) await books.nth(i).press("Space");
    const saved = shelf.getByRole("button", { name: /^Saved/ });
    await saved.press("Enter");
    await more.focus();

    const other = await context.newPage();
    await other.goto("/", { waitUntil: "domcontentloaded" });
    const remote = other.locator("#reading-shelf");
    await remote.getByRole("button", { name: `Saved (${count + 2})` }).press("Enter");
    const remove = remote.locator("li button").first();
    await remove.press("Space");
    await expect(saved).toHaveText(`Saved (${count + 1})`);
    await expect(more).toBeFocused();

    await remove.press("Space");
    await expect(more).toHaveCount(0);
    await expect(books.last()).toBeFocused();
  });

  test("another tab removing a saved title restores only displaced focus", async ({
    page,
    context,
  }) => {
    const shelf = page.locator("#reading-shelf");
    const books = shelf.locator("li button");
    for (let i = 0; i < 3; i++) await books.nth(i).press("Enter");
    await shelf.getByRole("button", { name: /^Saved/ }).press("Enter");
    await expect(books).toHaveCount(3);

    const other = await context.newPage();
    await other.goto("/", { waitUntil: "domcontentloaded" });
    const remote = other.locator("#reading-shelf");
    await remote.getByRole("button", { name: "Saved (3)" }).press("Enter");
    const remove = remote.locator("li button");
    await expect(remove).toHaveCount(3);

    const links = shelf.locator("li a");
    await links.last().focus();
    await remove.first().press("Space");
    await expect(books).toHaveCount(2);
    await expect(links.last()).toBeFocused();
    await remove.last().press("Space");
    await expect(books).toHaveCount(1);
    await expect(links.first()).toBeFocused();

    const search = shelf.getByRole("textbox");
    await search.focus();
    await remove.first().press("Space");
    await expect(books).toHaveCount(0);
    await expect(search).toBeFocused();
  });

  test("removing a saved title keeps keyboard users on the shelf", async ({ page }) => {
    const shelf = page.locator("#reading-shelf");
    const books = shelf.locator("li button");
    await books.nth(0).press("Enter");
    await books.nth(1).press("Enter");
    const saved = shelf.getByRole("button", { name: /^Saved/ });
    await saved.press("Enter");
    await expect(books).toHaveCount(2);
    await books.first().press("Space");
    await expect(books).toHaveCount(1);
    await expect(books.first()).toBeFocused();
    await page.keyboard.press("Space");
    await expect(books).toHaveCount(0);
    await expect(saved).toBeFocused();
  });
});

test("saving from a stale tab preserves earlier choices and respects the displayed action", async ({
  context,
  page,
}) => {
  await page.addInitScript(() => {
    // Simulate a tab that has not processed the other tab's storage notification yet.
    window.addEventListener("storage", (event) => event.stopImmediatePropagation(), true);
  });
  const other = await context.newPage();
  await Promise.all([page.goto("/"), other.goto("/")]);
  const local = page.locator("#reading-shelf li button");
  const remote = other.locator("#reading-shelf li button");
  await expect(local.first()).toBeEnabled();
  await expect(remote.first()).toBeEnabled();

  await remote.first().press("Enter");
  await expect(local.first()).toHaveAttribute("aria-pressed", "false");
  await local.nth(1).press("Enter");
  await expect(remote.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(remote.first()).toHaveAttribute("aria-pressed", "true");

  await remote.first().press("Enter");
  await expect(local.first()).toHaveAttribute("aria-pressed", "true");
  await local.first().press("Enter");
  await page.reload();
  await expect(local.first()).toHaveAttribute("aria-pressed", "false");
  await expect(local.nth(1)).toHaveAttribute("aria-pressed", "true");
});

test("temporary shelf choices survive another tab's save and a later successful write", async ({
  context,
  page,
}) => {
  const other = await context.newPage();
  await Promise.all([page.goto("/"), other.goto("/")]);
  const local = page.locator("#reading-shelf li button");
  const remote = other.locator("#reading-shelf li button");
  await expect(local.first()).toBeEnabled();
  await expect(remote.first()).toBeEnabled();
  await page.evaluate(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === "hind-ai-reading-shelf-v1") {
        Storage.prototype.setItem = write;
        throw new DOMException("Test quota", "QuotaExceededError");
      }
      return write.call(this, key, value);
    };
  });
  await local.first().press("Enter");
  await expect(page.getByText(/Browser storage is unavailable/)).toBeVisible();
  await remote.nth(1).press("Enter");
  await expect(local.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(local.first()).toHaveAttribute("aria-pressed", "true");
  await local.nth(2).press("Enter");
  await page.reload();
  await expect(page.locator("#reading-shelf li button[aria-pressed=true]")).toHaveCount(3);
});

test("removing a bookmark after an unseen change focuses the next title", async ({
  context,
  page,
}) => {
  await page.addInitScript(() => {
    window.addEventListener("storage", (event) => event.stopImmediatePropagation(), true);
  });
  await page.goto("/");
  const shelf = page.locator("#reading-shelf");
  const books = shelf.locator("li button");
  await expect(books.first()).toBeEnabled();
  for (let i = 0; i < 4; i++) await books.nth(i).press("Enter");
  await shelf.getByRole("button", { name: "Saved (4)" }).press("Enter");
  const next = await books.nth(2).getAttribute("aria-label");

  const other = await context.newPage();
  await other.goto("/");
  const remote = other.locator("#reading-shelf");
  await remote.getByRole("button", { name: "Saved (4)" }).press("Enter");
  await remote.locator("li button").first().press("Enter");
  await expect(books).toHaveCount(4);
  await books.nth(1).press("Enter");
  await expect(books).toHaveCount(2);
  await expect(books.first()).toHaveAttribute("aria-label", next!);
  await expect(books.first()).toBeFocused();
});

for (const failure of ["blocked", "quota"] as const) {
  test(`homepage stays usable when welcome animation storage fails (${failure})`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.addInitScript((failure) => {
      const fail = () => {
        Reflect.set(window, "splashStorageFailure", failure);
        throw new DOMException(
          "Session storage unavailable",
          failure === "blocked" ? "SecurityError" : "QuotaExceededError"
        );
      };
      if (failure === "blocked") {
        Object.defineProperty(window, "sessionStorage", { get: fail });
      } else {
        const write = Storage.prototype.setItem;
        Storage.prototype.setItem = function (key, value) {
          if (this === window.sessionStorage && key === "hindai.bootSplash.seen") fail();
          write.call(this, key, value);
        };
      }
    }, failure);
    await page.goto("/");
    await expect
      .poll(() => page.evaluate(() => Reflect.get(window, "splashStorageFailure")))
      .toBe(failure);
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.locator(".boot-splash-backdrop")).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
}
