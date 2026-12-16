import { beforeEach, test } from "@e2e-dev/web";
import { expect } from "e2e";

beforeEach(async ({ browser }) => {
  await browser.route("**/*", async (route) => {
    const host = new URL(route.request.url).hostname;
    if (host === "127.0.0.1" || host === "localhost") await route.continue();
    else await route.abort();
  });
});

test("library search opens the requested scripture and recovers from no results", async ({
  app,
  screen,
  browser,
}) => {
  await app.open("/");
  await screen.getByRole("button", "Open search dialog").tap();
  const search = screen.getByPlaceholder("Open Hanuman Chalisa, Shiv Puran, katha...");
  await search.fill("Hanuman Chalisa");
  await expect(screen.getByRole("dialog")).toContainText("Hanuman Chalisa");
  await screen
    .getByRole("dialog")
    .getByRole("option")
    .filter({ hasText: "Hanuman Chalisa" })
    .first()
    .tap();
  await expect(browser).toHaveURL(/\/recite\/hanuman-chalisa/);
  await expect(screen.getByRole("heading", "Hanuman Chalisa", { level: 1 })).toBeVisible();
  await screen.getByRole("button", "Open search dialog").tap();
  await search.fill("zzzznonexistentscripture");
  await expect(screen.getByRole("dialog")).toContainText(/no|not found/i);
  await search.fill("Gita");
  await expect(screen.getByRole("dialog")).toContainText("Bhagavad Gita");
});

test("Gita chapter and verse controls preserve the reading position", async ({
  app,
  screen,
  browser,
}) => {
  await app.open("/bhagavad-gita");
  await screen.getByRole("button", "Chapter 2").tap();
  await expect(screen.getByText("Continue reading from chapter 2, verse 1")).toBeVisible();
  await screen.getByRole("button", "Next verse").tap();
  await expect(screen.getByText("Continue reading from chapter 2, verse 2")).toBeVisible();
  await browser.reload();
  await expect(screen.getByText("Continue reading from chapter 2, verse 2")).toBeVisible();
  await screen.getByRole("button", "Previous verse").tap();
  await expect(screen.getByText("Continue reading from chapter 2, verse 1")).toBeVisible();
});

test("Hanuman Chalisa exposes all verses, English and IAST, and spoken Sanskrit", async ({
  app,
  screen,
  browser,
}) => {
  await app.open("/recite/hanuman-chalisa");
  await expect(browser.locator("main ol > li")).toHaveCount(43);
  await expect(browser.locator("main ol > li").nth(2)).toContainText("जय हनुमान ज्ञान गुन सागर");
  await screen.getByRole("tab", "English").tap();
  await expect(browser.locator("main ol > li:nth-child(3) p:last-child")).toHaveText(/\S/);
  await screen.getByRole("tab", "IAST").tap();
  await expect(browser.locator("main ol > li").nth(2)).toContainText("jaya hanumāna");
  await browser.evaluate(() => {
    Object.defineProperty(window, "speechSynthesis", {
      configurable: true,
      value: {
        cancel() {},
        speak(utterance: SpeechSynthesisUtterance) {
          document.documentElement.dataset.spokenText = utterance.text;
        },
      },
    });
    return true;
  });
  await screen.getByRole("button", "Listen").tap();
  await expect(browser.locator("html")).toHaveAttribute("data-spoken-text", /श्रीगुरु/);
  await screen.getByRole("button", "Stop").tap();
  await expect(screen.getByRole("button", "Listen")).toBeVisible();
});

test("Durga recitation switches to the selected adhyaya", async ({ app, screen, browser }) => {
  await app.open("/recite/durga-saptashati");
  await screen.getByLabel("Section").selectOption({ label: "Adhyaya 1 · Madhu and Kaitabha" });
  await expect(screen.getByRole("heading", "Adhyaya 1 · Madhu and Kaitabha")).toBeVisible();
  await expect(browser.locator("main ol")).toContainText("सावर्णि");
});

test("practice goal, count and saved session survive reload", async ({ app, screen, browser }) => {
  await app.open("/sadhana");
  await expect(browser.locator('[data-hydrated="true"]')).toBeVisible();
  await screen.getByRole("button", "54").tap();
  await screen.getByRole("button", /Add one chant/i).tap();
  await screen.getByRole("button", /Add one chant/i).tap();
  await expect(screen.getByTestId("sadhana-count")).toHaveText("2");
  await screen.getByRole("button", /Save session/i).tap();
  await expect(screen.getByText("2/54 chants")).toBeVisible();
  await browser.reload();
  await expect(screen.getByText("2/54 chants")).toBeVisible();
});

test("study panel sends passage context, displays answers, and recovers after an API error", async ({
  app,
  screen,
  browser,
}) => {
  let prompt = "";
  let fail = false;
  await browser.route("**/api/ai/stream", async (route) => {
    prompt = route.request.postData || "";
    await route.fulfill({
      status: fail ? 503 : 200,
      headers: { "Content-Type": fail ? "application/json" : "text/plain" },
      body: fail
        ? JSON.stringify({ error: "Study temporarily unavailable" })
        : "This passage praises Hanuman's wisdom and strength.",
    });
  });
  await app.open("/recite/hanuman-chalisa");
  const panel = screen.getByTestId("gemma-study-panel");
  await panel
    .getByPlaceholder("Ask about a person, a line, or what happens here")
    .fill("What does this passage praise?");
  await panel.getByRole("button", "Ask").tap();
  await expect(panel).toContainText("This passage praises Hanuman's wisdom and strength.");
  expect(prompt).toContain("Hanuman Chalisa");
  expect(prompt).toContain("What does this passage praise?");
  fail = true;
  await panel.getByRole("button", "Ask").tap();
  await expect(panel).toContainText("Study temporarily unavailable");
  fail = false;
  await panel.getByRole("button", "Ask").tap();
  await expect(panel).toContainText("This passage praises Hanuman's wisdom and strength.");
});

test("Gita navigation respects the first verse boundary", async ({ app, screen }) => {
  await app.open("/bhagavad-gita");
  await expect(screen.getByRole("button", "Previous verse")).toBeDisabled();
  await screen.getByRole("button", "Next verse").tap();
  await expect(screen.getByText("Continue reading from chapter 1, verse 2")).toBeVisible();
  await screen.getByRole("button", "Previous verse").tap();
  await expect(screen.getByRole("button", "Previous verse")).toBeDisabled();
});

test("pilgrimage selection opens the matching place", async ({ app, screen, browser }) => {
  await app.open("/pilgrimage");
  await screen.getByRole("button", "Ashtavinayak order").tap();
  await expect(screen.getByRole("heading", /Mayureshwar/i)).toBeVisible();
  await screen.getByTestId("tirtha-open-place").tap();
  await expect(browser).toHaveURL(/\/ganesha\/morgaon/);
  await expect(screen.getByText(/Ashtavinayak 1 of 8/i)).toBeVisible();
});

test("pothi reader contents and page jumps show the selected chapter", async ({
  app,
  screen,
  browser,
}) => {
  await app.open("/shivlilamrit/book?p=1");
  await screen.getByRole("button", /Contents/i).tap();
  await expect(screen.getByText("* अनुक्रमणिका *")).toBeVisible();
  await screen.getByTestId("pothi-jump").fill("4");
  await screen.getByRole("button", /Jump to page/i).tap();
  await expect(screen.getByText("॥ अध्याय ४ ॥")).toBeVisible();
  await app.open("/shivlilamrit/book?p=10");
  await expect(screen.getByText(/ॐ नमोजी शिवा/)).toBeVisible();
  await browser.reload();
  await expect(screen.getByText(/ॐ नमोजी शिवा/)).toBeVisible();
});

test("calendar can move to tomorrow and back without a remote service", async ({
  app,
  screen,
  browser,
}) => {
  await app.open("/panchanga");
  const date = browser
    .locator("main p")
    .filter({ hasText: /^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),/ });
  const initial = await date.textContent();
  await screen.getByRole("button", "Next Day").tap();
  await expect(date).not.toHaveText(initial || "");
  await screen.getByRole("button", "Previous Day").tap();
  await expect(date).toHaveText(initial || "");
});

test("local quiz answers advance through results and restart", async ({ app, screen, browser }) => {
  await app.open("/quiz");
  await expect(screen.getByRole("button", "Submit Answer")).toBeDisabled();
  for (let i = 0; i < 5; i++) {
    await screen.getByRole("button", /^A /).tap();
    await screen.getByRole("button", "Submit Answer").tap();
    await screen.getByRole("button", i === 4 ? "See Results" : "Next Question").tap();
  }
  await expect(screen.getByRole("heading", "Quiz Completed")).toBeVisible();
  await screen.getByRole("button", "Try Again").tap();
  await expect(screen.getByRole("button", "Submit Answer")).toBeDisabled();
});

test("unsupported spoken playback reports a usable error", async ({ app, screen, browser }) => {
  await app.open("/recite/hanuman-chalisa");
  await browser.evaluate(() => {
    Object.defineProperty(window, "speechSynthesis", { configurable: true, value: undefined });
    return true;
  });
  await screen.getByRole("button", "Listen").tap();
  await expect(browser.locator("main")).toContainText(/not support|unavailable|not available/i);
  await expect(screen.getByRole("button", "Listen")).toBeVisible();
});

test("selected Satyanarayan chapter grounds study in the chosen language", async ({
  app,
  screen,
  browser,
}) => {
  let prompt = "";
  await browser.route("**/api/ai/stream", async (route) => {
    prompt = route.request.postData || "";
    await route.fulfill({ body: "The answer refers only to the selected chapter." });
  });
  await app.open("/satyanarayan-puja");
  const reader = screen.getByRole("region", "Satyanarayan katha reader");
  await reader.getByRole("tab", "English story").tap();
  await reader.getByRole("button", "Next").tap();
  await reader.getByTestId("gemma-study-panel").getByRole("button", "Explain this story").tap();
  await expect(reader.getByTestId("gemma-study-panel")).toContainText(
    "The answer refers only to the selected chapter."
  );
  expect(prompt).toContain("Answer in English.");
  expect(prompt).toContain("Use only this passage.");
  expect(prompt).toContain("OCR-assisted transcription");
  expect(prompt).toContain("अध्याय 2");
});

test("Sanskrit transliteration processes local text and clears output", async ({
  app,
  screen,
  browser,
}) => {
  await app.open("/sanskrit-tools");
  await expect(screen.getByRole("button", "Process")).toBeDisabled();
  await screen.getByLabel("Input").fill("नमस्ते");
  await screen.getByRole("button", "Process").tap();
  await expect(browser.locator("main pre")).toContainText("namaste");
  await screen.getByRole("button", "Clear").tap();
  await expect(screen.getByRole("button", "Process")).toBeDisabled();
  await expect(browser.locator("main pre")).toHaveCount(0);
});

test("Gita last verse and saved favorite retain their boundaries after reload", async ({
  app,
  screen,
  browser,
}) => {
  await app.open("/bhagavad-gita");
  await screen.getByRole("button", "Chapter 18").tap();
  await screen.getByRole("button", "78").tap();
  await expect(screen.getByText("Continue reading from chapter 18, verse 78")).toBeVisible();
  await expect(screen.getByRole("button", "Next verse")).toBeDisabled();
  await screen.getByRole("button", "Save").tap();
  await expect(screen.getByRole("button", "Saved")).toBeVisible();
  await browser.reload();
  await expect(screen.getByRole("button", "Saved")).toBeVisible();
  await expect(screen.getByRole("button", "Next verse")).toBeDisabled();
  await screen.getByRole("button", "Previous verse").tap();
  await expect(screen.getByText("Continue reading from chapter 18, verse 77")).toBeVisible();
});
