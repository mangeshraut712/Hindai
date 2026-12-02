import assert from "node:assert/strict";
import { test } from "node:test";

process.env.OPENROUTER_API_KEY = "test-key";
delete process.env.UPSTASH_REDIS_REST_URL;
delete process.env.UPSTASH_REDIS_REST_TOKEN;

const quiz = {
  question: "Who spoke the Bhagavad Gita?",
  options: ["Krishna", "Arjuna", "Vyasa", "Sanjaya"],
  correctAnswer: 0,
  explanation: "Krishna speaks the Bhagavad Gita to Arjuna.",
  scripture: "Bhagavad Gita",
  difficulty: "easy",
};

function quizRequest(ip: string) {
  return new Request("http://localhost/api/ai/quiz", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify({ topic: "karma" }),
  });
}

test("the quiz route rate limits each client separately", async () => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async () =>
    new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(quiz) } }] }), {
      status: 200,
      headers: { "content-type": "application/json" },
    })) as typeof fetch;

  try {
    const { POST } = await import("../../../app/api/ai/quiz/route");
    const { resetRateLimitForTests } = await import("./model-guard");
    resetRateLimitForTests();

    // Client A uses its whole allowance (10 per minute)
    for (let i = 0; i < 10; i += 1) {
      const res = await POST(quizRequest("203.0.113.1") as never);
      assert.equal(res.status, 200);
    }
    const blocked = await POST(quizRequest("203.0.113.1") as never);
    assert.equal(blocked.status, 503);

    // Client B must still have its own allowance
    const other = await POST(quizRequest("203.0.113.2") as never);
    assert.equal(other.status, 200);
  } finally {
    globalThis.fetch = realFetch;
  }
});
