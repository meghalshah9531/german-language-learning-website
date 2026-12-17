# Plan: Wortwerkstatt Deutsch, Claude version (fast search)

The aim is to rebuild the Wortwerkstatt Claude artifact so that searching for a word or verb is fast. Every feature stays as it is now, including the ones that use Claude.

- Task lists:
  - [frontend](frontend/TASKS.md)
  - [backend](backend/TASKS.md)
  - shared with the no-AI version: [shared frontend](../shared/frontend/TASKS.md), [shared backend](../shared/backend/TASKS.md)
- Related plan: [no-AI version](../no-ai-version/PLAN.md)

## 1. What the current page does

The page has four tabs:
- **Wörterbuch** (dictionary)
- **Meine Wörter** (saved words, with spaced-repetition review)
- **Redewendungen** (idioms, with three idioms a day, an archive and a generator)
- **Satzbau & Grammatik** (a sentence checker and grammar reference)

It runs as a Claude artifact and uses `window.claude` for four things: AI calls (`sample`), saved data (`db`), read-aloud (`tts`) and voice input (`dictation`).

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

Most of the wait comes from making Claude write large answers. The worst part is the conjugation tables, which follow fixed rules and can be computed instantly in the browser. Caching doesn't help much:
- The browser cache keeps only 60 words.
- The online cache belongs to each user, so nobody benefits from another person's searches.

## 3. The approach: show the built-in entry at once, and let Claude add the rich parts

This version is built **on top of the no-AI version's data**. Every known word opens instantly with the built-in entry (meanings, tables, real example sentences, prepositions, word family). Claude then streams in the parts only it can write.

### 3.1 Conjugation and declension tables come from the shared engine (biggest gain)
- The shared engine (tasks SB-3 to SB-7) returns the same `forms` object that `formsPrompt` asks Claude for, so the table display stays as it is.
- Claude call 3 and its repeat go away for nearly every verb, noun and adjective. They are kept only as a fallback for words the engine doesn't recognise.

### 3.2 Built-in search index and base entries
- **Suggestions as you type** come from the shared search index (SB-14, SB-15): 10,000–15,000 B1–C1 words, conjugated forms (*ging* → *gehen*) and English words (*to apply* → *sich bewerben*). Search runs in a background thread (a Web Worker).
- **Choosing a word** shows its built-in entry **immediately**: header, translations, Formen, prepositions, Wiktionary meanings, Tatoeba example sentences and word family. The save button works straight away.
- **Bundle:** the built-in data is packed into the artifact as data files. The index loads once, and the details load by first letter only when needed.

### 3.3 A faster Claude pipeline for the rich parts
1. **Start Claude right away.** The online cache check runs at the same time as the Claude call instead of before it. Whichever comes back first wins, which saves up to about 4 s on every new word.
2. **Give Claude the facts it would otherwise have to work out.** The prompt includes the known headword, part of speech and gender, so Claude doesn't decide them and nothing has to be redone.
3. **Skip the preview call** for words the index knows. Keep it only for unknown words.
4. **Split the main reply in two.** Part A streams usage, prepositions and cases, patterns and the 7 marked examples. Part B covers mistakes, tip and the 4 exercises; it starts when part A finishes, or earlier if you scroll to the Übung section. The sections and their content stay the same as today.
5. **Built-in content first.** While Claude writes, the sections already filled from built-in data stay visible. Claude's version replaces or extends each one as it arrives.
6. **A bigger browser cache.** Move it from `localStorage` (60 words) to IndexedDB (2,000 or more words), read with a single key lookup. The online cache keeps today's key names (`c-<slug>`), so entries cached by the old page still open instantly.

### 3.4 When Claude isn't available
Today the dictionary shows nothing without Claude. In the new version, search and the built-in entry still work when Claude is turned off, not granted, rate-limited or opened outside Claude. Only the Claude-written sections and the AI checks show the existing "not available" note.

### 3.5 Optional: write full entries ahead of time
- **What:** a one-time script asks Claude, through the API's batch mode, to write the complete entry for the most common 2,000 to 3,000 words. The entries are added to the bundle, so those words open **in full, instantly**.
- **Cost:** this needs an Anthropic API key and is a one-time cost. I'll work out the exact cost before running anything.

### 3.6 Things that stay exactly as they are
- **Features:** Meine Wörter and the review schedule, idioms of the day and the archive, the idiom generator, Satz-Check, exercise checking, read-aloud, dictation, themes and keyboard shortcuts.
- **Saved data:** the same storage paths (`data/users/<uid>/lib/words`) and `ww.*` browser keys, so words saved by the old page keep working.
- **Claude-only features:** sentence checking, Satz-Check and idiom generation still use Claude.
- **New export button:** lets you move your saved words into the no-AI version.

## 4. Frontend and backend in this version

A Claude artifact has no server of its own. Here, "backend" means everything that isn't drawn on screen:
- the data the page loads
- the code that talks to Claude
- the storage of saved words

| Part | Contents | Task list |
|---|---|---|
| **Frontend** | The page: the 4 tabs, entry display and progress states, suggestions, the AI-specific UI (streaming placeholders, stop button, "not available" notes) | [`frontend/TASKS.md`](frontend/TASKS.md) |
| **Backend** | The data bundle built from the shared pipeline, the Claude service (prompts, streaming, errors), the lookup steps and caches, saved-word storage, the optional pre-writing script, publishing | [`backend/TASKS.md`](backend/TASKS.md) |
| **Shared** | Engine, data pipeline, search, and the UI parts both versions share | [`../shared/`](../shared/README.md) |

## 5. Folder structure

```
claude-version/
  PLAN.md
  frontend/
    TASKS.md
    index.html          page shell: loads shared UI and the Claude modules
    js/main.js          startup, connects window.claude, picks adapters
    js/dictionary.js    lookup screen: built-in entry first, then Claude sections
  backend/
    TASKS.md
    js/claude.js        askJSON / streamParts, error messages (moved from the current page)
    js/prompts.js       trimmed prompts (part A, part B, fallbacks, checks, idioms)
    js/lookup.js        lookup steps: saved → cache → bundle → Claude
    js/cache.js         IndexedDB cache plus the online cache
    js/storage.js       saved words in Claude storage, with a browser-storage fallback
    tools/bundle.mjs    packs the shared data into artifact files
    tools/prewrite.mjs  optional batch script (3.5)
    tests/              Claude stand-in, timing tests
shared/                 see shared/README.md
```

The artifact is published from these files with `publish_files`, as a **new** artifact. The original page stays untouched.

## 6. How we'll know it's faster

- **Timing tests:** automated browser tests with a stand-in for `window.claude` that answers after a fixed delay. They measure, for the old page and the new one:
  - the time until the headword appears
  - the time until the Formen tables appear
  - the time until the full entry is shown
- **Targets:**
  - suggestions update within **16 ms** of each keystroke
  - headword, Formen and built-in sections appear within **100 ms** of choosing a known word
  - no wait for the online cache before Claude starts
  - the full entry is noticeably sooner, because Claude writes about half as much
- **Feature checks:** every tab works the same as before, including with Claude turned off.

## 7. Build order

1. **Shared backend:** engine, data pipeline, search (SB-1 to SB-17).
2. **Shared frontend:** UI split into modules (SF-1 to SF-16).
3. **The no-AI version** (see its plan). It's the foundation this version adds Claude on top of.
4. **Claude backend:** bundle, Claude service, lookup steps, caches, storage.
5. **Claude frontend:** dictionary screen with built-in content first, AI states, export.
6. **Timing and feature tests,** then publish as a new artifact and push to this branch.
7. *(Optional)* Write the most common entries ahead of time (3.5).
