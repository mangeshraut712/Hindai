import { test, expect } from "@playwright/test";
import { isHydrationMessage } from "./hydration-message";

test("only the current Listen request can start browser recitation", async ({ page }) => {
  await page.addInitScript(() => {
    const pending: (() => void)[] = [];
    const original = window.fetch;
    window.fetch = (input, init) => {
      if (!String(input).includes("/api/pothi/speak")) return original(input, init);
      return new Promise((resolve) => {
        pending.push(() => resolve(Response.json({})));
        document.body.dataset.requests = String(pending.length);
      });
    };
    window.addEventListener("finish-voice", (event) =>
      pending[(event as CustomEvent<number>).detail]()
    );
    let count = 0;
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        getVoices: () => [{ lang: "mr-IN", name: "fixture" }],
        cancel: () => {},
        speak: () => {
          document.body.dataset.readings = String(++count);
        },
      },
    });
    Object.defineProperty(window, "SpeechSynthesisUtterance", { value: class {} });
  });
  await page.goto("/shivlilamrit/book?p=1");
  const listen = page.getByTestId("pothi-listen");
  await listen.click();
  await expect(page.locator("body")).toHaveAttribute("data-requests", "1");
  await listen.click();
  await listen.click();
  await expect(page.locator("body")).toHaveAttribute("data-requests", "2");
  await page.evaluate(() => window.dispatchEvent(new CustomEvent("finish-voice", { detail: 1 })));
  await expect(page.locator("body")).toHaveAttribute("data-readings", "1");
  const count = await page.evaluate(async () => {
    window.dispatchEvent(new CustomEvent("finish-voice", { detail: 0 }));
    await new Promise(requestAnimationFrame);
    return document.body.dataset.readings;
  });
  expect(count).toBe("1");
});

test("a failed browser voice stops at the first line and allows retry", async ({ page }) => {
  await page.addInitScript(() => {
    const original = window.fetch;
    window.fetch = (input, init) =>
      String(input).includes("/api/pothi/speak")
        ? Promise.resolve(Response.json({}))
        : original(input, init);
    let count = 0;
    Object.defineProperty(window, "SpeechSynthesisUtterance", { value: class {} });
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        getVoices: () => [{ lang: "mr-IN", name: "fixture" }],
        cancel: () => {},
        speak: (line: SpeechSynthesisUtterance) => {
          document.body.dataset.readings = String(++count);
          if (count === 1) {
            queueMicrotask(() => line.onerror?.(new Event("error") as SpeechSynthesisErrorEvent));
          } else {
            line.onstart?.(new Event("start") as SpeechSynthesisEvent);
          }
        },
      },
    });
  });
  await page.goto("/shivlilamrit/book?p=1");
  const listen = page.getByTestId("pothi-listen");
  await listen.click();
  await expect(page.getByText("Playback stopped. Choose Listen to retry.")).toBeVisible();
  await expect(listen).toHaveText("Listen");
  await expect(page.locator("body")).toHaveAttribute("data-readings", "1");
  await listen.click();
  await expect(page.getByText(/Listening 1\/.+fixture/)).toBeVisible();
  await expect(page.locator("body")).toHaveAttribute("data-readings", "2");
});

test("a playback error after startup releases the recording and allows a retry", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = window.fetch;
    window.fetch = (input, init) =>
      String(input).includes("/api/pothi/speak")
        ? Promise.resolve(Response.json({ base64: "AAAA", mime: "audio/wav" }))
        : original(input, init);
    const revoke = URL.revokeObjectURL.bind(URL);
    URL.revokeObjectURL = (url) => {
      revoke(url);
      if (url === document.body.dataset.recording) document.body.dataset.released = "yes";
    };
    window.Audio = function (src?: string) {
      const audio = document.createElement("audio");
      audio.play = async () => {
        document.body.dataset.recording = src;
        window.addEventListener("decode-failed", () => audio.dispatchEvent(new Event("error")), {
          once: true,
        });
      };
      return audio;
    } as unknown as typeof Audio;
  });
  await page.goto("/shivlilamrit/book?p=1");
  const listen = page.getByTestId("pothi-listen");
  await listen.click();
  const status = page.getByText(/Listening · Sarvam/);
  await expect(status).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event("decode-failed")));
  await expect(listen).toHaveText("Listen");
  await expect(page.locator("body")).toHaveAttribute("data-released", "yes");
  await expect(page.getByText(/Choose Listen to retry/)).toBeVisible();
  await listen.click();
  await expect(status).toBeVisible();
});

for (const outcome of ["rejected audio", "early audio error"]) {
  test(`${outcome} releases the recording exactly once before a retry`, async ({ page }) => {
    await page.addInitScript((failure) => {
      const original = window.fetch;
      window.fetch = (input, init) =>
        String(input).includes("/api/pothi/speak")
          ? Promise.resolve(Response.json({ base64: "AAAA", mime: "audio/wav" }))
          : original(input, init);
      Reflect.deleteProperty(window, "speechSynthesis");
      const revoke = URL.revokeObjectURL.bind(URL);
      let attempts = 0;
      let releases = 0;
      URL.revokeObjectURL = (url) => {
        revoke(url);
        if (url === document.body.dataset.recording)
          document.body.dataset.releases = String(++releases);
      };
      window.Audio = function (src?: string) {
        const audio = document.createElement("audio");
        audio.play = async () => {
          if (++attempts > 1) return;
          document.body.dataset.recording = src;
          if (failure === "rejected audio") throw new Error("Playback refused");
          audio.dispatchEvent(new Event("error"));
        };
        return audio;
      } as unknown as typeof Audio;
    }, outcome);
    await page.goto("/shivlilamrit/book?p=1");
    const listen = page.getByTestId("pothi-listen");
    await listen.click();
    await expect(page.locator("body")).toHaveAttribute("data-releases", "1");
    await expect(listen).toHaveText("Listen");
    await listen.click();
    await expect(page.getByText(/Listening · Sarvam/)).toBeVisible();
    await expect(page.locator("body")).toHaveAttribute("data-releases", "1");
  });
}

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
