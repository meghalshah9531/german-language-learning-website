# Shared backend: task list

Logic and data used by both versions. There is no user interface here. Every module is a plain ES module that runs in Node.js and in the browser.

Plans: [Claude version](../../claude-version/PLAN.md) · [no-AI version](../../no-ai-version/PLAN.md)

## Text and matching
- [x] **SB-1 Normalisation module** (`normalize.js`)
  - lowercase, trim and collapse spaces
  - `ä/ae`, `ö/oe`, `ü/ue` and `ß/ss` count as the same letters
  - a leading `der/die/das` and `sich` is ignored
  - keeps today's `slug()` and `wordId()` rules so saved-word IDs stay the same
- [x] **SB-2 Tests for SB-1**, including every headword in the current page's `SUGGEST` and `VERB_PREPS` lists.

## Conjugation and declension engine
- [x] **SB-3 List of strong, mixed, modal and irregular verbs**: about 200 verbs with their principal parts, Konjunktiv II stem, *haben*/*sein*, and vowel change in the 2nd and 3rd person singular. Hand-checked.
  - *Done differently:* no hand list. Strong, mixed and irregular verb forms come from Wiktionary's conjugation tables (3,224 verbs); a small built-in table covers sein, haben, werden, tun, wissen and the modal verbs, and rules cover the rest.
- [x] **SB-4 Verb engine** (`conjugate.js`). It returns the same `forms.verb` object the current page gets from Claude, covering:
  - all 6 persons for Präsens, Präteritum, Perfekt, Plusquamperfekt, Futur I and II, Konjunktiv I and II, and "würde + infinitive"
  - imperative, Partizip I and II, zu-infinitive, and passive sentences
  - separable and inseparable prefixes, with prefixed verbs inheriting from the base verb
  - reflexive verbs with the accusative or dative pronoun
  - spelling rules (*arbeitest*, *tanzt*, *sammle*, *wandre*)
- [x] **SB-5 Noun forms** (`decline.js`): gender, plural, genitive and the 4-case table from the noun data. n-declension is detected from the table.
  - *Done differently:* noun forms live in `forms.js` (no separate `decline.js`); tables come from Wiktionary with the noun CSV as fallback.
- [x] **SB-6 Adjective forms**: comparison by rule plus an exceptions list (*gut, viel, gern, hoch, nah*, umlauts), and the 5 example rows the page shows today.
- [x] **SB-7 Engine tests**
  - every verb in SB-3
  - *sich bewerben* must match the current page's `DEMO.forms` exactly
  - a sample of several hundred verbs and nouns compared against Wiktionary's tables
- [x] **SB-8 Inflected-form index**: maps every generated form back to its dictionary form (*ging*, *gegangen*, *bewirbst* → *gehen*, *bewerben*). Search and the "did you use the word?" check both use it.

## Data pipeline (builds the word data once; nothing runs while learners use the site)
- [x] **SB-9 Downloader**: fetches each source (table in the [no-AI plan](../../no-ai-version/PLAN.md#4-data-sources-all-free)) into a cache folder that is not committed to git. It records the version, date and license in `SOURCES.json`.
  - *Done differently:* sources are listed in `pipeline/sources.js` and the build writes `credits.json`; there is no separate `SOURCES.json`.
- [x] **SB-10 Parsers**
  - English Wiktionary's German entries (kaikki.org extract): English meanings, part of speech, gender, plural, IPA, synonyms, antonyms, related words, examples
  - German Wiktionary (kaikki.org extract): German definitions
  - the noun list (CSV)
  - Tatoeba German and English sentences and the links between them
  - a word-frequency list
- [x] **SB-11 Headword selection**: the 10,000–15,000 most frequent dictionary forms, plus every word the page already links to (`SUGGEST`, `VERB_PREPS`, idioms). Each gets an estimated level (about A2 to C1) from its frequency rank.
  - *Done differently:* 12,004 headwords. Headwords are chosen with frequency shared between homographs, so inflected forms (einen, haten) are not picked as words.
- [x] **SB-12 Base-entry builder**: merges the sources into the [entry format](../README.md#the-entry-format-used-by-both-versions).
  - **Forms:** come from the engine (SB-4 to SB-6).
  - **Examples:** chosen from Tatoeba. Forms of the headword are wrapped in `**…**` using SB-8, and a tense label is guessed from the verb forms.
  - **Prepositions and patterns:** from Wiktionary plus the existing verb–preposition list.
- [x] **SB-13 Data checks** that fail the build when, for example:
  - a word has no English meaning
  - a verb has no tables
  - an example doesn't contain the headword
  - an ID is duplicated

## Search
- [x] **SB-14 Search index builder**: a compact file (target 300–500 KB compressed) with headword, simplified spelling, part of speech, gender, short English meaning and level. It also holds form → word links and English → German links.
- [x] **SB-15 Search function** (`search.js`)
  - instant "starts with" matches over a sorted list
  - exact form matches (*ging* → *gehen*)
  - English matches
  - typo matching only when nothing else matches
  - top 20 results, ranked by match type, then frequency
- [ ] **SB-16 Search speed test**: under 16 ms per keystroke on the full index, measured in Node and in a browser worker.
  - *Done differently:* not yet measured in a browser worker. In Node: 0.12 ms per keystroke, 79 ms to load.
- [x] **SB-17 Credits file**: generates the license and attribution text (Wiktionary CC BY-SA, Tatoeba CC BY 2.0 FR, noun list CC BY-SA 4.0, frequency list) for both versions to display.
