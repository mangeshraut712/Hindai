import "@/test/dom";

import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { VerseWithLayers } from "@/lib/database/schema";
import { toVerseWithLayers } from "@/lib/scripture/verse-adapter";
import VerseReader from "./VerseReader";

afterEach(() => {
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

test("the chosen playback speed stays on the next verse", async () => {
  const view = render(<VerseReader verse={verse(1, "/audio/one.mp3")} />);
  fireEvent.click(screen.getByRole("button", { name: "1.5×" }));
  assert.equal(document.querySelector("audio")?.playbackRate, 1.5);

  view.rerender(<VerseReader verse={verse(2, "/audio/two.mp3")} />);
  await act(async () => {});
  assert.equal(document.querySelector("audio")?.playbackRate, 1.5);
});

test("a second click cancels a play request that has not started", async () => {
  let resolvePlay = () => {};
  const paused: HTMLMediaElement[] = [];
  window.HTMLMediaElement.prototype.play = () =>
    new Promise<void>((resolve) => {
      resolvePlay = resolve;
    });
  window.HTMLMediaElement.prototype.pause = function pause(this: HTMLMediaElement) {
    paused.push(this);
  };

  render(<VerseReader verse={verse(1, "/audio/one.mp3")} />);
  fireEvent.click(screen.getByRole("button", { name: "▶ Play" }));
  assert.equal(bodyText().includes("⏸ Pause"), true);

  fireEvent.click(screen.getByRole("button", { name: "⏸ Pause" }));
  assert.equal(paused.length, 1);
  assert.equal(bodyText().includes("▶ Play"), true);

  await act(async () => {
    resolvePlay();
  });
  assert.equal(bodyText().includes("⏸ Pause"), false);
});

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

test("a late play resolution does not revive ended audio", async () => {
  let resolvePlay!: () => void;
  window.HTMLMediaElement.prototype.play = () =>
    new Promise<void>((resolve) => {
      resolvePlay = resolve;
    });
  const view = render(<VerseReader verse={verse(1, "/audio/one.mp3")} />);
  fireEvent.click(screen.getByRole("button", { name: "▶ Play" }));
  fireEvent.ended(view.container.querySelector("audio")!);
  await act(async () => {
    resolvePlay();
    await Promise.resolve();
  });
  assert.equal(bodyText().includes("⏸ Pause"), false);
});

test("the word layer shows each supplied meaning once and explains missing entries", () => {
  const sample = {
    id: "example",
    scriptureId: "fixture",
    chapter: 1,
    verse: 1,
    sanskrit: "example",
    transliteration: "example",
    translation: { en: "fixture" },
    keyTerms: [],
  };
  const word = { sanskrit: "sample", iast: "form", meaning: "first definition" };
  const view = render(<VerseReader verse={{ ...sample, wordByWord: [word] }} />);
  fireEvent.click(screen.getByRole("button", { name: "Word-by-word" }));
  assert.equal(screen.getAllByText(word.meaning).length, 1);
  view.rerender(<VerseReader verse={{ ...sample, verse: 2 }} />);
  assert.ok(bodyText().includes("Word meanings are not available for this verse."));
  assert.equal(screen.queryByText(word.meaning), null);
  const entry = { word: "other", iast: "form", meaning: "alternate definition" };
  view.rerender(<VerseReader verse={{ ...sample, wordByWord: [], padaArtha: [entry] }} />);
  assert.equal(screen.getAllByText(entry.meaning).length, 1);
  assert.equal(bodyText().includes("Word meanings are not available"), false);
  view.rerender(<VerseReader verse={toVerseWithLayers({ ...sample, wordByWord: [word] })} />);
  assert.equal(screen.getAllByText(word.meaning).length, 1);
  assert.equal(screen.queryByText(entry.meaning), null);
});
