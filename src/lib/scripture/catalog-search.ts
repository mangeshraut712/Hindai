export function normalizeSearch(text: string) {
  return (
    text
      .toLowerCase()
      .normalize("NFD")
      // Fold Latin accents and Vedic pitch marks, keeping Devanagari vowels.
      .replace(/(\p{Script=Latin})[\u0300-\u036f]+/gu, "$1")
      .replace(/[\u0951\u0952]/g, "")
      .normalize("NFC")
      .replace(/[-\s]+/g, " ")
      .trim()
  );
}

export function matchesScripture(
  item: {
    name: string;
    sanskrit: string;
    description: string;
    highlight?: string;
    href?: string;
    keyConcepts?: string[];
  },
  query: string
) {
  const term = normalizeSearch(query);
  if (!term) return false;
  return [
    item.name,
    item.sanskrit,
    item.description,
    item.highlight ?? "",
    item.href?.split(/[?#]/)[0]?.split("/").filter(Boolean).pop() ?? "",
    ...(item.keyConcepts ?? []),
  ].some((value) => normalizeSearch(value).includes(term));
}
