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
