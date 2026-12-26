"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Bookmark, BookOpen, Search, X } from "lucide-react";
import { matchesScripture, normalizeSearch } from "@/lib/scripture/catalog-search";
import { GRANTHALAY_HALLS } from "@/lib/granthalay";
import { scriptureCatalog } from "@/lib/scripture-catalog";
import { publicUrl } from "@/lib/site";
import styles from "./reading-shelf.module.css";

type Book = {
  name: string;
  sanskrit: string;
  href: string;
  description: string;
  category: string;
  cover?: string;
  keyConcepts?: string[];
  highlight?: string;
};

const featured: Book[] = [
  {
    name: "Harivijay",
    sanskrit: "श्रीहरिविजय",
    href: "/harivijay",
    description: "Digital pothi",
    category: "Pothi",
    cover: "/harivijay/cover.webp",
  },
  {
    name: "Ramvijay",
    sanskrit: "श्रीरामविजय",
    href: "/ramvijay",
    description: "Digital pothi",
    category: "Pothi",
    cover: "/ramvijay/cover.webp",
  },
  {
    name: "Haripaat",
    sanskrit: "हरिपाठ",
    href: "/haripaat",
    description: "Daily reading",
    category: "Reading",
    cover: "/haripaat/cover.webp",
  },
  {
    name: "Durga Saptashati",
    sanskrit: "दुर्गा सप्तशती",
    href: "/durga-saptashati",
    description: "Devi Mahatmya",
    category: "Reading",
    cover: "/durga-saptashati/cover.webp",
  },
];
// The illustrated reading room and catalog can use different titles for one reader.
// Keep the four featured covers first and include every other reading-room title in search.
const room = GRANTHALAY_HALLS.find((hall) => hall.id === "pothi")?.shelves ?? [];
const roomBooks = room.map((shelf): Book => {
  const display = featured.find((book) => book.href === shelf.href || book.name === shelf.title);
  const entry = scriptureCatalog.find((item) => item.href === (display?.href ?? shelf.href));
  return {
    ...entry,
    name: display?.name ?? shelf.title,
    sanskrit: display?.sanskrit ?? shelf.sanskrit,
    href: display?.href ?? shelf.href,
    cover:
      display?.cover ?? (shelf.href === "/shivlilamrit" ? "/shivlilamrit/cover.webp" : undefined),
    description: display?.description ?? shelf.note,
    category: display?.category ?? "Pothi",
    keyConcepts: [
      shelf.title,
      shelf.sanskrit,
      shelf.note,
      ...(entry
        ? [entry.name, entry.sanskrit, entry.description, ...(entry.keyConcepts ?? [])]
        : []),
    ],
  };
});
const byRoute = new Map(
  [...featured, ...scriptureCatalog, ...roomBooks].map((book) => [book.href, book])
);
const library: Book[] = [...byRoute.values()];
const routes = new Set(library.map((book) => book.href));
const key = "hind-ai-reading-shelf-v1";
const pageSize = 8;

function readShelf(changes: Map<string, boolean>) {
  const raw = window.localStorage.getItem(key);
  let stored: unknown;
  try {
    stored = JSON.parse(raw ?? "[]");
  } catch {
    stored = [];
  }
  const titles = new Set<string>(
    Array.isArray(stored) ? stored.filter((href) => routes.has(href)) : []
  );
  for (const [href, save] of changes) {
    if (save) titles.add(href);
    else titles.delete(href);
  }
  return titles;
}

function useShelf(beforeSync: () => void) {
  const [saved, setSaved] = useState(() => new Set<string>());
  const [temporary, setTemporary] = useState(false);
  // Only edits that have not yet reached storage override changes from another tab.
  const pending = useRef(new Map<string, boolean>());
  const [ready, setReady] = useState(false);
  useEffect(() => {
    function load(event?: StorageEvent) {
      if (event && event.key !== null && event.key !== key) return;
      try {
        const next = readShelf(pending.current);
        if (event) beforeSync();
        setSaved(next);
        setTemporary(pending.current.size > 0);
      } catch {
        setTemporary(true);
      }
    }
    load();
    setReady(true);
    window.addEventListener("storage", load);
    return () => window.removeEventListener("storage", load);
  }, [beforeSync]);

  function toggle(href: string) {
    if (!ready) return;
    // Apply the action shown on screen, even if another tab already took it.
    const save = !saved.has(href);
    pending.current.set(href, save);
    let next = new Set(saved);
    if (save) next.add(href);
    else next.delete(href);
    try {
      next = readShelf(pending.current);
      window.localStorage.setItem(key, JSON.stringify([...next]));
      pending.current.clear();
      setTemporary(false);
    } catch {
      setTemporary(true);
    }
    setSaved(next);
    return next;
  }
  return { saved, toggle, temporary, ready };
}

function BookCard({
  book,
  saved,
  ready,
  toggle,
}: {
  book: Book;
  saved: boolean;
  ready: boolean;
  toggle: (href: string) => void;
}) {
  return (
    <li className={styles.book}>
      <Link href={book.href} prefetch={false}>
        {book.cover ? (
          <Image src={publicUrl(book.cover)} alt="" width={118} height={156} />
        ) : (
          <span className={styles.spine}>
            <BookOpen aria-hidden="true" />
            {book.category}
          </span>
        )}
        <span className={styles.bookText}>
          <span className="font-devanagari">{book.sanskrit}</span>
          <strong className="font-serif">{book.name}</strong>
          <span>
            Open <ArrowRight aria-hidden="true" size={15} />
          </span>
        </span>
      </Link>
      <button
        type="button"
        disabled={!ready}
        aria-pressed={saved}
        aria-label={`Save ${book.name}`}
        title={saved ? "Remove from saved" : "Save on this device"}
        onClick={() => toggle(book.href)}
      >
        <Bookmark aria-hidden="true" size={19} fill={saved ? "currentColor" : "none"} />
      </button>
    </li>
  );
}

type ShelfView = "Featured" | "All titles" | "Saved";

function searchBooks(view: ShelfView, term: string, saved: Set<string>) {
  const source =
    view === "Saved"
      ? library.filter((book) => saved.has(book.href))
      : view === "Featured"
        ? featured
        : library;
  return term
    ? source
        .filter((book) => matchesScripture(book, term))
        .sort(
          (a, b) =>
            Number(normalizeSearch(b.name).startsWith(term)) -
            Number(normalizeSearch(a.name).startsWith(term))
        )
    : source;
}

function summary(view: ShelfView, term: string, total: number, temporary: boolean) {
  if (term || view === "All titles") return `${total} ${total === 1 ? "title" : "titles"}`;
  if (view !== "Saved") return "";
  if (!total) return "Choose the bookmark beside any title to save it here.";
  return temporary ? "" : "Saved on this device";
}

export function ReadingShelf() {
  const [view, setView] = useState<ShelfView>("Featured");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(pageSize);
  const search = useRef<HTMLInputElement>(null);
  const collection = useRef<HTMLUListElement>(null);
  const showMore = useRef<HTMLButtonElement>(null);
  const savedFilter = useRef<HTMLButtonElement>(null);
  const pendingFocus = useRef<{ index: number; source?: Element } | null>(null);
  const beforeSync = useCallback(() => {
    const list = collection.current;
    const source = document.activeElement;
    if (!list || !source) return;
    if (source === showMore.current) {
      // If Show more disappears, return to the bookmark immediately before it.
      pendingFocus.current = { index: list.children.length - 1, source };
      return;
    }
    if (!list.contains(source)) return;
    const index = Array.from(list.children).findIndex((item) => item.contains(source));
    if (index >= 0) pendingFocus.current = { index, source };
  }, []);
  const { saved, toggle, temporary, ready } = useShelf(beforeSync);
  const term = normalizeSearch(query);
  const results = searchBooks(view, term, saved);

  useEffect(() => {
    // Only Show more increases the limit. Start at the first newly revealed title.
    if (limit > pageSize) {
      collection.current?.children[limit - pageSize]?.querySelector("a")?.focus();
    }
  }, [limit]);

  function clearSearch() {
    changeQuery("");
    search.current?.focus();
  }

  useLayoutEffect(() => {
    const pending = pendingFocus.current;
    pendingFocus.current = null;
    if (!pending) return;
    const { index, source } = pending;
    // A storage update can move an existing title without displacing focus.
    if (source && (source.isConnected || document.activeElement !== document.body)) return;
    const controls = collection.current?.querySelectorAll(source?.matches("a") ? "a" : "button");
    const target = controls?.[Math.min(index, controls.length - 1)] ?? savedFilter.current;
    target?.focus();
  }, [saved]);

  function toggleBook(href: string) {
    const next = toggle(href);
    if (view === "Saved" && next) {
      // Earlier titles may have changed in another tab. Find the removed
      // title's position in the reconciled shelf, using the same search order.
      const beforeRemoval = searchBooks(view, term, new Set(next).add(href));
      pendingFocus.current = { index: beforeRemoval.findIndex((book) => book.href === href) };
    }
  }

  function changeQuery(value: string) {
    setQuery(value);
    setLimit(pageSize);
    if (view === "Featured" && value.trim()) setView("All titles");
  }
  return (
    <section id="reading-shelf" aria-labelledby="shelf-heading" className={styles.shelf}>
      <div className={styles.top}>
        <h2 id="shelf-heading" className="font-serif">
          Reading shelf
        </h2>
        <div className={styles.search}>
          <Search aria-hidden="true" size={19} />
          <input
            ref={search}
            type="text"
            aria-label="Search reading shelf"
            value={query}
            placeholder={view === "Saved" ? "Search saved titles" : "Search titles or topics…"}
            onChange={(event) => changeQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") changeQuery("");
            }}
          />
          {query && (
            <button type="button" aria-label="Clear shelf search" onClick={clearSearch}>
              <X size={18} />
            </button>
          )}
        </div>
      </div>
      <div className={styles.filters} role="group" aria-label="Choose reading shelf">
        {(["Featured", "All titles", "Saved"] as const).map((label) => (
          <button
            type="button"
            key={label}
            ref={label === "Saved" ? savedFilter : undefined}
            aria-pressed={view === label}
            onClick={() => {
              setView(label);
              setQuery("");
              setLimit(pageSize);
            }}
          >
            {label}
            {label === "Saved" && ` (${saved.size})`}
          </button>
        ))}
      </div>
      <p role="status" className={styles.note}>
        {temporary && "Browser storage is unavailable. Changes last only on this page. "}
        {summary(view, term, results.length, temporary)}
      </p>
      {results.length ? (
        <ul ref={collection} className={styles.collection}>
          {results.slice(0, limit).map((book) => (
            <BookCard
              key={book.href}
              book={book}
              ready={ready}
              saved={saved.has(book.href)}
              toggle={toggleBook}
            />
          ))}
        </ul>
      ) : term ? (
        <button className={styles.more} type="button" onClick={clearSearch}>
          No matches · Clear search
        </button>
      ) : null}
      {results.length > limit && (
        <button
          ref={showMore}
          className={styles.more}
          type="button"
          onClick={() => setLimit(limit + pageSize)}
        >
          Show more titles
        </button>
      )}
    </section>
  );
}
