function normalize(text: string) {
  return text
    .normalize("NFC")
    .toLowerCase()
    .trim()
    .replace(/[-\s]+/g, " ");
}

export function matchesScripture(
  item: { name: string; sanskrit: string; description: string; keyConcepts?: string[] },
  query: string
) {
  const term = normalize(query);
  return [item.name, item.sanskrit, item.description, ...(item.keyConcepts ?? [])].some((value) =>
    normalize(value).includes(term)
  );
}
