import { expect, test } from "@playwright/test";

test("library search exposes a named field and a named clear control", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open search dialog" }).click();
  const search = page.getByRole("textbox", { name: "Search the library" });
  await expect(search).toBeVisible();
  await search.fill("gita");
  await expect(page.getByRole("button", { name: "Clear search" })).toBeVisible();
});

test("clearing the search cancels pending results", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open search dialog" }).click();
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 100));
  const search = page.getByRole("textbox", { name: "Search the library" });

  await search.fill("Bhagavad Gita");
  await page.getByRole("button", { name: "Clear search" }).click();
  await page.clock.runFor(250);

  await expect(search).toHaveValue("");
  await expect(page.getByRole("option")).toHaveCount(0);
  await expect(page.getByText("Start typing to search across all scriptures")).toBeVisible();

  await search.fill("Bhagavad Gita");
  await page.clock.runFor(250);
  await expect(page.getByRole("option").first()).toBeVisible();
});

test("scripture search clears matches and empty results without losing keyboard focus", async ({
  page,
}) => {
  await page.goto("/contents");
  const field = page.getByRole("textbox", { name: "Search scriptures", exact: true });
  const clear = page.getByRole("button", { name: "Clear search", exact: true });
  await field.fill("ऋग्वेद");
  const result = page.locator("a.group").filter({ hasText: "Rigveda" }).first();
  await expect(result).toBeVisible();
  await field.press("Tab");
  await expect(clear).toBeFocused();
  await clear.press("Enter");
  await expect(field).toBeFocused();
  await expect(field).toHaveValue("");
  await expect(result).toBeHidden();

  await field.fill("no-such-scripture");
  await expect(page.getByText("No scriptures found")).toBeVisible();
  await clear.click();
  await expect(field).toBeFocused();
  await expect(field).toHaveValue("");
  await expect(page.getByText("No scriptures found")).toBeHidden();
});

test("library shortcuts leave composition to the input method", async ({ page }) => {
  await page.goto("/");
  const search = page.getByRole("textbox", { name: "Search the library" });
  await page.getByRole("button", { name: "Open search dialog" }).click();
  await search.press("Escape");
  await expect(search).toBeHidden();
  await page.evaluate(() => {
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "k", ctrlKey: true, isComposing: true })
    );
  });
  await expect(search).toBeHidden();
  await page.keyboard.press("Control+k");
  await search.fill("shivpuran");
  await search.dispatchEvent("keydown", { key: "Enter", isComposing: true });
  await expect(search).toHaveValue("shivpuran");
  await search.press("Enter");
  await expect(page).toHaveURL(/\/shiva-purana\/?$/);
});

test.describe("voice search", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1680, height: 900 });
    await page.addInitScript(() => {
      class Recognition {
        onstart?: () => void;
        onend?: () => void;
        onerror?: (event: { error: string }) => void;
        onresult?: (event: unknown) => void;

        start() {
          const root = document.documentElement;
          root.dataset.starts = String(Number(root.dataset.starts ?? 0) + 1);
          if (root.dataset.delayStart) return;
          this.onstart?.();
          if (root.dataset.voiceError) {
            this.onerror?.({ error: root.dataset.voiceError });
            this.onend?.();
            return;
          }
          window.addEventListener("mock-speech", (event) => {
            const { transcript, isFinal } = (event as CustomEvent).detail;
            this.onresult?.({ resultIndex: 0, results: [{ isFinal, 0: { transcript } }] });
            if (isFinal) this.onend?.();
          });
        }

        stop() {
          this.onend?.();
        }

        abort() {
          this.onend?.();
        }
      }
      Object.assign(window, {
        SpeechRecognition: Recognition,
        webkitSpeechRecognition: Recognition,
      });
    });
    await page.goto("/");
  });

  test("repeated activation waits for recognition to start", async ({ page }) => {
    await page.evaluate(() => {
      document.documentElement.dataset.delayStart = "yes";
    });
    await page.getByRole("button", { name: "Start voice search" }).dblclick();
    await expect(page.locator("html")).toHaveAttribute("data-starts", "1");
  });

  test("silence allows retry without reporting an unavailable microphone", async ({ page }) => {
    const start = page.getByRole("button", { name: "Start voice search" });
    await page.evaluate(() => {
      document.documentElement.dataset.voiceError = "no-speech";
    });
    await start.click();
    await expect(page.getByText("No speech detected. Try again.")).toBeVisible();
    await page.evaluate(() => {
      document.documentElement.dataset.voiceError = "not-allowed";
    });
    await start.click();
    await expect(page.getByText("Voice unavailable. Try text search.")).toBeVisible();
    await page.evaluate(() => {
      delete document.documentElement.dataset.voiceError;
    });
    await start.click();
    await expect(page.getByText("Voice unavailable. Try text search.")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Stop voice search" })).toBeVisible();
  });

  test("only final speech populates editable library results", async ({ page }) => {
    await page.getByRole("button", { name: "Start voice search" }).click();
    await page.evaluate(() =>
      window.dispatchEvent(
        new CustomEvent("mock-speech", {
          detail: { transcript: "Bhagavad", isFinal: false },
        })
      )
    );
    const search = page.getByRole("textbox", { name: "Search the library" });
    await expect(search).toHaveCount(0);
    await page.evaluate(() =>
      window.dispatchEvent(
        new CustomEvent("mock-speech", {
          detail: { transcript: "  Bhagavad Gita  ", isFinal: true },
        })
      )
    );
    await expect(search).toHaveValue("Bhagavad Gita");
    await expect(page.getByRole("option").first()).toBeVisible();
    await search.fill("Ramayana");
    await expect(search).toHaveValue("Ramayana");
    await page.getByRole("button", { name: "Clear search" }).press("Enter");
    await expect(search).toHaveValue("");
    await expect(search).toBeFocused();
    await page.keyboard.type("Ramayana");
    await expect(search).toHaveValue("Ramayana");
  });

  test("a late voice result cannot reopen a dismissed manual search", async ({ page }) => {
    await page.getByRole("button", { name: "Start voice search" }).click();
    await page.getByRole("button", { name: "Open search dialog" }).click();
    const search = page.getByRole("textbox", { name: "Search the library" });
    await search.fill("Ramayana");
    await search.press("Escape");
    await expect(search).toHaveCount(0);
    await page.evaluate(() =>
      window.dispatchEvent(
        new CustomEvent("mock-speech", {
          detail: { transcript: "Bhagavad Gita", isFinal: true },
        })
      )
    );
    await expect(page.getByRole("button", { name: "Open search dialog" })).toBeVisible();
    await expect(search).toHaveCount(0);
  });
});
