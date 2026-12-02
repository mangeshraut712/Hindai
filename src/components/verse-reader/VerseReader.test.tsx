import "@/test/dom";

import assert from "node:assert/strict";
import { after, test } from "node:test";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { VerseWithLayers } from "@/lib/database/schema";
import VerseReader from "./VerseReader";

after(() => {
  cleanup();
});

function verse(verseNum: number, url: string): VerseWithLayers {
  const created = new Date("2020-01-01T00:00:00.000Z");
  return {
    id: `verse-${verseNum}`,
    scripture_id: "bhagavad-gita",
    book: 1,
    chapter: 2,
    verse_num: verseNum,
    text_devanagari: "ॐ",
    text_iast: "om",
    verified: true,
    created_at: created,
    updated_at: created,
    audio: [
      {
        id: `audio-${verseNum}`,
        verse_id: `verse-${verseNum}`,
        type: "pre-recorded",
        url,
        source: "test",
        quality: "high",
        created_at: created,
      },
    ],
  };
}

function bodyText() {
  return document.body.textContent ?? "";
}

test("play state follows the verse that is on screen", async () => {
  window.HTMLMediaElement.prototype.play = () => Promise.resolve();
  window.HTMLMediaElement.prototype.pause = () => {};

  const view = render(<VerseReader verse={verse(1, "/audio/one.mp3")} />);
  const playButton = screen.getByRole("button", { name: "▶ Play" });
  await act(async () => {
    fireEvent.click(playButton);
    await Promise.resolve();
  });
  assert.equal(bodyText().includes("⏸ Pause"), true);

  view.rerender(<VerseReader verse={verse(2, "/audio/two.mp3")} />);
  assert.equal(bodyText().includes("⏸ Pause"), false);
  assert.equal(bodyText().includes("▶ Play"), true);
});
