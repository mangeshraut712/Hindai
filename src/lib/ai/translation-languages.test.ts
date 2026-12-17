import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DEFAULT_TRANSLATION_LANGUAGE,
  TRANSLATION_LANGUAGES,
  getTranslationLanguageLabel,
  resolveTranslationLanguage,
} from "./translation-languages";

test("language ids are unique and English is the default", () => {
  const ids = TRANSLATION_LANGUAGES.map((language) => language.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(DEFAULT_TRANSLATION_LANGUAGE, "en");
  assert.ok(ids.includes(DEFAULT_TRANSLATION_LANGUAGE));
});

test("resolveTranslationLanguage keeps supported ids and falls back to English", () => {
  assert.equal(resolveTranslationLanguage("mr"), "mr");
  assert.equal(resolveTranslationLanguage("ml"), "ml");
  for (const input of [undefined, "", "fr", "MR", " hi"]) {
    assert.equal(resolveTranslationLanguage(input), "en", String(input));
  }
});

test("getTranslationLanguageLabel returns the display name for every language", () => {
  assert.equal(getTranslationLanguageLabel("ta"), "Tamil");
  assert.equal(getTranslationLanguageLabel("pa"), "Punjabi");
  for (const language of TRANSLATION_LANGUAGES) {
    assert.equal(getTranslationLanguageLabel(language.id), language.label);
  }
});
