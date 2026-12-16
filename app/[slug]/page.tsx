import dynamic from "next/dynamic";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, Clock3, Languages, Sparkles } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { getVersesByScripture, scriptures } from "@/lib/data/scriptures";
import { getUpanishadById } from "@/lib/data/upanishads";
import { COVERAGE_LABEL, getScriptureCatalogItem, scriptureCatalog } from "@/lib/scripture-catalog";

function ScriptureStudyExplorerFallback() {
  return <div className="surface-panel min-h-[400px] animate-pulse rounded-2xl" />;
}

const ScriptureStudyExplorer = dynamic(
  async () => {
    const mod = await import("@/components/scripture/scripture-study-explorer");
    return mod.ScriptureStudyExplorer;
  },
  { loading: ScriptureStudyExplorerFallback }
);

const VerseReaderWrapper = dynamic(
  async () => {
    const mod = await import("@/components/scripture/verse-reader-wrapper");
    return mod.VerseReaderWrapper;
  },
  { loading: () => <div className="surface-panel min-h-[400px] animate-pulse rounded-2xl" /> }
);

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  // The bookmark alias has its own page; exporting it here would overwrite that HTML.
  return scriptureCatalog
    .filter((item) => item.slug !== "devi-mahatmyam")
    .map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const item = getScriptureCatalogItem(slug);
  if (!item) {
    return {
      title: "Scripture Not Found | Hind AI",
    };
  }
  const storedVerses = getVersesByScripture(slug).length;
  return {
    title: `${item.name} (${item.sanskrit}) | Hind AI`,
    description: storedVerses
      ? `Read ${storedVerses} locally stored verses from ${item.name}; available translation layers vary by verse.`
      : `${item.name} catalog overview. Its full original text is not stored in Hind AI yet.`,
  };
}

const guidedPrompts = (title: string) => [
  `Give me a beginner-friendly introduction to ${title}.`,
  `What are the most important ideas to understand before reading ${title}?`,
  `How should a modern learner approach ${title} without losing context?`,
];

export default async function ScripturePage({ params }: PageProps) {
  const { slug } = await params;
  const item = getScriptureCatalogItem(slug);

  if (!item) {
    notFound();
  }

  const detailed = scriptures.find((scripture) => scripture.id === slug);
  const verses = getVersesByScripture(slug);
  const upanishad = getUpanishadById(slug);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main id="main-content" className="flex-1">
        <section className="hero-mesh border-border/60 relative overflow-hidden border-b">
          <div className="grain-mask absolute inset-0 opacity-45" aria-hidden="true" />
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.72fr)] lg:px-8">
            <div className="max-w-4xl">
              <Link
                href="/contents"
                className="eyebrow hover:border-primary/40 hover:text-foreground transition-colors"
              >
                <ArrowLeft className="size-4" />
                Back to library
              </Link>

              <div className="mt-8 space-y-4">
                <p className="font-devanagari text-primary text-sm tracking-[0.3em]">
                  {item.sanskrit}
                </p>
                <h1 className="text-foreground font-serif text-5xl font-semibold tracking-tighter sm:text-6xl">
                  {item.name}
                </h1>
                <p className="text-muted-foreground max-w-3xl text-lg leading-8">
                  {item.description}
                </p>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <span className="eyebrow">{item.category}</span>
                {item.language ? (
                  <span className="eyebrow">
                    <Languages className="size-4" />
                    {item.language}
                  </span>
                ) : null}
                {item.approximateDate ? (
                  <span className="eyebrow">
                    <Clock3 className="size-4" />
                    {item.approximateDate}
                  </span>
                ) : null}
                {detailed?.totalChapters ? (
                  <span className="eyebrow">
                    <BookOpen className="size-4" />
                    {detailed.totalChapters} chapters
                  </span>
                ) : null}
                <span className="eyebrow">{verses.length} original verses stored offline</span>
                {item.coverage ? (
                  <span className="eyebrow">{COVERAGE_LABEL[item.coverage]}</span>
                ) : null}
                {upanishad ? (
                  <span className="eyebrow">
                    {upanishad.veda} · {upanishad.kind}
                  </span>
                ) : null}
              </div>
              {upanishad ? (
                <p className="text-muted-foreground mt-3 max-w-3xl text-sm leading-7">
                  {upanishad.traditionalExtent}.{" "}
                  {upanishad.relatedHref ? (
                    <Link href={upanishad.relatedHref} className="text-primary underline">
                      Open the stored recitation
                    </Link>
                  ) : verses.length > 0 ? (
                    `${verses.length} sample ${verses.length === 1 ? "passage is" : "passages are"} stored below. The rest of this Upanishad is not.`
                  ) : (
                    "This page is a name-map entry. The original Upanishad is not stored."
                  )}
                </p>
              ) : (
                <p className="text-muted-foreground mt-4 max-w-3xl text-sm leading-7">
                  Devanagari is the script. The source language here is{" "}
                  {item.language ?? "Sanskrit"}; Marathi and Hindi meanings are separate
                  translations and appear only where they are actually stored. A catalog entry is
                  not a complete book.
                </p>
              )}

              {item.keyConcepts?.length ? (
                <div className="mt-8">
                  <p className="text-muted-foreground text-[11px] tracking-[0.32em] uppercase">
                    Key concepts
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {item.keyConcepts.map((concept) => (
                      <span
                        key={concept}
                        className="text-foreground/84 border-border/60 bg-background/75 rounded-full border px-3 py-1 text-sm"
                      >
                        {concept}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="surface-panel p-6">
              <div className="relative z-10">
                <p className="text-muted-foreground text-[11px] tracking-[0.32em] uppercase">
                  Guided entry
                </p>
                <h2 className="text-foreground mt-4 text-3xl font-semibold tracking-[-0.04em]">
                  Start with orientation, then ask Gemma 4.
                </h2>
                <p className="text-muted-foreground mt-4 text-sm leading-7">
                  {item.readingLens ||
                    "Use this page for direct reading context, then move into Guru AI for comparison, explanation, and guided interpretation."}
                </p>
                <div className="mt-6 space-y-3">
                  {guidedPrompts(item.name).map((prompt) => (
                    <div
                      key={prompt}
                      className="text-foreground/84 border-border/60 bg-background/75 rounded-[22px] border px-4 py-3 text-sm leading-6"
                    >
                      {prompt}
                    </div>
                  ))}
                </div>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Button variant="premium" asChild>
                    <Link href="/ai-guide">
                      Open Guru AI
                      <Sparkles className="size-4" />
                    </Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link href="/structure">View scripture structure</Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            {verses.length > 0 ? (
              <div className="space-y-10">
                <div className="max-w-3xl">
                  <span className="eyebrow">Verse study • श्लोक अध्ययन</span>
                  <h2 className="section-title mt-6">
                    {item.coverage === "full" ? "Read the stored text" : "Read the stored sample"}
                  </h2>
                  <p className="section-copy mt-5">
                    {item.coverage === "full"
                      ? `All ${verses.length} numbered ${verses.length === 1 ? "verse is" : "verses are"} stored for offline reading.`
                      : `${verses.length} ${verses.length === 1 ? "passage is" : "passages are"} stored here. The rest of ${item.name} is not in this offline export.`}
                  </p>
                </div>

                <ScriptureStudyExplorer
                  verses={verses}
                  scriptureSlug={slug}
                  scriptureHighlight={item.highlight}
                />

                <VerseReaderWrapper verses={verses} />
              </div>
            ) : (
              <div className="space-y-10">
                <div className="surface-panel p-8 md:p-10">
                  <div className="relative z-10 max-w-3xl">
                    <span className="eyebrow">Catalog entry • ग्रंथसूची</span>
                    <h2 className="text-foreground mt-6 text-4xl font-semibold tracking-[-0.04em]">
                      The complete text is not stored here yet.
                    </h2>
                    <p className="text-muted-foreground mt-4 text-sm leading-7">
                      This page introduces {item.name} but does not contain its verses for offline
                      reading. Hind AI will mark it as a complete book only after a checked edition
                      and its full text are stored locally.
                    </p>
                    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                      <Button variant="outline" asChild>
                        <Link href="/contents">Browse the offline reading room</Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
