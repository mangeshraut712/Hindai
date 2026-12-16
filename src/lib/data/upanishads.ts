/**
 * Muktika name-map of 108 Upanishads, with Tripadvibhuti and Mahanarayana kept
 * as separate cards (109 entries). Veda affiliation follows the common Muktika
 * grouping (10 Rigveda, 16 Samaveda, 32 Krishna Yajurveda, 19 Shukla Yajurveda,
 * 31 Atharvaveda when those two titles are counted as one). This file is a
 * catalog: it does not store the original Sanskrit of these works.
 * Ganapati Upanishad is the same Atharvan recitation already kept at
 * /recite/ganapati-atharvashirsha.
 */

export type VedaAffiliation =
  | "Rigveda"
  | "Samaveda"
  | "Krishna Yajurveda"
  | "Shukla Yajurveda"
  | "Atharvaveda";

export type UpanishadKind =
  | "mukhya"
  | "samanya"
  | "sannyasa"
  | "yoga"
  | "vaishnava"
  | "shaiva"
  | "shakta"
  | "index";

export type UpanishadEntry = {
  id: string;
  name: string;
  sanskrit: string;
  veda: VedaAffiliation;
  kind: UpanishadKind;
  period: string;
  theme: string;
  traditionalExtent: string;
  relatedHref?: string;
};

const MUKHYA_PERIOD = "Late Vedic to early Upanishadic (scholarly range; not a dated autograph)";
const LATER_PERIOD = "Later Upanishad named in the Muktika list; original text is not stored here";

function u(
  id: string,
  name: string,
  sanskrit: string,
  veda: VedaAffiliation,
  kind: UpanishadKind,
  theme: string,
  traditionalExtent: string,
  period = kind === "mukhya" ? MUKHYA_PERIOD : LATER_PERIOD,
  relatedHref?: string
): UpanishadEntry {
  return { id, name, sanskrit, veda, kind, period, theme, traditionalExtent, relatedHref };
}

export const UPANISHADS: UpanishadEntry[] = [
  u(
    "isha-upanishad",
    "Isha Upanishad",
    "ईशोपनिषद्",
    "Shukla Yajurveda",
    "mukhya",
    "The Lord inhabits all this; act without clinging",
    "18 mantras; Vajasaneyi Samhita adhyaya 40"
  ),
  u(
    "kena-upanishad",
    "Kena Upanishad",
    "केनोपनिषद्",
    "Samaveda",
    "mukhya",
    "By whom mind and speech move; Brahman is not an object of the senses",
    "4 khandas"
  ),
  u(
    "katha-upanishad",
    "Katha Upanishad",
    "कठोपनिषद्",
    "Krishna Yajurveda",
    "mukhya",
    "Nachiketa and Yama; the chariot of the self; two paths",
    "2 adhyayas, 3 vallis"
  ),
  u(
    "prashna-upanishad",
    "Prashna Upanishad",
    "प्रश्नोपनिषद्",
    "Atharvaveda",
    "mukhya",
    "Six questions on prana, worlds, and the person in sleep",
    "6 prashnas"
  ),
  u(
    "mundaka-upanishad",
    "Mundaka Upanishad",
    "मुण्डकोपनिषद्",
    "Atharvaveda",
    "mukhya",
    "Para and apara vidya; two birds on one tree",
    "3 mundakas"
  ),
  u(
    "mandukya-upanishad",
    "Mandukya Upanishad",
    "माण्डूक्योपनिषद्",
    "Atharvaveda",
    "mukhya",
    "AUM and the four states of the self, including turiya",
    "12 mantras"
  ),
  u(
    "taittiriya-upanishad",
    "Taittiriya Upanishad",
    "तैत्तिरीयोपनिषद्",
    "Krishna Yajurveda",
    "mukhya",
    "Shiksha, five sheaths, and Bhrigu’s inquiry into Brahman as ananda",
    "3 vallis: Shiksha, Brahmananda, Bhrigu"
  ),
  u(
    "aitareya-upanishad",
    "Aitareya Upanishad",
    "ऐतरेयोपनिषद्",
    "Rigveda",
    "mukhya",
    "Creation from the self; ‘prajnanam brahma’",
    "3 adhyayas"
  ),
  u(
    "chandogya-upanishad",
    "Chandogya Upanishad",
    "छान्दोग्योपनिषद्",
    "Samaveda",
    "mukhya",
    "Uddalaka and Svetaketu; ‘tat tvam asi’; udgitha of the Sama",
    "8 prapathakas"
  ),
  u(
    "brihadaranyaka-upanishad",
    "Brihadaranyaka Upanishad",
    "बृहदारण्यकोपनिषद्",
    "Shukla Yajurveda",
    "mukhya",
    "Yajnavalkya’s debates; neti neti; ‘aham brahmasmi’",
    "6 adhyayas in the Madhyandina recension"
  ),
  u(
    "brahma-upanishad",
    "Brahma Upanishad",
    "ब्रह्मोपनिषद्",
    "Krishna Yajurveda",
    "sannyasa",
    "The four places of the purusha in the body and the sannyasin’s fire",
    "Short later prose Upanishad"
  ),
  u(
    "kaivalya-upanishad",
    "Kaivalya Upanishad",
    "कैवल्योपनिषद्",
    "Krishna Yajurveda",
    "shaiva",
    "Kaivalya through knowledge of Shiva as the one self",
    "About 26 verses in common prints"
  ),
  u(
    "jabala-upanishad",
    "Jabala Upanishad",
    "जाबालोपनिषद्",
    "Shukla Yajurveda",
    "sannyasa",
    "Avimukta at Kashi and the legitimacy of sannyasa",
    "Short dialogue Upanishad"
  ),
  u(
    "shvetashvatara-upanishad",
    "Shvetashvatara Upanishad",
    "श्वेताश्वतरोपनिषद्",
    "Krishna Yajurveda",
    "shaiva",
    "Rudra-Shiva, yoga, and the one hidden in all beings (often grouped with the principal set)",
    "6 adhyayas"
  ),
  u(
    "hamsa-upanishad",
    "Hamsa Upanishad",
    "हंसोपनिषद्",
    "Shukla Yajurveda",
    "yoga",
    "Hamsa as the inner breath-mantra",
    "Short yoga Upanishad"
  ),
  u(
    "aruneya-upanishad",
    "Aruneya Upanishad",
    "आरुणेयोपनिषद्",
    "Samaveda",
    "sannyasa",
    "Aruni asks Prajapati about the paramahamsa’s way",
    "Short sannyasa Upanishad"
  ),
  u(
    "garbha-upanishad",
    "Garbha Upanishad",
    "गर्भोपनिषद्",
    "Krishna Yajurveda",
    "samanya",
    "The body as a womb of five elements and the monthly growth of the embryo",
    "Short anatomical teaching"
  ),
  u(
    "narayana-upanishad",
    "Narayana Upanishad",
    "नारायणोपनिषद्",
    "Krishna Yajurveda",
    "vaishnava",
    "Narayana as the source of gods and the Narayana mantra",
    "Short Vaishnava Upanishad"
  ),
  u(
    "paramahamsa-upanishad",
    "Paramahamsa Upanishad",
    "परमहंसोपनिषद्",
    "Shukla Yajurveda",
    "sannyasa",
    "Marks of the paramahamsa who has dropped ritual signs",
    "Short sannyasa Upanishad"
  ),
  u(
    "amritabindu-upanishad",
    "Amritabindu Upanishad",
    "अमृतबिन्दूपनिषद्",
    "Krishna Yajurveda",
    "yoga",
    "Mind alone is the cause of bondage and liberation",
    "About 22 verses in common prints"
  ),
  u(
    "amritanada-upanishad",
    "Amritanada Upanishad",
    "अमृतनादोपनिषद्",
    "Krishna Yajurveda",
    "yoga",
    "Six-limbed yoga and the inner pranava",
    "Short yoga Upanishad"
  ),
  u(
    "atharvashiras-upanishad",
    "Atharvashiras Upanishad",
    "अथर्वशिरउपनिषद्",
    "Atharvaveda",
    "shaiva",
    "Rudra identified with the directions, the breaths, and Brahman",
    "Atharvan Shaiva Upanishad"
  ),
  u(
    "atharvashikha-upanishad",
    "Atharvashikha Upanishad",
    "अथर्वशिखोपनिषद्",
    "Atharvaveda",
    "shaiva",
    "Meditation on the four quarter-syllables of AUM",
    "Short Atharvan Upanishad"
  ),
  u(
    "maitrayani-upanishad",
    "Maitrayani Upanishad",
    "मैत्रायण्युपनिषद्",
    "Samaveda",
    "samanya",
    "King Brihadratha and the restless mind; often counted among the older set",
    "Several prapathakas; recensions differ"
  ),
  u(
    "kaushitaki-upanishad",
    "Kaushitaki Upanishad",
    "कौषीतकिउपनिषद्",
    "Rigveda",
    "samanya",
    "Brahman as prana; the path after death; often counted among the older set",
    "4 adhyayas"
  ),
  u(
    "brihajjabala-upanishad",
    "Brihajjabala Upanishad",
    "बृहज्जाबालोपनिषद्",
    "Atharvaveda",
    "shaiva",
    "Vibhuti, rudraksha, and Shaiva observance",
    "Later Atharvan Shaiva Upanishad"
  ),
  u(
    "nrisimhatapani-upanishad",
    "Nrisimhatapani Upanishad",
    "नृसिंहतापनीयोपनिषद्",
    "Atharvaveda",
    "vaishnava",
    "Mantra and vidya of Narasimha, in purva and uttara tapaniya",
    "Two tapaniya sections"
  ),
  u(
    "kalagnirudra-upanishad",
    "Kalagnirudra Upanishad",
    "कालाग्निरुद्रोपनिषद्",
    "Krishna Yajurveda",
    "shaiva",
    "Tripundra and the meaning of the three lines",
    "Short Shaiva Upanishad"
  ),
  u(
    "maitreyi-upanishad",
    "Maitreyi Upanishad",
    "मैत्रेय्युपनिषद्",
    "Samaveda",
    "sannyasa",
    "Maitreyi’s dialogue on the sannyasin’s knowledge (distinct from Brihadaranyaka’s Maitreyi brahmana)",
    "Short sannyasa Upanishad"
  ),
  u(
    "subala-upanishad",
    "Subala Upanishad",
    "सुबालोपनिषद्",
    "Shukla Yajurveda",
    "vaishnava",
    "Cosmic dissolution and Narayana as the remainder",
    "16 khandas in common prints"
  ),
  u(
    "kshurika-upanishad",
    "Kshurika Upanishad",
    "क्षुरिकोपनिषद्",
    "Krishna Yajurveda",
    "yoga",
    "The ‘razor’ of yoga that cuts the knot of ignorance",
    "Short yoga Upanishad"
  ),
  u(
    "mantrika-upanishad",
    "Mantrika Upanishad",
    "मन्त्रिकोपनिषद्",
    "Shukla Yajurveda",
    "samanya",
    "The person of the mantra and the inner controller",
    "Short later Upanishad"
  ),
  u(
    "sarvasara-upanishad",
    "Sarvasara Upanishad",
    "सर्वसारोपनिषद्",
    "Krishna Yajurveda",
    "samanya",
    "Definitions of jiva, ishvara, and the five koshas",
    "Short Advaita glossary Upanishad"
  ),
  u(
    "niralamba-upanishad",
    "Niralamba Upanishad",
    "निरालम्बोपनिषद्",
    "Shukla Yajurveda",
    "samanya",
    "Brahman without a support; who the true brahmana is",
    "Short Advaita Upanishad"
  ),
  u(
    "shukarahasya-upanishad",
    "Shukarahasya Upanishad",
    "शुकरहस्योपनिषद्",
    "Krishna Yajurveda",
    "samanya",
    "Shiva teaches Shuka the mahavakya as a secret",
    "Short Advaita Upanishad"
  ),
  u(
    "vajrasuchi-upanishad",
    "Vajrasuchi Upanishad",
    "वज्रसूच्युपनिषद्",
    "Samaveda",
    "samanya",
    "Who is a brahmana: birth, karma, or knowledge of Brahman",
    "Short verse Upanishad"
  ),
  u(
    "tejobindu-upanishad",
    "Tejobindu Upanishad",
    "तेजोबिन्दूपनिषद्",
    "Krishna Yajurveda",
    "yoga",
    "The bindu of light and the yoga of mind’s dissolution",
    "Later yoga Upanishad, several adhyayas in some prints"
  ),
  u(
    "nadabindu-upanishad",
    "Nadabindu Upanishad",
    "नादबिन्दूपनिषद्",
    "Rigveda",
    "yoga",
    "Inner sound (nada) as the path of yoga",
    "Short yoga Upanishad"
  ),
  u(
    "dhyanabindu-upanishad",
    "Dhyanabindu Upanishad",
    "ध्यानबिन्दूपनिषद्",
    "Krishna Yajurveda",
    "yoga",
    "Meditation on the pranava and the lotus of the heart",
    "Yoga Upanishad"
  ),
  u(
    "brahmavidya-upanishad",
    "Brahmavidya Upanishad",
    "ब्रह्मविद्योपनिषद्",
    "Krishna Yajurveda",
    "yoga",
    "The syllable AUM and the channels of prana",
    "Short yoga Upanishad"
  ),
  u(
    "yogatattva-upanishad",
    "Yogatattva Upanishad",
    "योगतत्त्वोपनिषद्",
    "Krishna Yajurveda",
    "yoga",
    "Mantra, laya, hatha, and raja yoga as four kinds",
    "Yoga Upanishad"
  ),
  u(
    "atmabodha-upanishad",
    "Atmabodha Upanishad",
    "आत्मबोधोपनिषद्",
    "Rigveda",
    "samanya",
    "Knowledge of the self as Narayana (not Shankara’s independent Atmabodha poem)",
    "Short Upanishad"
  ),
  u(
    "naradaparivrajaka-upanishad",
    "Naradaparivrajaka Upanishad",
    "नारदपरिव्राजकोपनिषद्",
    "Atharvaveda",
    "sannyasa",
    "Narada on the grades of sannyasa",
    "Longer sannyasa Upanishad, several upadeshas"
  ),
  u(
    "trishikhibrahmana-upanishad",
    "Trishikhibrahmana Upanishad",
    "त्रिशिखिब्राह्मणोपनिषद्",
    "Shukla Yajurveda",
    "yoga",
    "A three-tufted brahmana’s questions on yoga and the body",
    "Yoga Upanishad in two sections"
  ),
  u(
    "sita-upanishad",
    "Sita Upanishad",
    "सीतोपनिषद्",
    "Atharvaveda",
    "shakta",
    "Sita as primal prakriti and the three forms of Lakshmi",
    "Short Shakta-Vaishnava Upanishad"
  ),
  u(
    "yogachudamani-upanishad",
    "Yogachudamani Upanishad",
    "योगचूडामण्युपनिषद्",
    "Samaveda",
    "yoga",
    "Kundalini, chakras, and the crest-jewel of yoga",
    "Yoga Upanishad"
  ),
  u(
    "nirvana-upanishad",
    "Nirvana Upanishad",
    "निर्वाणोपनिषद्",
    "Rigveda",
    "sannyasa",
    "The avadhuta’s nirvana beyond caste and rite",
    "Short sannyasa Upanishad"
  ),
  u(
    "mandalabrahmana-upanishad",
    "Mandalabrahmana Upanishad",
    "मण्डलब्राह्मणोपनिषद्",
    "Shukla Yajurveda",
    "yoga",
    "Yajnavalkya on raja yoga and the inner mandala",
    "Yoga Upanishad"
  ),
  u(
    "dakshinamurti-upanishad",
    "Dakshinamurti Upanishad",
    "दक्षिणामूर्त्युपनिषद्",
    "Krishna Yajurveda",
    "shaiva",
    "Dakshinamurti as the silent teacher facing south",
    "Short Shaiva Upanishad"
  ),
  u(
    "sharabha-upanishad",
    "Sharabha Upanishad",
    "शरभोपनिषद्",
    "Atharvaveda",
    "shaiva",
    "Shiva as Sharabha, beyond Narasimha’s fury",
    "Short Shaiva Upanishad"
  ),
  u(
    "skanda-upanishad",
    "Skanda Upanishad",
    "स्कन्दोपनिषद्",
    "Krishna Yajurveda",
    "shaiva",
    "Skanda’s teaching of Shiva-Vishnu non-difference",
    "Short Shaiva Upanishad"
  ),
  u(
    "tripadvibhuti-upanishad",
    "Tripadvibhuti Upanishad",
    "त्रिपद्विभूतिमहानारायणोपनिषद्",
    "Atharvaveda",
    "vaishnava",
    "The three-footed glory of Maha-Narayana (Muktika often prints this with the next title as one work)",
    "Vaishnava Upanishad; listed separately from Mahanarayana here"
  ),
  u(
    "mahanarayana-upanishad",
    "Mahanarayana Upanishad",
    "महानारायणोपनिषद्",
    "Atharvaveda",
    "vaishnava",
    "Narayana, the Purusha hymn, and a large Atharvan appendix of mantras (Taittiriya Aranyaka 10 is a different, older namesake)",
    "Longer Atharvan compilation; catalog name only"
  ),
  u(
    "advayataraka-upanishad",
    "Advayataraka Upanishad",
    "अद्वयतारकोपनिषद्",
    "Shukla Yajurveda",
    "yoga",
    "The taraka of non-duality and the inner guru",
    "Short yoga Upanishad"
  ),
  u(
    "ramarahasya-upanishad",
    "Ramarahasya Upanishad",
    "रामरहस्योपनिषद्",
    "Atharvaveda",
    "vaishnava",
    "Hanuman receives the secret of Rama-mantras",
    "Vaishnava Upanishad"
  ),
  u(
    "ramatapani-upanishad",
    "Ramatapani Upanishad",
    "रामतापनीयोपनिषद्",
    "Atharvaveda",
    "vaishnava",
    "Rama mantra in purva and uttara tapaniya",
    "Two tapaniya sections"
  ),
  u(
    "vasudeva-upanishad",
    "Vasudeva Upanishad",
    "वासुदेवोपनिषद्",
    "Samaveda",
    "vaishnava",
    "Urdhvapundra and Vasudeva as the self",
    "Short Vaishnava Upanishad"
  ),
  u(
    "mudgala-upanishad",
    "Mudgala Upanishad",
    "मुद्गलोपनिषद्",
    "Rigveda",
    "vaishnava",
    "A reading of the Purusha hymn as Vasudeva’s manifestation",
    "Short Rigvedic Upanishad"
  ),
  u(
    "shandilya-upanishad",
    "Shandilya Upanishad",
    "शाण्डिल्योपनिषद्",
    "Atharvaveda",
    "yoga",
    "Ashtanga yoga as taught to Shandilya",
    "Yoga Upanishad"
  ),
  u(
    "paingala-upanishad",
    "Paingala Upanishad",
    "पैङ्गलोपनिषद्",
    "Shukla Yajurveda",
    "samanya",
    "Yajnavalkya teaches Paingala the mahavakyas and the four bodies",
    "Advaita Upanishad"
  ),
  u(
    "bhikshuka-upanishad",
    "Bhikshuka Upanishad",
    "भिक्षुकोपनिषद्",
    "Shukla Yajurveda",
    "sannyasa",
    "Four kinds of mendicants, from kutichaka to paramahamsa",
    "Short sannyasa Upanishad"
  ),
  u(
    "maha-upanishad",
    "Maha Upanishad",
    "महोपनिषद्",
    "Samaveda",
    "vaishnava",
    "Narayana as the One before creation; ‘vasudhaiva kutumbakam’ appears in later chapters of some prints",
    "Longer later Upanishad; recensions differ"
  ),
  u(
    "shariraka-upanishad",
    "Shariraka Upanishad",
    "शारीरकोपनिषद्",
    "Krishna Yajurveda",
    "samanya",
    "The body, the three gunas, and the inner organs",
    "Short anatomical Upanishad"
  ),
  u(
    "yogashikha-upanishad",
    "Yogashikha Upanishad",
    "योगशिखोपनिषद्",
    "Krishna Yajurveda",
    "yoga",
    "The crest of yoga: kundalini, nada, and jivanmukti",
    "Yoga Upanishad, several adhyayas in some prints"
  ),
  u(
    "turiyatita-upanishad",
    "Turiyatita Upanishad",
    "तुरीयातीतोपनिषद्",
    "Shukla Yajurveda",
    "sannyasa",
    "The avadhuta beyond turiya",
    "Short sannyasa Upanishad"
  ),
  u(
    "sannyasa-upanishad",
    "Sannyasa Upanishad",
    "संन्यासोपनिषद्",
    "Samaveda",
    "sannyasa",
    "Rules and inner meaning of sannyasa",
    "Sannyasa Upanishad"
  ),
  u(
    "paramahamsaparivrajaka-upanishad",
    "Paramahamsaparivrajaka Upanishad",
    "परमहंसपरिव्राजकोपनिषद्",
    "Atharvaveda",
    "sannyasa",
    "The wandering paramahamsa beyond all ashramas",
    "Sannyasa Upanishad"
  ),
  u(
    "akshamalika-upanishad",
    "Akshamalika Upanishad",
    "अक्षमालिकोपनिषद्",
    "Rigveda",
    "shaiva",
    "The rosary of aksha beads and the letters of the mantra",
    "Short Shaiva Upanishad"
  ),
  u(
    "avyakta-upanishad",
    "Avyakta Upanishad",
    "अव्यक्तोपनिषद्",
    "Samaveda",
    "vaishnava",
    "The unmanifest and Narasimha’s appearance",
    "Short Vaishnava Upanishad"
  ),
  u(
    "ekakshara-upanishad",
    "Ekakshara Upanishad",
    "एकाक्षरोपनिषद्",
    "Krishna Yajurveda",
    "samanya",
    "Meditation on the single syllable OM",
    "Short Upanishad"
  ),
  u(
    "annapurna-upanishad",
    "Annapurna Upanishad",
    "अन्नपूर्णोपनिषद्",
    "Atharvaveda",
    "shakta",
    "Ribhu and Nidagha; Annapurna and the knowledge that ends hunger",
    "Longer later Upanishad"
  ),
  u(
    "surya-upanishad",
    "Surya Upanishad",
    "सूर्योपनिषद्",
    "Atharvaveda",
    "samanya",
    "Surya as the self of all and the Gayatri of the sun",
    "Short Atharvan Upanishad"
  ),
  u(
    "akshi-upanishad",
    "Akshi Upanishad",
    "अक्ष्युपनिषद्",
    "Krishna Yajurveda",
    "samanya",
    "Sankara’s teaching to the sage through the ‘eye’ of knowledge",
    "Two khandas in common prints"
  ),
  u(
    "adhyatma-upanishad",
    "Adhyatma Upanishad",
    "अध्यात्मोपनिषद्",
    "Shukla Yajurveda",
    "samanya",
    "The inner self, waking-dream-sleep, and the jivanmukta",
    "Short Advaita Upanishad"
  ),
  u(
    "kundika-upanishad",
    "Kundika Upanishad",
    "कुण्डिकोपनिषद्",
    "Samaveda",
    "sannyasa",
    "The sannyasin’s water-pot as a sign, then its inner meaning",
    "Sannyasa Upanishad"
  ),
  u(
    "savitri-upanishad",
    "Savitri Upanishad",
    "सावित्युपनिषद्",
    "Samaveda",
    "samanya",
    "Savitri as the Gayatri and as a goddess of impulse",
    "Short Upanishad"
  ),
  u(
    "atma-upanishad",
    "Atma Upanishad",
    "आत्मोपनिषद्",
    "Atharvaveda",
    "samanya",
    "Three selves: outer body, inner person, and the highest atman",
    "Short Atharvan Upanishad"
  ),
  u(
    "pashupatabrahma-upanishad",
    "Pashupatabrahma Upanishad",
    "पशुपतिब्रह्मोपनिषद्",
    "Atharvaveda",
    "shaiva",
    "Pashupata brahmacharya and the hamsa of the breath",
    "Shaiva Upanishad in two khandas"
  ),
  u(
    "parabrahma-upanishad",
    "Parabrahma Upanishad",
    "परब्रह्मोपनिषद्",
    "Atharvaveda",
    "sannyasa",
    "The sannyasin who lives as Parabrahman, without the sacred thread",
    "Sannyasa Upanishad"
  ),
  u(
    "avadhuta-upanishad",
    "Avadhuta Upanishad",
    "अवधूतोपनिषद्",
    "Krishna Yajurveda",
    "sannyasa",
    "Dattatreya on the avadhuta who has shaken off all bonds",
    "Sannyasa Upanishad"
  ),
  u(
    "tripuratapini-upanishad",
    "Tripuratapini Upanishad",
    "त्रिपुरातापिनीउपनिषद्",
    "Atharvaveda",
    "shakta",
    "Tripura’s vidya, Sri Chakra, and tapaniya meditation",
    "Shakta Upanishad in five sections in some prints"
  ),
  u(
    "devi-upanishad",
    "Devi Upanishad",
    "देव्युपनिषद्",
    "Atharvaveda",
    "shakta",
    "The gods ask Devi who she is; she answers as all powers",
    "Short Atharvan Devi Upanishad"
  ),
  u(
    "tripura-upanishad",
    "Tripura Upanishad",
    "त्रिपुरोपनिषद्",
    "Rigveda",
    "shakta",
    "Sixteen verses on Tripura and the Sri Vidya",
    "Short Shakta Upanishad"
  ),
  u(
    "katharudra-upanishad",
    "Katharudra Upanishad",
    "कठरुद्रोपनिषद्",
    "Krishna Yajurveda",
    "shaiva",
    "Rudra’s teaching of sannyasa and the self (the missing Muktika title; not a second Katha Upanishad)",
    "Shaiva-sannyasa Upanishad"
  ),
  u(
    "bhavana-upanishad",
    "Bhavana Upanishad",
    "भावनोपनिषद्",
    "Atharvaveda",
    "shakta",
    "The body as Sri Chakra through bhavana (contemplation)",
    "Short Shakta Upanishad"
  ),
  u(
    "rudrahridaya-upanishad",
    "Rudrahridaya Upanishad",
    "रुद्रहृदयोपनिषद्",
    "Krishna Yajurveda",
    "shaiva",
    "Rudra, Uma, and Vishnu as one heart",
    "Short Shaiva Upanishad"
  ),
  u(
    "yogakundalini-upanishad",
    "Yogakundalini Upanishad",
    "योगकुण्डलिन्युपनिषद्",
    "Krishna Yajurveda",
    "yoga",
    "Kundalini, khechari, and the breaking of the three granthis",
    "Yoga Upanishad in three adhyayas in common prints"
  ),
  u(
    "bhasma-upanishad",
    "Bhasma Upanishad",
    "भस्मजाबालोपनिषद्",
    "Atharvaveda",
    "shaiva",
    "Jabala on the wearing of bhasma (Bhasmajabala)",
    "Short Shaiva Upanishad"
  ),
  u(
    "rudraksha-upanishad",
    "Rudraksha Upanishad",
    "रुद्राक्षोपनिषद्",
    "Samaveda",
    "shaiva",
    "The origin and rules of rudraksha beads",
    "Short Shaiva Upanishad"
  ),
  u(
    "ganapati-upanishad",
    "Ganapati Upanishad",
    "गणपत्यथर्वशीर्षम्",
    "Atharvaveda",
    "samanya",
    "Ganesha as Brahman; the same Atharvan recitation stored on this site as Ganapati Atharvashirsha",
    "The Dagdusheth booklet path already stored for recitation",
    LATER_PERIOD,
    "/recite/ganapati-atharvashirsha"
  ),
  u(
    "darshana-upanishad",
    "Darshana Upanishad",
    "दर्शनोपनिषद्",
    "Samaveda",
    "yoga",
    "Dattatreya teaches ashtanga yoga as a darshana",
    "Yoga Upanishad in ten sections"
  ),
  u(
    "tarasaara-upanishad",
    "Tarasaara Upanishad",
    "तारसारोपनिषद्",
    "Shukla Yajurveda",
    "vaishnava",
    "The taraka mantra of Rama as the essence of the pranava",
    "Short Vaishnava Upanishad"
  ),
  u(
    "mahavakya-upanishad",
    "Mahavakya Upanishad",
    "महावाक्योपनिषद्",
    "Atharvaveda",
    "samanya",
    "Hamsa and the mahavakya as a path of knowledge",
    "Short Advaita Upanishad"
  ),
  u(
    "panchabrahma-upanishad",
    "Panchabrahma Upanishad",
    "पञ्चब्रह्मोपनिषद्",
    "Krishna Yajurveda",
    "shaiva",
    "Five faces of Shiva (Sadyojata through Ishana) as five Brahmas",
    "Short Shaiva Upanishad"
  ),
  u(
    "pranagnihotra-upanishad",
    "Pranagnihotra Upanishad",
    "प्राणाग्निहोत्रोपनिषद्",
    "Krishna Yajurveda",
    "samanya",
    "The fire-offering performed in the breaths of the body",
    "Short Upanishad"
  ),
  u(
    "gopalatapani-upanishad",
    "Gopalatapani Upanishad",
    "गोपालतापिनीउपनिषद्",
    "Atharvaveda",
    "vaishnava",
    "Gopala-Krishna mantra in purva and uttara tapaniya",
    "Two tapaniya sections"
  ),
  u(
    "krishna-upanishad",
    "Krishna Upanishad",
    "कृष्णोपनिषद्",
    "Atharvaveda",
    "vaishnava",
    "The gods become the people of Vraja around Krishna",
    "Short Vaishnava Upanishad"
  ),
  u(
    "yajnavalkya-upanishad",
    "Yajnavalkya Upanishad",
    "याज्ञवल्क्योपनिषद्",
    "Shukla Yajurveda",
    "sannyasa",
    "Yajnavalkya on when and how to take sannyasa",
    "Sannyasa Upanishad"
  ),
  u(
    "varaha-upanishad",
    "Varaha Upanishad",
    "वराहोपनिषद्",
    "Krishna Yajurveda",
    "vaishnava",
    "Varaha teaches Ribhu the tattvas and jivanmukti",
    "Later Upanishad in several adhyayas"
  ),
  u(
    "shatyayani-upanishad",
    "Shatyayani Upanishad",
    "शाट्यायनीयोपनिषद्",
    "Shukla Yajurveda",
    "sannyasa",
    "The Shatyayani teaching on the sannyasin and the sacred thread",
    "Sannyasa Upanishad"
  ),
  u(
    "hayagriva-upanishad",
    "Hayagriva Upanishad",
    "हयग्रीवोपनिषद्",
    "Atharvaveda",
    "vaishnava",
    "Hayagriva mantra for knowledge",
    "Short Vaishnava Upanishad"
  ),
  u(
    "dattatreya-upanishad",
    "Dattatreya Upanishad",
    "दत्तात्रेयोपनिषद्",
    "Atharvaveda",
    "vaishnava",
    "Datta as the avadhuta and the three-syllable mantra",
    "Short Upanishad"
  ),
  u(
    "garuda-upanishad",
    "Garuda Upanishad",
    "गरुडोपनिषद्",
    "Atharvaveda",
    "vaishnava",
    "Garuda-mantra against poison and fear",
    "Short Atharvan Upanishad"
  ),
  u(
    "kalisantara-upanishad",
    "Kalisantara Upanishad",
    "कलिसन्तरणोपनिषद्",
    "Krishna Yajurveda",
    "vaishnava",
    "The sixteen-name Hare Krishna mantra as a crossing of Kali",
    "Very short Vaishnava Upanishad"
  ),
  u(
    "jabali-upanishad",
    "Jabali Upanishad",
    "जाबाल्युपनिषद्",
    "Samaveda",
    "shaiva",
    "Jabali on Pashupata vrata and the ashes",
    "Short Shaiva Upanishad"
  ),
  u(
    "saubhagyalakshmi-upanishad",
    "Saubhagyalakshmi Upanishad",
    "सौभाग्यलक्ष्म्युपनिषद्",
    "Rigveda",
    "shakta",
    "Lakshmi’s saubhagya, Sri Vidya, and the inner lotus",
    "Shakta Upanishad"
  ),
  u(
    "sarasvatirahasya-upanishad",
    "Sarasvatirahasya Upanishad",
    "सरस्वतीरहस्योपनिषद्",
    "Krishna Yajurveda",
    "shakta",
    "The secret of Sarasvati as speech and as Brahman",
    "Shakta Upanishad"
  ),
  u(
    "bahvricha-upanishad",
    "Bahvricha Upanishad",
    "बह्वृचोपनिषद्",
    "Rigveda",
    "shakta",
    "Devi as the Self of the many-versed (Bahvricha) recension",
    "Short Rigvedic Shakta Upanishad"
  ),
  u(
    "muktika-upanishad",
    "Muktika Upanishad",
    "मुक्तिकोपनिषद्",
    "Shukla Yajurveda",
    "index",
    "Rama lists 108 Upanishads to Hanuman; this name-map follows that list",
    "Two khandas; the index of this catalog"
  ),
];

export function getUpanishadById(id: string): UpanishadEntry | undefined {
  return UPANISHADS.find((item) => item.id === id);
}

export const MUKHYA_UPANISHAD_IDS = [
  "isha-upanishad",
  "kena-upanishad",
  "katha-upanishad",
  "prashna-upanishad",
  "mundaka-upanishad",
  "mandukya-upanishad",
  "taittiriya-upanishad",
  "aitareya-upanishad",
  "chandogya-upanishad",
  "brihadaranyaka-upanishad",
] as const;
