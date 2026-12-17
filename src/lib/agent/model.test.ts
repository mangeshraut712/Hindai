import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { OPENROUTER_MODEL, OPENROUTER_URL } from "@/lib/ai/openrouter";
import { createConfiguredAgentModel, resolveAgentBackend } from "./model";

const ENV_KEYS = [
  "HINDAI_AGENT_BACKEND",
  "OPENROUTER_API_KEY",
  "OLLAMA_URL",
  "OLLAMA_MODEL",
] as const;
const saved: Partial<Record<(typeof ENV_KEYS)[number], string | undefined>> = {};
const realFetch = globalThis.fetch;

beforeEach(() => {
  for (const key of ENV_KEYS) {
    saved[key] = process.env[key];
    delete process.env[key];
  }
});

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (saved[key] === undefined) delete process.env[key];
    else process.env[key] = saved[key];
  }
  globalThis.fetch = realFetch;
});

function stubFetch(response: Response) {
  const calls: { url: string; init: RequestInit | undefined }[] = [];
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(input), init });
    return response;
  }) as typeof fetch;
  return calls;
}

test("backend resolution: explicit setting, then OpenRouter key, then Ollama URL, else mock", () => {
  assert.equal(resolveAgentBackend(), "mock");

  process.env.OLLAMA_URL = "http://gpu:11434";
  assert.equal(resolveAgentBackend(), "ollama");

  process.env.OPENROUTER_API_KEY = "sk-or-test";
  assert.equal(resolveAgentBackend(), "openrouter");

  process.env.HINDAI_AGENT_BACKEND = "  MOCK ";
  assert.equal(resolveAgentBackend(), "mock");

  process.env.HINDAI_AGENT_BACKEND = "vertex";
  assert.equal(resolveAgentBackend(), "openrouter", "unknown values are ignored");
});

test("a whitespace-only key or Ollama URL does not count as configured", () => {
  process.env.OPENROUTER_API_KEY = "   ";
  process.env.OLLAMA_URL = "  ";
  assert.equal(resolveAgentBackend(), "mock");
});

test("forcing OpenRouter without a key falls back to the mock model instead of sending an empty key", async () => {
  process.env.HINDAI_AGENT_BACKEND = "openrouter";
  const calls = stubFetch(new Response("{}"));
  const model = createConfiguredAgentModel();
  assert.equal(model.backend, "mock");
  assert.equal(await model.complete("hi"), "");
  assert.equal(calls.length, 0);
});

test("Ollama posts to the OpenAI-compatible endpoint without a trailing-slash double and trims the reply", async () => {
  process.env.HINDAI_AGENT_BACKEND = "ollama";
  process.env.OLLAMA_URL = "http://gpu:11434///";
  process.env.OLLAMA_MODEL = "gemma4:27b";
  const calls = stubFetch(
    Response.json({ choices: [{ message: { content: "  <tool_call>{}</tool_call>\n" } }] })
  );

  const model = createConfiguredAgentModel();
  assert.equal(model.backend, "ollama");
  assert.equal(model.model, "gemma4:27b");
  assert.equal(await model.complete("fix the bug"), "<tool_call>{}</tool_call>");

  assert.equal(calls[0]?.url, "http://gpu:11434/v1/chat/completions");
  assert.deepEqual(calls[0]?.init?.headers, { "Content-Type": "application/json" });
  const body = JSON.parse(String(calls[0]?.init?.body)) as {
    model: string;
    temperature: number;
    messages: { role: string; content: string }[];
  };
  assert.equal(body.model, "gemma4:27b");
  assert.equal(body.temperature, 0.2);
  assert.deepEqual(
    body.messages.map((m) => m.role),
    ["system", "user"]
  );
  assert.equal(body.messages[1]?.content, "fix the bug");
});

test("Ollama defaults to the local server and gemma4:latest when forced without a URL", async () => {
  process.env.HINDAI_AGENT_BACKEND = "ollama";
  const calls = stubFetch(Response.json({ choices: [] }));
  const model = createConfiguredAgentModel();
  assert.equal(model.model, "gemma4:latest");
  assert.equal(await model.complete("x"), "");
  assert.equal(calls[0]?.url, "http://127.0.0.1:11434/v1/chat/completions");
});

test("OpenRouter sends the bearer key and Gemma model, and surfaces HTTP failures", async () => {
  process.env.OPENROUTER_API_KEY = "Bearer sk-or-test";
  const calls = stubFetch(Response.json({ choices: [{ message: { content: "ok" } }] }));
  const model = createConfiguredAgentModel();
  assert.equal(model.backend, "openrouter");
  assert.equal(model.model, OPENROUTER_MODEL);
  assert.equal(await model.complete("plan"), "ok");

  assert.equal(calls[0]?.url, OPENROUTER_URL);
  const headers = calls[0]?.init?.headers as Record<string, string>;
  assert.equal(headers.Authorization, "Bearer sk-or-test");
  assert.equal(headers["X-Title"], "Hind AI Developer Agent");
  const body = JSON.parse(String(calls[0]?.init?.body)) as { model: string; max_tokens: number };
  assert.equal(body.model, OPENROUTER_MODEL);
  assert.equal(body.max_tokens, 1200);

  stubFetch(new Response("rate limited", { status: 429 }));
  await assert.rejects(model.complete("plan"), /^Error: Model HTTP 429$/);
});
