import type { ScriptureVerse } from "@/types/scripture";

// Most stored Rigveda verses (rv-<mandala>-<sukta>-<verse>) carry the mandala only in `chapter`;
// `mandala` is set on a handful of core verses. Treat `chapter` as the mandala when it is missing.
export function verseMandala(verse: ScriptureVerse): number {
  return verse.mandala ?? verse.chapter;
}

export function listMandalas(verses: ScriptureVerse[]): number[] {
  return [...new Set(verses.map(verseMandala))].sort((a, b) => a - b);
}

export function suktasInMandala(verses: ScriptureVerse[], mandala: number): number[] {
  return [
    ...new Set(
      verses
        .filter((verse) => verseMandala(verse) === mandala)
        .map((verse) => verse.sukta)
        .filter((sukta): sukta is number => sukta !== undefined)
    ),
  ].sort((a, b) => a - b);
}

export function versesInSukta(
  verses: ScriptureVerse[],
  mandala: number,
  sukta: number
): ScriptureVerse[] {
  return verses
    .filter((verse) => verseMandala(verse) === mandala && verse.sukta === sukta)
    .sort((a, b) => a.verse - b.verse);
}
