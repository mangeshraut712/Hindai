import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { synthesizePothiSpeech } from "./sarvam-tts";

const realFetch = globalThis.fetch;
afterEach(() => {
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

const input = {
  text: "नमस्कार",
  language: "mr-IN" as const,
  speaker: "ritu" as const,
  apiKey: "test-key",
};

test("posts a Bulbul v3 MP3 request with the subscription key and returns the first clip", async () => {
  const calls = stubFetch(Response.json({ audios: ["QUJD", "ignored"] }));
  const result = await synthesizePothiSpeech(input);

  assert.deepEqual(result, { mime: "audio/mpeg", base64: "QUJD", engine: "sarvam-bulbul-v3" });
  assert.equal(calls.length, 1);
  assert.equal(calls[0]?.url, "https://api.sarvam.ai/text-to-speech");
  assert.equal(calls[0]?.init?.method, "POST");
  assert.deepEqual(calls[0]?.init?.headers, {
    "Content-Type": "application/json",
    "api-subscription-key": "test-key",
  });
  assert.deepEqual(JSON.parse(String(calls[0]?.init?.body)), {
    text: "नमस्कार",
    language_code: "mr-IN",
    model: "bulbul:v3",
    speaker: "ritu",
    pace: 0.82,
    output_audio_codec: "mp3",
  });
});

test("caps the text sent to Sarvam at 2400 characters", async () => {
  const calls = stubFetch(Response.json({ audios: ["QQ=="] }));
  await synthesizePothiSpeech({ ...input, text: "क".repeat(3000) });
  const body = JSON.parse(String(calls[0]?.init?.body)) as { text: string };
  assert.equal(body.text.length, 2400);
});

test("includes the status and a trimmed error body when Sarvam rejects the request", async () => {
  stubFetch(new Response("x".repeat(500), { status: 429 }));
  await assert.rejects(synthesizePothiSpeech(input), (error: Error) => {
    assert.equal(error.message, "Sarvam TTS 429: " + "x".repeat(240));
    return true;
  });
});

test("fails clearly when the response has no audio", async () => {
  for (const payload of [{}, { audios: [] }, { audios: [""] }]) {
    stubFetch(Response.json(payload));
    await assert.rejects(synthesizePothiSpeech(input), /^Error: Sarvam TTS returned no audio\.$/);
  }
});
