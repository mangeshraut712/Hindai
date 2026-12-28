import { test, expect } from "@playwright/test";

const SURFACES = [
  "/katha",
  "/recite",
  "/stotras",
  "/ganesh-aarti",
  "/durga-saptashati/book?p=3",
  "/shivlilamrit/book?p=10",
];

test("katha, mantra, and book pages can ask Gemma 4 about the text on the page", async ({
  page,
}) => {
  for (const route of SURFACES) {
    await page.goto(route);
    const panel = page.getByTestId("gemma-study-panel").first();
    await expect(panel).toBeVisible();
    await expect(panel.getByRole("button", { name: "Ask", exact: true })).toBeVisible();
    await expect(
      panel.getByPlaceholder("Ask about a person, a line, or what happens here")
    ).toBeVisible();
  }
});

test.describe("Generated quiz questions", () => {
  const question = {
    question: "Which option is second?",
    options: ["A", "B", "C", "D"],
    correctAnswer: 1,
    scripture: "Test fixture",
    explanation: "B is second.",
    difficulty: "easy",
  };

  test.use({ serviceWorkers: "block" });

  test("failed or unusable questions preserve the selected answer until a successful retry", async ({
    page,
  }) => {
    const responses = [
      { status: 503, json: { question } },
      { status: 200, json: { question: { ...question, options: [] } } },
      { status: 200, json: { question } },
    ];
    await page.route("**/api/ai/quiz*", (route) =>
      route.fulfill({
        ...responses.shift(),
        headers: { "access-control-allow-origin": "*" },
      })
    );
    await page.goto("/quiz");
    const generate = page.getByRole("button", { name: "Generate AI Quiz Question" });
    const submit = page.getByRole("button", { name: "Submit Answer" });
    await page.getByRole("button", { name: /without attachment to results/ }).click();
    for (let attempt = 0; attempt < 2; attempt++) {
      await generate.click();
      await expect(page.getByRole("alert").filter({ hasText: /try again/i })).toBeVisible();
      await expect(submit).toBeEnabled();
    }
    await generate.click();
    await expect(page.getByRole("heading", { name: question.question })).toBeVisible();
    await expect(page.getByText(/try again/i)).toHaveCount(0);
    await expect(submit).toBeDisabled();
  });

  test("continuing the quiz retires a slow generation request", async ({ page }) => {
    let release!: () => void;
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route("**/api/ai/quiz*", async (route) => {
      await held;
      await route.fulfill({ json: { question }, headers: { "access-control-allow-origin": "*" } });
    });
    await page.goto("/quiz");
    const generate = page.getByRole("button", { name: "Generate AI Quiz Question" });
    const request = page.waitForRequest("**/api/ai/quiz*");
    await generate.click();
    await request;
    await page.getByRole("button", { name: /without attachment to results/ }).click();
    await page.getByRole("button", { name: "Submit Answer" }).click();
    release();
    await expect(generate).toBeEnabled();
    await expect(page.getByText("Score: 1 / 1")).toBeVisible();
    await expect(page.getByRole("button", { name: "Next Question" })).toBeVisible();
  });
});
