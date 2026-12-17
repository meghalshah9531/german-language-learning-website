# No-AI version, backend: task list

The data build and the local API server. No AI models are used anywhere. Plan: [../PLAN.md](../PLAN.md)

Depends on: [shared backend](../../shared/backend/TASKS.md) (engine, data pipeline, search).

## Setup
- [ ] **NB-1 Project setup**: `package.json` for Node 22+, with scripts `build-data`, `start`, `export` and `test`.
  - Uses only built-in Node modules (`node:http`, `node:sqlite`, `node:zlib`, `node:test`), so no native installs are needed.
  - The download cache and the built database stay out of git.

## Content of this version (written once, not generated at runtime)
- [ ] **NB-2 Hand-written notes for about 200 common words**: usage contexts, 2–3 typical mistakes and a memory tip, in the shared entry format, starting with the `SUGGEST` and `VERB_PREPS` words. I draft them during development and you review them.
- [ ] **NB-3 Longer idiom list**: grows from 70 to about 300 items, tagged by theme (the 10 themes of today's generator) and type (Redewendungen, Sprichwörter, Umgangssprache, Floskeln). It keeps today's fields: `de`, `literal`, `meaning`, `en`, `register`, `theme`, `example`, `exampleEn`.
- [ ] **NB-4 Exercise templates** by part of speech and feature (tense, preposition and case, subordinate clause, polite request, opinion). Each has a hint and picks a model answer from the word's Tatoeba sentences.
- [ ] **NB-5 Entry finisher**: adds NB-2 notes and NB-4 exercises to the shared base entries (SB-12).

## Database
- [ ] **NB-6 SQLite schema and build**
  - tables: `words` (id, headword, pos, gender, level, frequency rank), `forms` (form → word), `entries` (id → JSON), `examples`, `idioms`, `meta` (data version, sources)
  - built by `npm run build-data`

## API server
- [ ] **NB-7 Server** (`server.js`)
  - serves the frontend files and the [API endpoints](../PLAN.md#api-server-mode)
  - gzip compression and cache headers (data files are cached long-term with a version in the name)
  - input length limits and clear JSON error messages
- [ ] **NB-8 Search endpoint**: uses the shared search function (SB-15) over an index kept in memory. Target: under 5 ms per request on your computer.
- [ ] **NB-9 Entry and idiom endpoints**: an entry is read by id, with forms from the engine. Idioms can be filtered by theme and type, with already-seen ones excluded.

## Checking without AI
- [ ] **NB-10 LanguageTool client**
  - uses a local server (`LT_URL`) or the public API (`api.languagetool.org`), with `language=de-DE` and `motherTongue=en`
  - handles timeouts and rate limits
- [ ] **NB-11 Error mapping**: LanguageTool's rule categories are mapped to today's categories (Wortstellung, Kasus, Artikel, Adjektivendung, Präposition, Verbform, Konjugation, Rechtschreibung, Großschreibung, Zeichensetzung, Wortwahl, Stil). The corrected text is built from the suggestions, and LanguageTool's German messages become `explanation`.
- [ ] **NB-12 Verdict and target-word check**
  - no errors → *richtig*
  - only style or punctuation issues → *fast richtig*
  - anything else → *falsch*
  - Also checks that the target word appears in any form, using SB-8. If it doesn't, the learner is told so.
- [ ] **NB-13 Simplified field-model analyser** (shared JS, so static mode can use it too)
  - splits the text into clauses at commas, conjunctions and relative pronouns
  - finds the finite verb and the rest of the verb complex using the form index
  - fills Vorfeld, linke Klammer, Mittelfeld, rechte Klammer and Nachfeld
- [ ] **NB-14 Analyse endpoint**: combines NB-10 to NB-13 into today's Satz-Check response shape, plus a tip chosen from a rule-to-tip table.

## Static export
- [ ] **NB-15 Static export** (`npm run export`)
  - writes the frontend plus `data/index.json`, `data/entries/<letter>.json`, `data/idioms.json`, `data/credits.json` and `config.json` with `{ mode: "static" }`
  - the result runs on any static host
- [ ] **NB-16 GitHub Pages workflow**: builds the data and deploys the static export on push. It only runs once you turn on Pages.

## Tests
- [ ] **NB-17 Unit tests**: content files (NB-2 to NB-4), error mapping, verdicts, field-model analyser (about 50 test sentences, including the 5 Satz-Check examples).
- [ ] **NB-18 API tests**: every endpoint, with invalid input and with LanguageTool unavailable.
- [ ] **NB-19 Speed tests**: search and entry response times. Grammar check is measured with a LanguageTool stand-in.
