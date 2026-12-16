import { getVersesByScripture, MAHAPURANAS, scriptures } from "@/lib/data/scriptures";
import { MUKHYA_UPANISHAD_IDS, UPANISHADS, type UpanishadEntry } from "@/lib/data/upanishads";

export type ScriptureCoverage = "full" | "sample" | "catalog";

export type ScriptureItem = {
  slug: string;
  name: string;
  sanskrit: string;
  category: string;
  description: string;
  highlight: string;
  href: string;
  language?: string;
  approximateDate?: string;
  keyConcepts?: string[];
  readingLens?: string;
  coverage?: ScriptureCoverage;
};

export type ScriptureSection = {
  id: string;
  title: string;
  description: string;
  items: ScriptureItem[];
};

export const COVERAGE_LABEL: Record<ScriptureCoverage, string> = {
  full: "Full text stored",
  sample: "Sample verses stored",
  catalog: "Catalog name only",
};

export function upanishadCatalogItem(entry: UpanishadEntry): ScriptureItem {
  const href = entry.relatedHref ?? `/${entry.id}`;
  const stored = entry.relatedHref ? 0 : getVersesByScripture(entry.id).length;
  const coverage: ScriptureCoverage = entry.relatedHref
    ? "full"
    : stored > 0
      ? "sample"
      : "catalog";
  return {
    slug: entry.id,
    name: entry.name,
    sanskrit: entry.sanskrit,
    category: entry.kind === "mukhya" ? "Mukhya Upanishad" : "Upanishad",
    description: `${entry.veda}. ${entry.theme}. ${entry.traditionalExtent}.`,
    highlight: `${entry.veda} · ${entry.kind}`,
    href,
    coverage,
    language: "Sanskrit",
    approximateDate: entry.period,
    keyConcepts: [entry.veda, entry.kind],
    readingLens: entry.relatedHref
      ? `The original recitation is stored at ${entry.relatedHref}. This catalog page does not duplicate that patha.`
      : stored > 0
        ? `${stored} sample ${stored === 1 ? "passage is" : "passages are"} stored on this page. The rest of the Upanishad is not.`
        : "Muktika catalog entry. The original Upanishad text is not stored in Hind AI yet.",
  };
}

export const scriptureSections: ScriptureSection[] = [
  {
    id: "vedas",
    title: "Vedas",
    description:
      "Foundational hymns, rituals, and philosophical seeds from the oldest Sanskrit tradition.",
    items: [
      {
        slug: "rigveda",
        name: "Rigveda",
        sanskrit: "ऋग्वेद",
        category: "Veda",
        description: "The oldest layer of Vedic poetry, invocation, and cosmic imagination.",
        highlight: "Hymns, cosmology, praise",
        href: "/rigveda",
        coverage: "sample",
        language: "Vedic Sanskrit",
        approximateDate: "~1500–1200 BCE",
        keyConcepts: ["Cosmology", "Hymns", "Ritual", "Nature"],
        readingLens:
          "Begin with the opening hymns and treat the text as poetic cosmology, not only ritual material.",
      },
      {
        slug: "samaveda",
        name: "Samaveda",
        sanskrit: "सामवेद",
        category: "Veda",
        description: "The Veda of melodies, containing chants and songs for rituals.",
        highlight: "Music, chants, rituals",
        href: "/samaveda",
        coverage: "catalog",
        language: "Vedic Sanskrit",
        approximateDate: "~1200–1000 BCE",
        keyConcepts: ["Music", "Chants", "Ritual", "Harmony"],
        readingLens:
          "Approach as musical scripture, understanding the role of sound in spiritual practice.",
      },
      {
        slug: "yajurveda",
        name: "Yajurveda",
        sanskrit: "यजुर्वेद",
        category: "Veda",
        description: "The Veda of sacrificial formulas and prose mantras.",
        highlight: "Rituals, formulas, sacrifice",
        href: "/yajurveda",
        coverage: "catalog",
        language: "Vedic Sanskrit",
        approximateDate: "~1200–800 BCE",
        keyConcepts: ["Ritual", "Sacrifice", "Formulas", "Action"],
        readingLens: "Focus on the practical aspects of Vedic ritual and ceremonial practice.",
      },
      {
        slug: "atharvaveda",
        name: "Atharvaveda",
        sanskrit: "अथर्ववेद",
        category: "Veda",
        description:
          "The Veda of household rites, healing hymns, and protection. Shaunaka recension: about 730 suktas, near 5,987 mantras. Original samhita is not stored here.",
        highlight: "Charms, healing, protection",
        href: "/atharvaveda",
        coverage: "catalog",
        language: "Vedic Sanskrit",
        approximateDate: "~1200–1000 BCE",
        keyConcepts: ["Healing", "Protection", "Wisdom", "Magic"],
        readingLens: "Explore the practical and magical dimensions of Vedic knowledge.",
      },
    ],
  },
  {
    id: "upanishads",
    title: "Upanishads",
    description:
      "Ten principal (mukhya) Upanishads first. The Muktika list names 108; this shelf also lists Tripadvibhuti and Mahanarayana as separate cards. Original text is stored only where a recitation is linked.",
    items: MUKHYA_UPANISHAD_IDS.map((id) => {
      const entry = UPANISHADS.find((item) => item.id === id);
      if (!entry) {
        throw new Error(`Missing mukhya Upanishad ${id}`);
      }
      return upanishadCatalogItem(entry);
    }),
  },
  {
    id: "epics",
    title: "Epics",
    description:
      "Narratives of duty, exile, war, devotion, kinship, and the moral pressure of action.",
    items: [
      {
        slug: "mahabharata",
        name: "Mahabharata",
        sanskrit: "महाभारत",
        category: "Epic",
        description: "A civilizational epic about dharma under impossible human conditions.",
        highlight: "Dharma, statecraft, war",
        href: "/mahabharata",
        coverage: "sample",
        language: "Sanskrit",
        approximateDate: "~400 BCE–400 CE",
        keyConcepts: ["Dharma", "Politics", "War", "Kinship"],
        readingLens:
          "Use it as a text of ethical tension: the interesting questions are usually the unresolved ones.",
      },
      {
        slug: "ramayana",
        name: "Ramayana",
        sanskrit: "रामायण",
        category: "Epic",
        description: "The journey of Rama, Sita, Lakshmana, and Hanuman through love and duty.",
        highlight: "Exile, devotion, kingship",
        href: "/ramayana",
        coverage: "sample",
        language: "Sanskrit",
        approximateDate: "~500 BCE–100 BCE",
        keyConcepts: ["Devotion", "Kingship", "Exile", "Dharma"],
        readingLens: "Read it as both a narrative and a study in conduct, relationship, and rule.",
      },
      {
        slug: "bhagavad-gita",
        name: "Bhagavad Gita",
        sanskrit: "श्रीमद्भगवद्गीता",
        category: "Dialogue",
        description:
          "Krishna's teaching on action, devotion, knowledge, and inner steadiness. All 18 chapters are stored offline (701 numbered verses).",
        highlight: "Karma, yoga, liberation",
        href: "/bhagavad-gita",
        coverage: "full",
        language: "Sanskrit",
        approximateDate: "~400 BCE–200 CE",
        keyConcepts: ["Karma Yoga", "Bhakti", "Jnana", "Moksha"],
        readingLens:
          "The Gita works best as guided dialogue: question, crisis, instruction, then lived application.",
      },
    ],
  },
  {
    id: "puranas",
    title: "Puranas",
    description:
      "Mythic, devotional, and narrative worlds that make metaphysics emotionally legible.",
    items: [
      {
        slug: "srimad-bhagavatam",
        name: "Srimad Bhagavatam",
        sanskrit: "श्रीमद्भागवतम्",
        category: "Purana",
        description: "A devotional universe centered on Krishna, bhakti, and divine play.",
        highlight: "Bhakti, Krishna, cosmic story",
        href: "/srimad-bhagavatam",
        coverage: "catalog",
        language: "Sanskrit",
        approximateDate: "~9th–10th century CE",
        keyConcepts: ["Bhakti", "Krishna", "Narrative theology"],
        readingLens:
          "Enter through story, but notice how devotion is used as an interpretive framework for metaphysics.",
      },
      {
        slug: "markandeya-purana",
        name: "Markandeya Purana",
        sanskrit: "मार्कण्डेय पुराण",
        category: "Purana",
        description: "A wide-ranging Purana that contains the celebrated Devi Mahatmyam.",
        highlight: "Myth, cycles, goddess traditions",
        href: "/markandeya-purana",
        coverage: "catalog",
        language: "Sanskrit",
        approximateDate: "~250–500 CE",
        keyConcepts: ["Mythic cycles", "Devi", "Narrative memory"],
        readingLens:
          "Useful for readers who want to understand how goddess traditions sit inside the wider Purana universe.",
      },
      {
        slug: "devi-mahatmyam",
        name: "Devi Mahatmyam",
        sanskrit: "देवीमहात्म्यम्",
        category: "Shakta",
        description:
          "The Devi Mahatmya (Durga Saptashati) from the Markandeya Purana. The original Sanskrit patha of all 13 adhyayas is stored for recitation.",
        highlight: "Shakti, victory, protection",
        href: "/durga-saptashati",
        coverage: "full",
        language: "Sanskrit",
        approximateDate: "~400–600 CE",
        keyConcepts: ["Shakti", "Protection", "Cosmic order"],
        readingLens: "Approach it through symbolism and theology, not only mythology.",
      },
      {
        slug: "vishnu-purana",
        name: "Vishnu Purana",
        sanskrit: "विष्णुपुराण",
        category: "Purana",
        description: "The Purana of Vishnu, covering creation, lineages, and Vaishnava theology.",
        highlight: "Vishnu, creation, lineages",
        href: "/vishnu-purana",
        coverage: "catalog",
        language: "Sanskrit",
        approximateDate: "~4th–5th century CE",
        keyConcepts: ["Vishnu", "Creation", "Dynasties", "Avatars"],
        readingLens: "Explore the cosmic cycles and divine incarnations.",
      },
      {
        slug: "shiva-purana",
        name: "Shiva Purana",
        sanskrit: "शिवपुराण",
        category: "Purana",
        description: "The Purana of Shiva, detailing his forms, worship, and cosmic role.",
        highlight: "Shiva, asceticism, destruction",
        href: "/shiva-purana",
        coverage: "catalog",
        language: "Sanskrit",
        approximateDate: "~800–1200 CE",
        keyConcepts: ["Shiva", "Asceticism", "Destruction", "Yoga"],
        readingLens: "Understand Shiva as the transcendent and immanent divine force.",
      },
    ],
  },
  {
    id: "philosophy",
    title: "Philosophy & Practice",
    description:
      "Texts that turn reflection inward: mind, yoga, conduct, and liberation as lived discipline.",
    items: [
      {
        slug: "yoga-sutras",
        name: "Yoga Sutras",
        sanskrit: "योगसूत्र",
        category: "Philosophy",
        description:
          "Patanjali's concise aphorisms on yoga. Selected sutras are stored; the traditional count is 196.",
        highlight: "Mind, discipline, stillness",
        href: "/yoga-sutras",
        coverage: "sample",
        language: "Sanskrit",
        approximateDate: "~400 CE",
        keyConcepts: ["Ashtanga Yoga", "Chitta", "Nirodha", "Samadhi"],
        readingLens:
          "Best approached slowly, aphorism by aphorism. Each sutra is compressed philosophy, not casual prose.",
      },
      {
        slug: "nyaya-sutras",
        name: "Nyaya Sutras",
        sanskrit: "न्यायसूत्र",
        category: "Philosophy",
        description: "Gautama's foundational text on logic, epistemology, and debate.",
        highlight: "Logic, epistemology, debate",
        href: "/nyaya-sutras",
        coverage: "sample",
        language: "Sanskrit",
        approximateDate: "~200 BCE–200 CE",
        keyConcepts: ["Logic", "Epistemology", "Debate", "Pramana"],
        readingLens:
          "Study the pramanas (valid means of knowledge) and the systematic approach to logical reasoning.",
      },
      {
        slug: "brahma-sutras",
        name: "Brahma Sutras",
        sanskrit: "ब्रह्मसूत्र",
        category: "Vedanta",
        description: "Badarayana's systematic exposition of Vedanta philosophy.",
        highlight: "Vedanta, Brahman, metaphysics",
        href: "/brahma-sutras",
        coverage: "sample",
        language: "Sanskrit",
        approximateDate: "~200 BCE–200 CE",
        keyConcepts: ["Brahman", "Vedanta", "Metaphysics", "Unity"],
        readingLens:
          "Best read with commentaries (Shankara, Ramanuja, Madhva) to understand different interpretive schools.",
      },
      {
        slug: "yoga-vasishtha",
        name: "Yoga Vasishtha",
        sanskrit: "योगवसिष्ठ",
        category: "Philosophy",
        description:
          "A vast contemplative dialogue on mind, reality, and freedom. Catalog name only — the original text is not stored.",
        highlight: "Mind, non-duality, inquiry",
        href: "/yoga-vasishtha",
        coverage: "catalog",
        language: "Sanskrit",
        approximateDate: "~10th century CE",
        keyConcepts: ["Mind", "Non-duality", "Inquiry"],
        readingLens:
          "Best used for slow reflective reading. The argument unfolds through stories and repeated philosophical pressure.",
      },
      {
        slug: "manu-smriti",
        name: "Manu Smriti",
        sanskrit: "मनुस्मृति",
        category: "Dharma",
        description:
          "An influential dharma text on conduct and social order. Catalog name only — the original text is not stored. Read historically, with later commentary in view.",
        highlight: "Law, ethics, social duty",
        href: "/manu-smriti",
        coverage: "catalog",
        language: "Sanskrit",
        approximateDate: "~200 BCE–200 CE",
        keyConcepts: ["Law", "Ethics", "Social order"],
        readingLens:
          "Read historically and critically, with awareness of commentary and contested interpretation.",
      },
      {
        slug: "parashara",
        name: "Parashara Smriti",
        sanskrit: "पराशर स्मृति",
        category: "Dharma",
        description:
          "A later dharma text often read for household and Kali-yuga conduct. Catalog name only — the original text is not stored.",
        highlight: "Conduct, ritual, household life",
        href: "/parashara",
        coverage: "catalog",
        language: "Sanskrit",
        approximateDate: "~1st millennium CE",
        keyConcepts: ["Conduct", "Ritual", "Household life"],
        readingLens:
          "Useful when comparing how lived dharma gets adapted across social and historical contexts.",
      },
    ],
  },
  {
    id: "agamas-tantras",
    title: "Agamas & Tantras",
    description:
      "Ritual manuals, temple architecture, and esoteric practices of Shaiva, Vaishnava, and Shakta traditions.",
    items: [
      {
        slug: "agamas-tantras",
        name: "Agamas & Tantras",
        sanskrit: "आगम तन्त्र",
        category: "Tantric",
        description:
          "Shaiva Agamas (28), Vaishnava Pancharatra Agamas, and Shakta Tantras covering temple worship, rituals, and philosophy.",
        highlight: "Temple worship, rituals, esoteric",
        href: "/agamas-tantras",
        language: "Sanskrit",
        approximateDate: "~500–1200 CE",
        keyConcepts: ["Temple worship", "Rituals", "Esoteric", "Deity worship"],
        readingLens:
          "Essential for understanding temple traditions and ritual practices across different sampradayas.",
      },
    ],
  },
  {
    id: "stotras-mantras",
    title: "Stotras & Mantras",
    description:
      "Devotional hymns, sacred mantras, and praise literature for daily worship and spiritual practice.",
    items: [
      {
        slug: "vishnu-sahasranama",
        name: "Vishnu Sahasranama",
        sanskrit: "विष्णुसहस्रनाम",
        category: "Stotra",
        description:
          "Bhishma’s thousand names of Vishnu from the Mahabharata Anushasana Parva. The recitation is stored at /recite/vishnu-sahasranama.",
        highlight: "1000 names, Vishnu, devotion",
        href: "/vishnu-sahasranama",
        coverage: "full",
        language: "Sanskrit",
        approximateDate: "~200 BCE–200 CE",
        keyConcepts: ["Vishnu", "Names", "Devotion", "Mahabharata"],
        readingLens:
          "Chant daily for spiritual merit. Each name reveals a different aspect of the divine.",
      },
      {
        slug: "sahasranama-collection",
        name: "Sahasranama Collection",
        sanskrit: "सहस्रनाम संग्रह",
        category: "Stotra",
        description:
          "Collection of Sahasranamas including Lalita Sahasranama, Shiva Sahasranama, and more.",
        highlight: "Multiple Sahasranamas, devotion",
        href: "/stotras",
        coverage: "sample",
        language: "Sanskrit",
        approximateDate: "Various",
        keyConcepts: ["Devi", "Shiva", "Names", "Devotion"],
        readingLens:
          "Explore the different Sahasranamas to understand the diverse aspects of deities in Hindu tradition.",
      },
    ],
  },
  {
    id: "minor-gitas",
    title: "Minor Gitas",
    description:
      "Gita-style dialogues found in various Puranas and texts, expanding on the Bhagavad Gita's teachings.",
    items: [
      {
        slug: "minor-gitas",
        name: "Minor Gitas",
        sanskrit: "गीताएँ",
        category: "Dialogue",
        description:
          "Collection of Gitas including Ashtavakra Gita, Avadhuta Gita, Ribhu Gita, and others.",
        highlight: "Non-duality, wisdom, liberation",
        href: "/minor-gitas",
        language: "Sanskrit",
        approximateDate: "Various",
        keyConcepts: ["Non-duality", "Wisdom", "Liberation", "Advaita"],
        readingLens:
          "These Gitas often focus on Advaita philosophy and direct experience of the Self.",
      },
    ],
  },
  {
    id: "samskaras",
    title: "Shodasha Samskaras",
    description:
      "The 16 sacraments of Hindu life from conception to death, marking important life transitions.",
    items: [
      {
        slug: "shodasha-samskaras",
        name: "Shodasha Samskaras",
        sanskrit: "षोडश संस्कार",
        category: "Ritual",
        description:
          "The 16 rites of passage including Garbhadhana (conception), Namakarana (naming), Upanayana (sacred thread), Vivaha (marriage), and Antyeshti (funeral).",
        highlight: "16 rites, life transitions, rituals",
        href: "/shodasha-samskaras",
        language: "Sanskrit",
        approximateDate: "Ancient tradition",
        keyConcepts: ["Rituals", "Life transitions", "Dharma", "Ceremony"],
        readingLens:
          "Understanding these rituals provides insight into the Hindu worldview on life stages and spiritual progression.",
      },
    ],
  },
  {
    id: "pilgrimage",
    title: "Sacred Places",
    description:
      "Tirtha kshetras, Jyotirlingas, Shakti Peethas, and other sacred pilgrimage sites in Hindu tradition.",
    items: [
      {
        slug: "jyotirlingas",
        name: "12 Jyotirlingas",
        sanskrit: "द्वादश ज्योतिर्लिंग",
        category: "Pilgrimage",
        description:
          "The 12 sacred abodes of Shiva where He appeared as a column of light, including Kashi Vishwanath, Somnath, and Rameshwaram.",
        highlight: "Shiva, pilgrimage, light",
        href: "/mahadev",
        coverage: "full",
        language: "Sanskrit",
        approximateDate: "Ancient tradition",
        keyConcepts: ["Shiva", "Pilgrimage", "Sacred geography", "Light"],
        readingLens:
          "Each of the twelve has a stotra-place, a Purana katha, and a living temple history on /mahadev.",
      },
      {
        slug: "shakti-peethas",
        name: "Shakti Peethas",
        sanskrit: "शक्तिपीठ",
        category: "Pilgrimage",
        description:
          "Living Devi tirthas indexed on the map, labelled as common peetha, disputed assignment, or major yatra. Famous yatras such as Vaishno Devi are not treated as a secure peetha.",
        highlight: "Devi, pilgrimage, map honesty",
        href: "/devi",
        coverage: "sample",
        language: "Sanskrit",
        approximateDate: "Ancient tradition",
        keyConcepts: ["Devi", "Shakti", "Pilgrimage", "Mythology"],
        readingLens:
          "Open /devi for the indexed list. The printed number fifty-one is a later convention, not a GPS of Sati’s body.",
      },
    ],
  },
];

const curatedScriptureCatalog = scriptureSections.flatMap((section) => section.items);

function titleCaseCategory(category: string) {
  return category
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function mergeCatalogItems(items: ScriptureItem[]) {
  const bySlug = new Map<string, ScriptureItem>();

  for (const item of items) {
    if (!bySlug.has(item.slug)) {
      bySlug.set(item.slug, item);
    }
  }

  return [...bySlug.values()];
}

const generatedScriptureCatalog: ScriptureItem[] = scriptures.map((scripture) => ({
  slug: scripture.id,
  name: scripture.name,
  sanskrit: scripture.sanskritName,
  category: titleCaseCategory(scripture.category),
  description: scripture.description,
  highlight: scripture.keyConcepts.slice(0, 3).join(", ") || titleCaseCategory(scripture.category),
  href: `/${scripture.id}`,
  language: scripture.language,
  approximateDate: scripture.approximateDate,
  keyConcepts: scripture.keyConcepts,
  readingLens:
    scripture.totalVerses && scripture.totalVerses > 0
      ? `Traditional round count: ${scripture.totalVerses.toLocaleString()} mantras or verses. Hind AI stores only the verses actually listed on this page.`
      : "Catalog entry. Original text is not stored yet.",
  coverage:
    scripture.id === "bhagavad-gita"
      ? "full"
      : getVersesByScripture(scripture.id).length > 0
        ? "sample"
        : "catalog",
}));

const generatedUpanishadCatalog: ScriptureItem[] = UPANISHADS.map(upanishadCatalogItem);

const PURANA_HREF_ALIASES: Record<string, string> = {
  "bhagavata-purana": "/srimad-bhagavatam",
};

const generatedPuranaCatalog: ScriptureItem[] = MAHAPURANAS.map((purana) => ({
  slug: purana.id,
  name: purana.name,
  sanskrit: purana.sanskrit,
  category: "Purana",
  description: `${purana.name} is a Mahapurana of ${purana.deity}, traditionally framed around ${purana.theme}. Traditional verse count ${purana.verses.toLocaleString()} is a round Purana figure, not a critical-edition tally. Original text is not stored.`,
  highlight: purana.theme,
  href: PURANA_HREF_ALIASES[purana.id] ?? `/${purana.id}`,
  coverage: "catalog",
  language: "Sanskrit",
  approximateDate: purana.period,
  keyConcepts: [purana.deity, "Purana"].filter(Boolean),
  readingLens:
    "Name-map entry for the eighteen Mahapuranas. Open a stored hymn or katha from the reading room when you want the text itself.",
}));

export const scriptureCatalog = mergeCatalogItems([
  ...curatedScriptureCatalog,
  ...generatedScriptureCatalog,
  ...generatedUpanishadCatalog,
  ...generatedPuranaCatalog,
]);

export const featuredScriptures = scriptureCatalog.slice(0, 6);

export const headerScriptures = scriptureCatalog.slice(0, 5);

export function getScriptureCatalogItem(slug: string) {
  return scriptureCatalog.find((item) => item.slug === slug);
}
