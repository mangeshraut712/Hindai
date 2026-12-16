# Hind AI user flow coverage

Run `npm run test:flows`. The pinned Tester Army SDK is `e2e@0.26.1`, its browser engine is `@e2e-dev/web@0.17.2`, and Playwright is pinned to the engine's supported 1.65.1 version. Node 24.8+ is required. The runner starts and stops its own Next development server on port 3112. Override `HINDAI_E2E_PORT`, or set `HINDAI_E2E_URL` to reuse a server you own. Telemetry is disabled by the command. No model credentials are needed; these tests use the framework's exact browser and screen assertions.

`npm run build:pages && npm run test:flows:static` verifies the shipped static export with its `/Hindai` base path. The runner owns and stops a small local export server.

`npm run test:e2e` retains the existing broader Playwright suite. New Tester Army tests add meaningful state assertions rather than replacing that suite. Each attempt has isolated browser state. `.e2e/report.json`, `.e2e/summary.md`, and failure screenshots/traces are local ignored artifacts.

| Flow                                                         | Test                                   | Boundary                                                                        |
| ------------------------------------------------------------ | -------------------------------------- | ------------------------------------------------------------------------------- |
| Search a scripture, open result, empty results, recover      | library search                         | Local library and actual navigation                                             |
| Gita chapter/verse selection, previous/next, reload position | Gita chapter and verse; first boundary | Stored chapter/verse data                                                       |
| Complete Hanuman text, English and IAST                      | Hanuman Chalisa                        | 43 actual verse records                                                         |
| Spoken original text, stop, unsupported speech               | Hanuman Chalisa; unsupported playback  | Synthetic speech implementation; no claim about voice quality                   |
| Durga section switching                                      | Durga recitation                       | Selected adhyaya and Sanskrit                                                   |
| Daily chant goal, count, save, reload                        | practice goal                          | Isolated local storage                                                          |
| Study answer, request grounding, failure/retry               | study panel                            | Mocked Worker HTTP; live inference unverified                                   |
| Selected chapter, chosen answer language, OCR caveat         | selected Satyanarayan                  | English chapter 2, mocked Worker                                                |
| Pilgrimage map selection opens matching place                | pilgrimage selection                   | Ashtavinayak place route                                                        |
| Book contents, page jump and direct reload                   | pothi reader                           | Shivlilamrit folio routes                                                       |
| Panchanga tomorrow/back                                      | calendar                               | Local calendar computations                                                     |
| Quiz answer/results/restart                                  | local quiz                             | Five stored questions                                                           |
| Sanskrit transliteration and clear                           | Sanskrit transliteration               | Local tools; associated input label                                             |
| Public surface coverage                                      | surfaces.e2e.ts route matrix           | All 39 top-level public route shells; content/title/home path, not every detail |
| Legacy scripture bookmark                                    | Devi Mahatmyam alias                   | Semantic title, canonical URL, Continue navigation to Durga, and library return |
| Unknown scripture recovery                                   | unknown scripture                      | Local 404 and return link                                                       |
| Mobile navigation, overflow and theme persistence            | mobile navigation and theme            | 375px library/menu route; light/dark screenshots at 375px and 1440px            |

The current Tester Army matrix contains **57 checks: 16 interaction journeys, 39 public route renders, unknown-route recovery, and mobile navigation/theme persistence**.

Existing `e2e/` specs additionally cover dedicated festival, aarti, hymn, tirtha, book, developer-agent, hydration, layout, and responsiveness surfaces. Passing route render checks do not establish every interaction, every language edition, every detail page, full offline caching, live provider behavior, or audible media quality. Extend this manifest alongside new product flows.

Authored by GPT-6.1 Sol / Codex for project implementation. Independent verification is delegated to GPT-6 Luna by the coordinating agent.
