# Plan: Wortwerkstatt Deutsch, no-AI version

The same dictionary and learning site as the Claude version, but with **no AI models at all**. It runs on your own computer or on free hosting, with no Claude plan, API key or paid service.

- Task lists:
  - [frontend](frontend/TASKS.md)
  - [backend](backend/TASKS.md)
  - shared with the Claude version: [shared frontend](../shared/frontend/TASKS.md), [shared backend](../shared/backend/TASKS.md)
- Related plan: [Claude version](../claude-version/PLAN.md)

## 1. Goals

- **No AI at runtime.** Everything a learner sees comes from built-in data, rules and free open-source tools.
- **Fast.** Search, suggestions and full entries appear in well under a second, because nothing is generated while you wait.
- **Free.** It runs locally with one command, and online on free static hosting. Ongoing cost: **€0**.
- **Same site.** It keeps the same 4 tabs, the same look and the same saved-word data as the Claude version.

## 2. What each feature becomes

| Feature | Claude version | No-AI version | Quality vs Claude |
|---|---|---|---|
| Search, translations, article, IPA | Claude writes them | Wiktionary data, with suggestions as you type | Same, and instant |
| Level (B1, B2 …) | Claude estimates | Estimated from word frequency, shown as "ca. B1" | Rougher |
| Conjugation and declension tables | Claude writes them | Shared engine | Same, and instant |
| German and English definitions | Claude writes them | German Wiktionary (German) and English Wiktionary (English) | Good, but sometimes more technical |
| Example sentences | 7 written by Claude | Real sentence pairs from Tatoeba, headword highlighted, tense label guessed | Real sentences. Some rare words have few or none |
| Prepositions, cases, patterns | Claude writes them | Wiktionary plus the curated verb–preposition list | Good for common words |
| Synonyms, antonyms, word family | Claude writes them | Wiktionary | Good |
| Usage notes, typical mistakes, memory tip | Claude writes them | Hand-written for about 200 common words; the sections are hidden for other words | **Simpler** |
| Exercises | 4 written by Claude | Task templates by word type (tense, preposition, subordinate clause, polite request), with a Tatoeba sentence as the model answer | Good |
| Checking your sentences | Claude grades them | **LanguageTool** (free, open-source grammar checker), plus a check that you used the target word in any form | Finds grammar and spelling errors. **No "more natural" version** |
| Satz-Check | Claude | LanguageTool corrections with explanations, plus a rule-based field-model table marked "vereinfacht" | **Simpler** |
| Idioms of the day and archive | Built-in list | Same, but a longer list | Same |
| "5 neue Ausdrücke" generator | Claude writes new ones | Picks 5 you haven't seen yet from a larger built-in list (about 300 items), filtered by theme and type | Nothing truly new |
| Saved words and review | Claude account storage | Browser storage (IndexedDB), with export and import, including importing from the Claude version | Same, but per device |
| Read-aloud | Claude | The browser's built-in speech (`speechSynthesis`, German voice) | Depends on the voices your system has |
| Dictation | Claude | The browser's speech recognition where it exists (Chrome, Edge, Safari). The button is hidden elsewhere | Chrome and Edge send the audio to their own online service |

## 3. Architecture: frontend and backend are separate

```
┌──────────────────────── Frontend (browser) ────────────────────────┐
│  index.html · shared UI · api client · storage (IndexedDB) · PWA   │
└────────────┬────────────────────────────────────────────┬──────────┘
     server mode (local)                          static mode (free hosting)
             │  HTTP /api/...                             │  fetch data/*.json
┌────────────▼────────────┐                    ┌──────────▼──────────────┐
│ Backend: Node.js server │                    │ Pre-built JSON files    │
│  SQLite word database   │                    │ (exported by backend)   │
│  search · entries       │                    │ search runs in a Web    │
│  grammar check (LT)     │                    │ Worker in the browser;  │
│  field-model analyser   │                    │ grammar check calls the │
└────────────┬────────────┘                    │ public LanguageTool API │
             │                                 └─────────────────────────┘
   LanguageTool: on your computer (free, Java) or the public API (free, rate-limited)
```

- **Frontend:** a static website (plain HTML, CSS and JS modules, no build step). It talks to its data through one **api client** with two modes:
  - **Server mode:** calls the local backend at `/api/...`.
  - **Static mode:** reads pre-built JSON files and runs search and analysis in the browser. It's used automatically when no backend is found (for example on GitHub Pages).
- **Backend:** has two parts.
  - **Data build:** the shared pipeline plus this version's own content. It produces a SQLite database and the static JSON export.
  - **API server:** a small Node.js server (Node 22+, built-in `node:sqlite` and `node:http`, so no native modules or frameworks are needed). It serves search, entries and idioms, and wraps LanguageTool.
- **User data stays in the browser.** The backend stores no accounts or personal data. That keeps it free, private and simple.

### API (server mode)

| Method and path | Returns |
|---|---|
| `GET /api/health` | `{ ok, dataVersion }`, which the frontend uses to detect server mode |
| `GET /api/search?q=…&limit=20` | `[{ id, headword, pos, gender, english, level, matched }]` |
| `GET /api/entry/:id` | `{ entry, forms }` in the [shared entry format](../shared/README.md#the-entry-format-used-by-both-versions) |
| `GET /api/idioms?theme=…&kind=…&exclude=…` | A list of idioms |
| `POST /api/check` `{ target, task, answer }` | `{ verdict, corrected, explanation, explanationEn, targetUsed }`, in the same shape the feedback box uses today |
| `POST /api/analyse` `{ text }` | `{ verdict, corrected, errors[], clauses[], tip }`, in the same shape Satz-Check uses today |

Static mode uses exactly the same response shapes, so the frontend can't tell the difference.

## 4. Data sources (all free)

| Source | Used for | License | Note |
|---|---|---|---|
| English Wiktionary, German entries (kaikki.org extract) | English meanings, part of speech, gender, plural, IPA, synonyms, related words | CC BY-SA | Large download, filtered at build time |
| German Wiktionary (kaikki.org extract) | German definitions | CC BY-SA | |
| [gambolputty/german-nouns](https://github.com/gambolputty/german-nouns) | Noun gender, plural and 4-case tables (about 100,000 nouns) | CC BY-SA 4.0 | Reachable from this session |
| Tatoeba (German and English sentences and links) | Example sentences, exercise model answers | CC BY 2.0 FR | |
| Word-frequency list (for example one built from film subtitles) | Choosing headwords and estimating the level | Checked before use | |
| LanguageTool | Grammar and spelling check | LGPL (software). The public API is free with rate limits | |
| Hand-written content (this project) | Usage notes, mistakes and tips for about 200 words, the extra idioms, exercise templates | Project's own | Drafted once during development and reviewed. Not generated while the site runs |

The site gets a **Quellen** (sources) page with the attribution these licenses require. Data files built from CC BY-SA sources stay under CC BY-SA.

**Network note:** this cloud session currently blocks kaikki.org, downloads.tatoeba.org and api.languagetool.org. When we build the data, you'll either get an approval card to allow them, or you can run the build script on your own computer.

## 5. Running it

**On your computer (server mode)**, Node.js 22 or newer:
```bash
cd no-ai-version/backend && npm install && npm run build-data
```
```bash
npm start
```
Then open `http://localhost:8080`. The server also serves the frontend.

Optional, to keep grammar checking fully offline: run LanguageTool on your computer. It needs Java and is free. Then set `LT_URL=http://localhost:8081`. Without it, the server uses the public LanguageTool API.

**Without Node (static mode):** use the static build from the GitHub Pages workflow, or build it yourself with `npm run export`. Then:
```bash
python3 -m http.server 8000
```
Run that inside the exported folder and open `http://localhost:8000`.

**Free online hosting:** GitHub Pages serves the static build. A GitHub Actions workflow builds and deploys it on every push.
- A free server host isn't recommended. Free tiers usually go to sleep and take a long time to wake up, which defeats the speed goal.
- The site can be installed as an app (PWA) and works offline, except grammar checking.

## 6. Speed targets

- **Suggestions:** update within **16 ms** of each keystroke (static mode, in a Web Worker).
- **Full entry:**
  - within **100 ms** of choosing a word in server mode on your computer
  - within **300 ms** on first open in static mode on a typical connection
  - instant after that
- **Grammar check:** usually under 1 s, depending on LanguageTool.
- **First page load:** under about 1 s on a mid-range phone, with search data under 500 KB compressed.

## 7. Build order

1. **Shared backend:** engine, data pipeline, search (SB-1 to SB-17).
2. **No-AI backend:** own content, database, API server, grammar check, analyser, static export (NB tasks).
3. **Shared frontend:** UI split into modules (SF tasks).
4. **No-AI frontend:** api client, storage, checks, speech, PWA (NF tasks).
5. **Tests**, then the GitHub Pages workflow, then push to this branch.

## 8. Known limits

- Rare words have thinner entries: no usage notes, mistakes or tip, and fewer examples.
- Sentence checking catches grammar and spelling errors, but not "correct but unnatural" German. There's no "more natural" version.
- The field-model table is rule-based and can be wrong for long or unusual sentences. It is labelled as simplified.
- Saved words stay on one device unless you export and import them.
