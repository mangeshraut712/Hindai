import { test, expect } from "@playwright/test";
import { isHydrationMessage } from "./hydration-message";

test.describe("Shivlilamrit ebook", () => {
  test("reads cover, contents, and adhyay stories as a simple document", async ({ page }) => {
    await page.goto("/shivlilamrit");
    await expect(page).toHaveTitle(/Shivlilamrit/);
    await expect(page.getByRole("heading", { name: /श्रीशिवलीलामृत/ })).toBeVisible();
    await expect(page.getByRole("heading", { name: /अनुक्रमणिका/ })).toBeVisible();
    await expect(page.getByRole("heading", { name: /Download the free PDF/i })).toBeVisible();
    await expect(page.getByTestId("ebook-pdf-en")).toHaveAttribute(
      "href",
      "/ebook/Shivlilamrut_Kathasar_Adhyay_1_to_15.pdf"
    );
    await expect(page.getByRole("heading", { name: /Buy the print Kathasar/i })).toBeVisible();
    await expect(page.getByTestId("print-shop-amazon-in")).toHaveAttribute("href", /amazon\.in/);
    const pothiHref = await page
      .getByRole("link", { name: /Open the pothi/i })
      .getAttribute("href");
    expect(pothiHref).toBeTruthy();
    await page.goto(pothiHref ?? "/shivlilamrit/book?p=1");
    await expect(page.getByRole("heading", { name: /सचित्र श्रीशिवलीलामृत/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /Start adhyay 1/i })).toBeVisible();
    await page.getByTestId("pothi-listen").click();
    await expect(page.getByRole("button", { name: /Pause/i })).toBeVisible();
    await page.getByTestId("pothi-listen").click();
    await page.getByRole("button", { name: /Contents/i }).click();
    await expect(page.getByText("* अनुक्रमणिका *")).toBeVisible();
    await expect(page.getByRole("button", { name: /अध्याय १ ·/ })).toBeVisible();
    await expect(page.getByText(/पृष्ठ/)).toBeVisible();
    await page.getByTestId("pothi-jump").fill("4");
    await page.getByRole("button", { name: /Jump to page/i }).click();
    await expect(page.getByText("॥ अध्याय ४ ॥")).toBeVisible();
    await page.getByRole("button", { name: /Contents/i }).click();
    await page.goto("/shivlilamrit/book?p=10");
    await expect(page.getByText(/ॐ नमोजी शिवा/)).toBeVisible();
    await expect(page.getByText(/No ovis on this leaf/)).toHaveCount(0);
    await page.goto("/shivlilamrit");
    await page
      .getByRole("link", { name: /अध्याय ११/ })
      .first()
      .click();
    await expect(page).toHaveURL(/\/shivlilamrit\/book\?p=/);
    await expect(page.getByRole("heading", { name: /रुद्राक्ष/ })).toBeVisible();
    await page.getByTestId("pothi-next").click();
    await expect(page.getByText(/धन्य धन्य तेचि जन/)).toBeVisible();
  });

  test("Mahadeva section names disputes instead of fake temples", async ({ page }) => {
    await page.goto("/mahadev");
    await expect(page.getByRole("heading", { name: /Shiva as the tradition/i })).toBeVisible();
    await page
      .getByRole("link", { name: /Somnath/i })
      .first()
      .click();
    await expect(page.getByText(/Artist impression/i)).toBeVisible();
    await page.goto("/mahadev/vaidyanath");
    await expect(page.getByText("Vaijnath · Parli, Maharashtra")).toBeVisible();
    await page.goto("/mahadev/nageshwar");
    await expect(page.getByText("Aundha Nagnath · Hingoli district, Maharashtra")).toBeVisible();
  });
});

test("changing page layout preserves newer reading preferences from another tab", async ({
  page,
}) => {
  await page.goto("/shivlilamrit/book?p=4");
  const layout = page.getByTestId("pothi-view-mode");
  await expect(layout).toHaveText("Two pages");
  const newer = { theme: "sepia", locale: "hi", font: 28, viewMode: "one" };
  await page.evaluate(
    (prefs) => localStorage.setItem("hindai:shivlilamrit-folio", JSON.stringify(prefs)),
    newer
  );
  await layout.click();
  await expect(layout).toHaveText("One page");
  await expect
    .poll(() =>
      page.evaluate(() => JSON.parse(localStorage.getItem("hindai:shivlilamrit-folio") || "{}"))
    )
    .toEqual({ ...newer, viewMode: "two" });
  const paper = page.locator(".pothi-reader-paper");
  await expect(paper).toHaveAttribute("data-theme", "sepia");
  await expect(paper.locator(":scope > div")).toHaveCSS("font-size", "28px");
});

for (const method of ["getItem", "setItem"]) {
  test(`the reader still switches pages when preference ${method} fails`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.addInitScript((method) => {
      const original = Reflect.get(Storage.prototype, method);
      Reflect.set(
        Storage.prototype,
        method,
        new Proxy(original, {
          apply(target, storage, args) {
            if (args[0] === "hindai:shivlilamrit-folio")
              throw new DOMException("Reader storage unavailable", "SecurityError");
            return Reflect.apply(target, storage, args);
          },
        })
      );
    }, method);
    await page.goto("/shivlilamrit/book?p=4");
    const layout = page.getByTestId("pothi-view-mode");
    await layout.click({ timeout: 6000 });
    await expect(layout).toHaveText("One page");
    await page.getByTestId("pothi-next").click();
    await expect(page).not.toHaveURL(/p=4$/);
    expect(errors.filter((message) => message.includes("Reader storage unavailable"))).toEqual([]);
  });
}

test("opens a linked leaf without a hydration mismatch", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (["error", "warning"].includes(message.type()) && isHydrationMessage(message.text()))
      errors.push(message.text());
  });
  await page.goto("/shivlilamrit/book?p=4");
  await expect(page.getByRole("heading", { name: "फलश्रुती", exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("arrow keys edit the jump query without turning the page", async ({ page }) => {
  await page.goto("/shivlilamrit/book?p=4");
  await expect(page.getByRole("heading", { name: "फलश्रुती", exact: true })).toBeVisible();
  const jump = page.getByTestId("pothi-jump");
  await jump.fill("123");
  await jump.press("ArrowLeft");
  await expect(jump).toHaveJSProperty("selectionStart", 2);
  await expect(page).toHaveURL(/[?&]p=4$/);
  await jump.press("ArrowRight");
  await expect(jump).toHaveJSProperty("selectionStart", 3);
  await expect(page).toHaveURL(/[?&]p=4$/);
  await jump.blur();
  await page.keyboard.press("ArrowRight");
  await expect(page).toHaveURL(/[?&]p=5$/);
});

for (const method of ["getItem", "setItem"] as const) {
  test(
    "keeps unsaved reader edits after a temporary failure in " + method,
    async ({ page, context }) => {
      const key = "hindai:shivlilamrit-folio";
      await page.goto("/shivlilamrit/book?p=4");
      const other = await context.newPage();
      await other.goto("/shivlilamrit/book?p=4");
      await page.getByRole("button", { name: "Type", exact: true }).click();
      await page.evaluate(
        ({ method, key }) => {
          const original = Reflect.get(Storage.prototype, method);
          Reflect.set(
            Storage.prototype,
            method,
            new Proxy(original, {
              apply(target, storage, args) {
                if (args[0] === key) {
                  Reflect.set(Storage.prototype, method, original);
                  throw new Error("Temporary failure");
                }
                return Reflect.apply(target, storage, args);
              },
            })
          );
        },
        { method, key }
      );
      await page.getByRole("button", { name: "Sepia", exact: true }).click();
      const paper = page.locator(".pothi-reader-paper").first();
      await expect(paper).toHaveAttribute("data-theme", "sepia");
      await other.evaluate(
        (key) =>
          localStorage.setItem(
            key,
            JSON.stringify({ font: 28, theme: "night", locale: "hi", viewMode: "one" })
          ),
        key
      );
      await page.getByTestId("pothi-view-mode").click();
      await expect(page.getByTestId("pothi-view-mode")).toHaveText("One page");
      const stored = await other.evaluate((key) => JSON.parse(localStorage.getItem(key)!), key);
      expect(stored).toEqual({ font: 28, theme: "sepia", locale: "hi", viewMode: "two" });
      await expect(paper).toHaveAttribute("data-theme", "sepia");
      await other.evaluate(
        (key) =>
          localStorage.setItem(
            key,
            JSON.stringify({ font: 28, theme: "paper", locale: "hi", viewMode: "two" })
          ),
        key
      );
      await page.getByTestId("pothi-view-mode").click();
      await expect(paper).toHaveAttribute("data-theme", "paper");
    }
  );
}
