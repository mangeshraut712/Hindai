import { expect, test } from "@playwright/test";

for (const path of ["/dharma", "/ai-guide"]) {
  test(`${path} keeps a reply available after clipboard refusal and retries from the keyboard`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.addInitScript(() => {
      const writes: string[] = [];
      Object.defineProperty(navigator, "clipboard", {
        value: {
          async writeText(text: string) {
            writes.push(text);
            document.body.dataset.writes = JSON.stringify(writes);
            if (writes.length === 1) throw new DOMException("Blocked", "NotAllowedError");
          },
        },
      });
    });
    const answer = "Synthetic reply for " + path;
    await page.route("**/api/ai/**", (route) =>
      route.fulfill({
        contentType: "text/event-stream",
        body: "data: " + JSON.stringify({ content: answer }) + "\n\ndata: [DONE]\n\n",
      })
    );
    await page.goto(path);
    const input = page.locator("main textarea").first();
    await input.fill("A synthetic example");
    await input.press("Enter");
    await expect(page.getByText(answer, { exact: true })).toBeVisible();
    const copy = page.getByRole("button", { name: "Copy reply", exact: true });
    await expect(copy).toBeVisible();
    await copy.press("Enter");
    const help = page.getByText(/Could not copy/);
    await expect(help).toBeVisible();
    await expect(copy).toBeFocused();
    await expect(page.getByText(answer, { exact: true })).toBeVisible();
    await copy.press("Space");
    await expect(page.getByText("Reply copied", { exact: true })).toBeVisible();
    await expect(help).toHaveCount(0);
    await expect(page.locator("body")).toHaveAttribute(
      "data-writes",
      JSON.stringify([answer, answer])
    );
    expect(errors).toEqual([]);
  });
}

for (const path of ["/dharma", "/ai-guide"]) {
  test(`${path} clears pending replies before accepting another question`, async ({ page }) => {
    await page.addInitScript(() => {
      const fetch = window.fetch.bind(window);
      let first = true;
      window.fetch = async (url, options) => {
        if (!String(url).includes("/api/ai/")) return fetch(url, options);
        if (first) {
          first = false;
          document.body.dataset.pending = "yes";
          await new Promise<void>((resolve) => {
            options?.signal?.addEventListener("abort", () => {
              document.body.dataset.pending = "aborted";
              resolve();
            });
          });
          // A response can still win the race with cancellation.
          return new Response('data: {"content":"Discarded response"}\n\ndata: [DONE]\n\n');
        }
        return new Response('data: {"content":"New response"}\n\ndata: [DONE]\n\n');
      };
    });
    await page.goto(path);
    const input = page.locator("main textarea").first();
    await input.fill("A synthetic example");
    await input.press("Enter");
    await expect(page.locator("body")).toHaveAttribute("data-pending", "yes");
    await page.getByRole("button", { name: "Clear", exact: true }).click();
    await expect(page.locator("body")).toHaveAttribute("data-pending", "aborted");
    await expect(input).toBeEnabled();
    await input.fill("Another synthetic example");
    await input.press("Enter");
    await expect(page.getByText("New response", { exact: true })).toBeVisible();
    await expect(page.getByText("Discarded response")).toHaveCount(0);
  });
}
