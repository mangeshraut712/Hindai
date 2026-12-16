export function normalizeSearch(text: string) {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[-\s]+/g, " ")
    .trim();
}

export function matchesScripture(
  item: { name: string; sanskrit: string; description: string; keyConcepts?: string[] },
  query: string
) {
  const term = normalizeSearch(query);
  if (!term) return false;
  return [item.name, item.sanskrit, item.description, ...(item.keyConcepts ?? [])].some((value) =>
    normalizeSearch(value).includes(term)
  );
}
