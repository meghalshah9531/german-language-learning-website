# No-AI version, backend: task list

The data build and the local API server. No AI models are used anywhere. Plan: [../PLAN.md](../PLAN.md)

Depends on: [shared backend](../../shared/backend/TASKS.md) (engine, data pipeline, search).

## Setup
- [x] **NB-1 Project setup**: `package.json` for Node 22+, with scripts `build-data`, `start`, `export` and `test`.
  - Uses only built-in Node modules (`node:http`, `node:sqlite`, `node:zlib`, `node:test`), so no native installs are needed.
  - The download cache and the built database stay out of git.

## Content of this version (written once, not generated at runtime)
- [ ] **NB-2 Hand-written notes for about 200 common words**: usage contexts, 2–3 typical mistakes and a memory tip, in the shared entry format, starting with the `SUGGEST` and `VERB_PREPS` words. I draft them during development and you review them.
  - *Done differently:* started: hand-written notes for 30 words (the suggested words, plus "sich freuen"). Every other word gets typical mistakes, a tip and exercises derived from its grammar data (`src/finish.js`). More hand-written notes still to come; please review them.
- [x] **NB-3 Longer idiom list**: grows from 70 to about 300 items, tagged by theme (the 10 themes of today's generator) and type (Redewendungen, Sprichwörter, Umgangssprache, Floskeln). It keeps today's fields: `de`, `literal`, `meaning`, `en`, `register`, `theme`, `example`, `exampleEn`.
  - *Done differently:* 305 idioms in total: the 70 daily idioms are unchanged, and 235 new ones (`content/idioms.js`) feed the generator, at least 4 for each theme and kind.
- [x] **NB-4 Exercise templates** by part of speech and feature (tense, preposition and case, subordinate clause, polite request, opinion). Each has a hint and picks a model answer from the word's Tatoeba sentences.
- [x] **NB-5 Entry finisher**: adds NB-2 notes and NB-4 exercises to the shared base entries (SB-12).

## Database
- [x] **NB-6 SQLite schema and build**
  - *Done differently:* tables are `words`, `entries`, `idioms` and `meta`. The form index and search index are JSON files kept in memory, which is faster than SQLite queries.
  - tables: `words` (id, headword, pos, gender, level, frequency rank), `forms` (form → word), `entries` (id → JSON), `examples`, `idioms`, `meta` (data version, sources)
  - built by `npm run build-data`

## API server
- [x] **NB-7 Server** (`server.js`)
  - serves the frontend files and the [API endpoints](../PLAN.md#api-server-mode)
  - gzip compression and cache headers (data files are cached long-term with a version in the name)
  - input length limits and clear JSON error messages
- [x] **NB-8 Search endpoint**: uses the shared search function (SB-15) over an index kept in memory. Target: under 5 ms per request on your computer.
- [x] **NB-9 Entry and idiom endpoints**: an entry is read by id, with forms from the engine. Idioms can be filtered by theme and type, with already-seen ones excluded.

## Checking without AI
- [x] **NB-10 LanguageTool client**
  - uses a local server (`LT_URL`) or the public API (`api.languagetool.org`), with `language=de-DE` and `motherTongue=en`
  - handles timeouts and rate limits
- [x] **NB-11 Error mapping**: LanguageTool's rule categories are mapped to today's categories (Wortstellung, Kasus, Artikel, Adjektivendung, Präposition, Verbform, Konjugation, Rechtschreibung, Großschreibung, Zeichensetzung, Wortwahl, Stil). The corrected text is built from the suggestions, and LanguageTool's German messages become `explanation`.
- [x] **NB-12 Verdict and target-word check**
  - no errors → *richtig*
  - only style or punctuation issues → *fast richtig*
  - anything else → *falsch*
  - Also checks that the target word appears in any form, using SB-8. If it doesn't, the learner is told so.
- [x] **NB-13 Simplified field-model analyser** (shared JS, so static mode can use it too)
  - *Done differently:* the analyser and our own grammar rules are in `shared/backend/src/grammar/`. They catch what LanguageTool misses: verb position (V2, verb-final, after a fronted clause), a missing "sich" and the wrong preposition after a verb.
  - splits the text into clauses at commas, conjunctions and relative pronouns
  - finds the finite verb and the rest of the verb complex using the form index
  - fills Vorfeld, linke Klammer, Mittelfeld, rechte Klammer and Nachfeld
- [x] **NB-14 Analyse endpoint**: combines NB-10 to NB-13 into today's Satz-Check response shape, plus a tip chosen from a rule-to-tip table.

## Static export
- [x] **NB-15 Static export** (`npm run export`)
  - *Done differently:* entries go into 256 hashed files (`data/entries/NNN.json`, about 33 KB compressed each) instead of one file per letter.
  - writes the frontend plus `data/index.json`, `data/entries/<letter>.json`, `data/idioms.json`, `data/credits.json` and `config.json` with `{ mode: "static" }`
  - the result runs on any static host
- [x] **NB-16 GitHub Pages workflow**: builds the data and deploys the static export on push. It only runs once you turn on Pages.
  - *Done differently:* `.github/workflows/pages-no-ai.yml`

## Tests
- [x] **NB-17 Unit tests**: content files (NB-2 to NB-4), error mapping, verdicts, field-model analyser (about 50 test sentences, including the 5 Satz-Check examples).
- [x] **NB-18 API tests**: every endpoint, with invalid input and with LanguageTool unavailable.
- [x] **NB-19 Speed tests**: search and entry response times. Grammar check is measured with a LanguageTool stand-in.
