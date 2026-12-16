"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Bookmark, BookOpen, Search, X } from "lucide-react";
import { matchesScripture, normalizeSearch } from "@/lib/scripture/catalog-search";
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
// Keep the catalog's alternate titles and searchable topics under the displayed cover.
const library: Book[] = [
  ...featured.map((book) => {
    const entry = scriptureCatalog.find((item) => item.href === book.href);
    if (!entry) return book;
    return {
      ...entry,
      ...book,
      keyConcepts: [
        entry.name,
        entry.sanskrit,
        entry.description,
        entry.highlight,
        ...(entry.keyConcepts ?? []),
      ],
    };
  }),
  ...scriptureCatalog.filter((item) => !featured.some((book) => book.href === item.href)),
];
const routes = new Set(library.map((book) => book.href));
const key = "hind-ai-reading-shelf-v1";
const pageSize = 8;

function useShelf() {
  const [saved, setSaved] = useState(() => new Set<string>());
  const [temporary, setTemporary] = useState(false);
  useEffect(() => {
    function load(event?: StorageEvent) {
      if (event && event.key !== null && event.key !== key) return;
      try {
        const stored: unknown = JSON.parse(window.localStorage.getItem(key) ?? "[]");
        setSaved(new Set(Array.isArray(stored) ? stored.filter((href) => routes.has(href)) : []));
        setTemporary(false);
      } catch {
        setTemporary(true);
      }
    }
    load();
    window.addEventListener("storage", load);
    return () => window.removeEventListener("storage", load);
  }, []);

  function toggle(href: string) {
    const next = new Set(saved);
    if (next.has(href)) next.delete(href);
    else next.add(href);
    setSaved(next);
    try {
      window.localStorage.setItem(key, JSON.stringify([...next]));
      setTemporary(false);
    } catch {
      setTemporary(true);
    }
  }
  return { saved, toggle, temporary };
}

function BookCard({
  book,
  saved,
  toggle,
}: {
  book: Book;
  saved: boolean;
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
  const { saved, toggle, temporary } = useShelf();
  const [view, setView] = useState<ShelfView>("Featured");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(pageSize);
  const term = normalizeSearch(query);
  const results = searchBooks(view, term, saved);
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
            <button type="button" aria-label="Clear shelf search" onClick={() => changeQuery("")}>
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
        <ul className={styles.collection}>
          {results.slice(0, limit).map((book) => (
            <BookCard key={book.href} book={book} saved={saved.has(book.href)} toggle={toggle} />
          ))}
        </ul>
      ) : term ? (
        <button className={styles.more} type="button" onClick={() => changeQuery("")}>
          No matches · Clear search
        </button>
      ) : null}
      {results.length > limit && (
        <button className={styles.more} type="button" onClick={() => setLimit(limit + pageSize)}>
          Show more titles
        </button>
      )}
    </section>
  );
}
