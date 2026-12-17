# Claude version, backend: task list

There is no server in this version. "Backend" means the data bundle, the code that talks to Claude, the lookup steps, the caches and saved-word storage. Plan: [../PLAN.md](../PLAN.md)

Depends on: [shared backend](../../shared/backend/TASKS.md) (engine, data pipeline, search).

## Data bundle
- [ ] **CB-1 Bundle builder** (`tools/bundle.mjs`): turns the shared pipeline's output into artifact files.
  - files: `data/index.json` and `data/entries/<letter>.json`, plus the idiom list and credits
  - stays inside artifact limits (256 files and 32 MiB per file per upload)
  - aims for a first download under 500 KB compressed
- [ ] **CB-2 Bundle loader**: loads the index once and entry files on demand, with each loaded file kept in memory.

## Claude service
- [ ] **CB-3 Claude client** (`claude.js`): move `askJSON`, `streamParts`, `parseLoose` and `errText` out of the current page unchanged. That includes the error codes that switch AI off (`not_granted`, `sampling_disabled`, …).
- [ ] **CB-4 Trimmed prompts** (`prompts.js`)
  - **Part A:** usage, cases, prepositions, patterns and 7 examples with `**marks**`
  - **Part B:** collocations, synonyms, antonyms, word family, mistakes, tip and 4 exercises
  - Both prompts receive the known headword, part of speech, gender and English meanings, so Claude doesn't have to work them out.
- [ ] **CB-5 Fallback prompts**, used only for words the index doesn't know: today's `quickPrompt` and a `formsPrompt` fallback for words the engine can't conjugate or decline.
- [ ] **CB-6 Unchanged prompts**: sentence check (`checkPrompt`), Satz-Check (`satzPrompt`) and idiom generator (`idiomGenPrompt`).

## Lookup steps
- [ ] **CB-7 Lookup orchestrator** (`lookup.js`)
  1. saved words
  2. IndexedDB cache
  3. built-in bundle entry, shown at once
  4. **at the same time**: the online cache read and Claude part A
  5. part B after part A finishes, or earlier when the Übung section scrolls into view
  - Uses one `AbortController` per search, as today. A newer search cancels the older one.
- [ ] **CB-8 Entry merging**: puts Claude's sections on top of the built-in entry. Claude's text replaces built-in text for the same section; built-in data stays wherever Claude sends nothing. The result records which parts came from where.
- [ ] **CB-9 No more forms repeat**: the engine's forms are used, and the separate forms call (with its re-run) is removed for known words.

## Caches and storage
- [ ] **CB-10 IndexedDB cache** (`cache.js`): keeps 2,000 or more entries and drops the least recently used. It's read with a single key lookup, and existing `ww.cache` entries are moved into it once.
- [ ] **CB-11 Online cache**: same paths and keys as today (`data/users/<uid>/lib/cache/c-<slug>`). It's raced against Claude, never awaited first.
- [ ] **CB-12 Saved-word storage** (`storage.js`): same `db` path, live updates and `localStorage` fallback (`ww.words`) as today, plus a JSON export the no-AI version can import.

## Optional and release
- [ ] **CB-13 (Optional) Pre-writing script** (`tools/prewrite.mjs`): batch-writes part A and part B for the most common 2,000–3,000 words through the Anthropic API. It shows a cost estimate before it runs and needs your API key.
- [ ] **CB-14 Claude stand-in for tests**: a fake `window.claude` with adjustable delays and error modes.
- [ ] **CB-15 Timing tests**: old page vs new page. Time until the headword appears, until Formen appears, and until the full entry is shown.
- [ ] **CB-16 Publish**: as a new artifact using `publish_files`. The original artifact stays untouched.
