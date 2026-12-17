# Plan: a faster "Wortwerkstatt Deutsch"

The aim is to rebuild the Wortwerkstatt dictionary page so that searching for a word or verb is fast. Every feature stays as it is now.

## 1. What the current page does

The page has four tabs: **Wörterbuch** (dictionary), **Meine Wörter** (saved words, with spaced-repetition review), **Redewendungen** (idioms, with three idioms a day, an archive and a generator), and **Satzbau & Grammatik** (a sentence checker and grammar reference). It runs as a Claude artifact. It uses `window.claude` for AI calls (`sample`), saved data (`db`), read-aloud (`tts`) and voice input (`dictation`).

## 2. Why searching is slow

When you search for a word that isn't cached, `lookup()` does this:

| Step | What happens | Cost |
|---|---|---|
| 1 | Checks your saved words, then the browser cache (60 words at most) | Instant |
| 2 | **Waits for the online cache** before asking Claude: up to 1.5 s for the connection, then up to 2.5 s for the read | **Up to about 4 s before anything starts** |
| 3 | Claude call 1, `quickPrompt` (fast model): a short preview | A few seconds |
| 4 | Claude call 2, `meaningPrompt`: the full entry in 6 parts (usage, patterns, 7 examples, mistakes, 4 exercises) | The longest answer. Sections appear one at a time |
| 5 | Claude call 3, `formsPrompt`: **every conjugation or declension table** (about 11 tenses × 6 persons, plus imperative, participles and passive) | Long output that arrives all at once, so the "Formen" section stays empty until the whole reply is in |
| 6 | If call 3 picked a different dictionary form than call 2, **call 3 runs again** | Doubles the wait for the tables |

Most of the wait comes from making Claude write large answers. The worst part is the conjugation tables, which follow fixed rules and can be computed instantly in the browser. Caching doesn't help much: the browser cache keeps only 60 words, and the online cache belongs to each user, so nobody benefits from another person's searches.

## 3. The approach: compute or bundle what we can, and ask Claude only for the rest

### 3.1 Conjugation and declension tables computed in the browser (biggest gain)
- A **verb conjugation engine** in plain JavaScript produces the exact data that `formsPrompt` returns today, in the same structure, so `formsHTML()` stays as it is.
  - **Tenses:** Präsens, Präteritum, Perfekt, Plusquamperfekt, Futur I and II, Konjunktiv I and II, "würde + infinitive", imperative, Partizip I and II, zu-infinitive and passive.
  - **Verb types:** regular verbs are built by rule. About 200 strong, mixed and modal verbs come from a hand-checked list of principal parts.
  - **Prefixes:** separable prefixes (*anmelden → melde mich an*) and inseparable ones (*be-, ver-, er-, …*). Prefixed verbs inherit their forms from the base verb (*bewerben* from *werben*).
  - **Other rules:** reflexive pronouns in the accusative or dative, *haben* or *sein* as auxiliary, and spelling rules such as *arbeitest*, *tanzt*, *sammle* and *wandre*.
- **Nouns:** gender, plural, genitive and all four cases come from an open, Wiktionary-based list of about 100,000 nouns ([gambolputty/german-nouns](https://github.com/gambolputty/german-nouns), CC BY-SA 4.0). It is reachable from here, and the page will credit it. n-declension is detected from the table itself.
- **Adjectives:** comparison follows rules, with an exceptions list (*gut → besser → am besten*, umlauts such as *alt → älter*). The ending tables are fixed patterns.
- **Result:** the Formen section shows up within milliseconds, and Claude call 3 (and its repeat) goes away for nearly every verb, noun and adjective. Claude is only used for words the engine doesn't recognise.

### 3.2 A built-in word list for instant search as you type
- **Contents:** a small index file, built once by a script, holding about 10,000 to 15,000 headwords for B1 to C1. Each word has its part of speech, gender, short English translations and level. Inflected forms point back to the dictionary form (*ging*, *gegangen*, *bewirbst* → *gehen*, *bewerben*), and English words point to German ones (*to apply* → *sich bewerben*).
- **Size:** about 300 to 500 KB compressed. It loads once and stays cached.
- **Matching:** text is lowercased, *ae/oe/ue* match *ä/ö/ü*, *ss* matches *ß*, and a leading *der/die/das* or *sich* is ignored.
- **Speed:** a sorted list gives instant "starts with" matches. Typo matching runs only when nothing matches exactly.
- **Suggestions:** a list appears under the search box while you type (new, but it doesn't change any existing feature). Choosing a suggestion means the right dictionary form is already known, so no Claude call is needed to work out the headword.
- **Header:** the word, its article and translation, the Formen tables, and the existing "save" and "read aloud" buttons all appear **at once**. Claude then fills in the remaining sections.

### 3.3 A faster Claude pipeline for the rest of the entry
1. **Start Claude right away.** The online cache check runs at the same time as the Claude call instead of before it. Whichever comes back first wins, which saves up to about 4 s on every new word.
2. **Skip the preview call** when the built-in list already has the header. Keep it only for words the list doesn't know.
3. **Shorter first answer.** The main reply streams the sections you see first (usage, prepositions and cases, examples). Mistakes, tips and the four exercises are written in a second, smaller call that starts as soon as the first one returns, or when you scroll to the Übung section. The sections and their content don't change.
4. **No more `formsPrompt` repeat.** The engine supplies the tables, and the headword from the main reply is used everywhere.
5. **A bigger browser cache.** Move it from `localStorage` (60 words) to IndexedDB (2,000 or more words). It is read with a single key lookup instead of parsing the whole cache on every search.

### 3.4 Optional: write full entries ahead of time
- **What:** a one-time script asks Claude, through the API's batch mode, to write the complete entry for the most common 2,000 to 3,000 words. The entries are stored as data files split by first letter. Common words then open **in full, instantly**, and Claude is only needed for rare ones.
- **Cost:** this needs an Anthropic API key and is a one-time cost. I'll work out the exact cost before running anything.

### 3.5 Things that stay exactly as they are
Meine Wörter and the review schedule, idioms of the day and the archive, the idiom generator, Satz-Check, exercise checking, read-aloud, dictation, themes, keyboard shortcuts and stored data keys (`ww.*`) all stay. Words saved by the old page keep working. Sentence checking and idiom generation still use Claude, because they really do need it.

## 4. Where the page runs

The code lives in this repository as ordinary files (HTML, CSS, JS modules and data). It is **published as a Claude artifact**, so everything that uses Claude, saves to your account, reads aloud or takes dictation keeps working. The same files also run on GitHub Pages: there, search, Formen, saved words in the browser, idioms and the grammar reference all work, and the Claude-only features show the existing "only available in Claude" note.

```
index.html
css/app.css
js/app.js            main code, split out of the current page
js/search.js         search index and suggestions (runs in a background thread)
js/conjugate.js      verb engine
js/decline.js        noun and adjective forms
js/ai.js             Claude calls and prompts (trimmed)
data/index.json      search index (built by a script)
data/nouns/*.json    noun details, split by first letter, loaded on demand
data/entries/*.json  optional ready-made entries (3.4)
tools/build-data.mjs builds data/ from the source lists
tests/               engine tests and speed tests
```

## 5. How we'll know it's faster

- **Timing tests:** automated browser tests with a stand-in for Claude that answers after a fixed delay. They measure, for the old page and the new one:
  - the time until the headword appears
  - the time until the Formen tables appear
  - the time until the full entry is shown
- **Targets:**
  - suggestions update within **16 ms** of each keystroke
  - the headword and Formen appear within **100 ms** of choosing a known word
  - the full entry is noticeably sooner, because Claude writes about half as much
- **Accuracy checks for the conjugation engine:**
  - all hand-checked strong verbs
  - *sich bewerben*, compared against the example in the current page (`DEMO.forms`)
  - a sample of several hundred verbs compared against Wiktionary

## 6. Build order

1. **Conjugation engine and tests.** On its own this removes the slowest Claude call.
2. **Noun and adjective forms**, plus the data build script.
3. **Search index, suggestions and background search thread.**
4. **Faster Claude pipeline:** parallel cache check, two-part entry, IndexedDB cache.
5. **Move the current page into the new file structure**, keeping all features, then run the timing and feature tests.
6. **Publish** as a new artifact (the original stays untouched) and push to this branch.
7. *(Optional)* Write the most common entries ahead of time (3.4).
