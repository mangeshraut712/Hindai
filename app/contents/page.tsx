"use client";

import { ScriptureSearch } from "@/components/scripture/scripture-search";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { CANONICAL_COUNTS } from "@/lib/data/canonical-counts";
import { MAHAPURANAS } from "@/lib/data/scriptures";
import { UPANISHADS } from "@/lib/data/upanishads";
import { GranthalayHalls } from "@/components/granthalay/granthalay-halls";
import { OfflineLibraryButton } from "@/components/offline-library-button";
import { COVERAGE_LABEL, scriptureSections } from "@/lib/scripture-catalog";

export default function ContentsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main id="main-content" className="flex-1">
        <section className="hero-mesh border-border/60 relative overflow-hidden border-b">
          <div
            className="grain-mask pointer-events-none absolute inset-0 opacity-45"
            aria-hidden="true"
          />
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.7fr)] lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="max-w-3xl"
            >
              <span className="eyebrow">Granthalaya • ग्रन्थालय</span>
              <h1 className="section-title mt-6">Hindusthan granthalay.</h1>
              <p className="section-copy mt-5">
                Start in the reading room, where the pothis and hymns can be opened. The catalog
                below is the name map of Vedas, Upanishads, and Puranas still being filled.
              </p>
              <p className="text-muted-foreground mt-4 max-w-2xl text-sm leading-7">
                Hinduism does not have a fixed number of scriptures. This catalog is a practical
                reading map through the better-known shelves: Shruti foundations such as the 4 Vedas
                and the traditional {CANONICAL_COUNTS.upanishads} Upanishads, and Smriti traditions
                such as the 18 Major Puranas, 18 Upa-Puranas, and the 2 great epics.
              </p>
              <p className="font-devanagari text-muted-foreground mt-4 max-w-2xl text-sm leading-7">
                मराठी हा स्वतंत्र मूळ भाषेचा पाठ आहे; देवनागरी ही लिपी आहे. मराठी पोथीतील मूळ ओव्या
                मराठीतच वाचा. संस्कृत ग्रंथाचा मूळ पाठ संस्कृतच राहतो; मराठी, हिंदी आणि इंग्रजी अर्थ
                स्वतंत्रपणे, उपलब्ध असतील तेव्हाच दाखवले जातात.
              </p>
              <OfflineLibraryButton />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
              className="surface-panel p-6"
            >
              <div className="relative z-10 space-y-4">
                <p className="text-muted-foreground text-[11px] tracking-[0.32em] uppercase">
                  Jump to
                </p>
                <div className="flex flex-wrap gap-3">
                  {scriptureSections.map((section, index) => (
                    <motion.div
                      key={section.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3, delay: 0.3 + index * 0.05 }}
                    >
                      <Button
                        variant="outline"
                        asChild
                        className="hover:border-primary/50 transition-[scale,background-color,border-color] duration-300 hover:scale-105"
                      >
                        <Link href={`#${section.id}`}>{section.title}</Link>
                      </Button>
                    </motion.div>
                  ))}
                </div>
                <div className="border-border/60 bg-background/75 text-muted-foreground rounded-[24px] border p-4 text-sm leading-6">
                  Use this page as the site map for scripture reading. For interpretation and
                  question answering, jump straight into Guru AI. For the full hierarchy behind
                  these shelves, visit the Structure page.
                </div>
                <Button
                  variant="outline"
                  asChild
                  className="transition-[scale,background-color,border-color] duration-300 hover:scale-105"
                >
                  <Link href="/structure">View scripture structure</Link>
                </Button>
              </div>
            </motion.div>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 pt-12">
          <ScriptureSearch />
        </div>
        <GranthalayHalls />

        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl space-y-16">
            {scriptureSections.map((section, sectionIndex) => (
              <motion.section
                key={section.id}
                id={section.id}
                className="scroll-mt-28"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6, delay: sectionIndex * 0.1 }}
              >
                <div className="mb-8 max-w-3xl">
                  <p className="text-muted-foreground text-[11px] tracking-[0.32em] uppercase">
                    Shelf
                  </p>
                  <h2 className="text-foreground mt-3 text-4xl font-semibold tracking-[-0.04em]">
                    {section.title}
                  </h2>
                  <p className="text-muted-foreground mt-3 text-sm leading-7">
                    {section.description}
                  </p>
                </div>

                <div className="surface-panel">
                  <div className="relative z-10">
                    {section.items.map((item, index) => (
                      <motion.article
                        key={item.slug}
                        id={item.slug}
                        className="scripture-row group"
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, margin: "-50px" }}
                        transition={{ duration: 0.4, delay: index * 0.08 }}
                      >
                        <div>
                          <p className="border-primary/20 text-muted-foreground border-l-2 pl-2 text-[11px] tracking-[0.28em] uppercase md:border-0 md:pl-0">
                            {item.category}
                          </p>
                          {item.coverage ? (
                            <p className="text-primary/80 mt-2 text-[11px] tracking-[0.18em] uppercase">
                              {COVERAGE_LABEL[item.coverage]}
                            </p>
                          ) : null}
                        </div>
                        <div>
                          <p className="font-devanagari text-primary text-xl transition-transform duration-300 group-hover:scale-105">
                            {item.sanskrit}
                          </p>
                          <h3 className="text-foreground group-hover:text-primary mt-2 text-2xl font-semibold tracking-[-0.04em] transition-colors duration-300">
                            {item.name}
                          </h3>
                          <p className="text-muted-foreground mt-3 max-w-xl text-sm leading-7">
                            {item.description}
                          </p>
                        </div>
                        <div className="flex flex-col gap-3 md:items-end">
                          <span className="text-muted-foreground text-sm">{item.highlight}</span>
                          <Button
                            variant="outline"
                            asChild
                            className="hover:border-primary/50 hover:bg-primary/5 transition-[scale,background-color,border-color] duration-300 hover:scale-105"
                          >
                            <Link href={item.href}>
                              Open entry
                              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            asChild
                            className="hover:bg-primary/10 transition-[scale,background-color,border-color] duration-300 hover:scale-105"
                          >
                            <Link href="/ai-guide">
                              Ask in Guru AI
                              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                            </Link>
                          </Button>
                        </div>
                      </motion.article>
                    ))}
                    {section.id === "upanishads" ? (
                      <div className="border-border/60 border-t px-4 py-6 sm:px-6">
                        <p className="text-muted-foreground text-[11px] tracking-[0.28em] uppercase">
                          All 108 Muktika titles
                        </p>
                        <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-6">
                          Each name has a catalog page with veda affiliation and traditional extent.
                          That is not the original Upanishad. Tripadvibhuti and Mahanarayana are
                          listed apart, so the grid has 109 cards.
                        </p>
                        <ul className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                          {UPANISHADS.map((entry) => (
                            <li key={entry.id}>
                              <Link
                                href={entry.relatedHref ?? `/${entry.id}`}
                                className="border-border/50 hover:border-primary/40 block rounded-xl border px-3 py-2"
                              >
                                <span className="font-devanagari text-primary block text-sm">
                                  {entry.sanskrit}
                                </span>
                                <span className="text-foreground mt-0.5 block text-sm font-medium">
                                  {entry.name}
                                </span>
                                <span className="text-muted-foreground block text-xs">
                                  {entry.veda}
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    {section.id === "puranas" ? (
                      <div className="border-border/60 border-t px-4 py-6 sm:px-6">
                        <p className="text-muted-foreground text-[11px] tracking-[0.28em] uppercase">
                          Eighteen Mahapuranas
                        </p>
                        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                          {MAHAPURANAS.map((purana) => (
                            <li key={purana.id}>
                              <Link
                                href={
                                  purana.id === "bhagavata-purana"
                                    ? "/srimad-bhagavatam"
                                    : `/${purana.id}`
                                }
                                className="border-border/50 hover:border-primary/40 block rounded-xl border px-3 py-2"
                              >
                                <span className="font-devanagari text-primary block text-sm">
                                  {purana.sanskrit}
                                </span>
                                <span className="mt-0.5 block text-sm font-medium">
                                  {purana.name}
                                </span>
                                <span className="text-muted-foreground block text-xs">
                                  {purana.deity} · traditional {purana.verses.toLocaleString()}{" "}
                                  verses
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                </div>
              </motion.section>
            ))}
          </div>
        </section>

        <motion.section
          className="px-4 pb-24 sm:px-6 lg:px-8"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="mx-auto max-w-7xl">
            <div className="surface-panel p-8 md:p-10">
              <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div className="max-w-2xl">
                  <span className="eyebrow">Need interpretation? • व्याख्या</span>
                  <h2 className="text-foreground mt-6 text-4xl font-semibold tracking-[-0.04em]">
                    Move from catalog to conversation.
                  </h2>
                  <p className="text-muted-foreground mt-4 text-sm leading-7">
                    When the shelf gives you the text, Guru AI gives you the entry point:
                    explanation, comparison, and a modern reading line.
                  </p>
                </div>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button variant="premium" size="lg" asChild>
                    <Link href="/ai-guide">
                      Open Guru AI
                      <Sparkles className="size-4" />
                    </Link>
                  </Button>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.section>
      </main>

      <Footer />
    </div>
  );
}
