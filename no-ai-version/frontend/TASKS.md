# No-AI version, frontend: task list

The static website the learner uses. It works with the local backend (server mode) or without any server (static mode). Plan: [../PLAN.md](../PLAN.md)

Depends on: [shared frontend](../../shared/frontend/TASKS.md) and [no-AI backend](../backend/TASKS.md).

## Startup and data access
- [ ] **NF-1 Page shell** (`index.html`, `main.js`): loads the shared UI and picks the adapters. No `window.claude`, no AI notes.
- [ ] **NF-2 Api client** (`api.js`) with two modes behind one interface (`search`, `getEntry`, `getIdioms`, `check`, `analyse`).
  - **Server mode:** used when `GET /api/health` answers.
  - **Static mode:** reads `data/*.json`, runs search in a Web Worker, and runs grammar checks with the public LanguageTool API plus the shared analyser. It's used when `config.json` says `static` or the health check fails.
- [ ] **NF-3 Offline and error messages**: a clear note when grammar checking can't reach LanguageTool. Everything else keeps working.

## Dictionary tab
- [ ] **NF-4 Search with suggestions as you type** (shared SF-5): results within one frame, keyboard navigation, the `/` shortcut, and the "Ausprobieren" and "Zuletzt" chips.
- [ ] **NF-5 Entry view** (shared SF-6, SF-7)
  - every section filled from data; sections with no data are hidden instead of showing placeholders
  - level shown as "ca. B1"
  - credits line linking to the Quellen page
- [ ] **NF-6 Exercises and checking**
  - the same task list, text boxes, dictation buttons and model answers as today
  - "Meine Sätze prüfen" calls `check` for each answer and shows the shared feedback box
  - a hint appears when the target word is missing from an answer

## Meine Wörter tab
- [ ] **NF-7 Storage adapter (IndexedDB)**: the same word records (`id`, `type`, `headword`, `entry`, `forms`, `box`, `due`, …) as the Claude version. Existing `ww.words` in `localStorage` are moved over once.
- [ ] **NF-8 Export and import**: back up to a JSON file and restore from one. Can import the Claude version's export without creating duplicates.
- [ ] **NF-9 List, review and stats**: the shared SF-9 to SF-11, unchanged.

## Redewendungen tab
- [ ] **NF-10 Daily idioms and archive**: the shared component using the longer list.
- [ ] **NF-11 "5 neue Ausdrücke"**: picks 5 you haven't seen yet for the chosen theme and type. Says so when a theme runs out.
- [ ] **NF-12 "Satz prüfen" on idioms**: uses `check` with the idiom as the target.

## Grammar tab
- [ ] **NF-13 Satz-Check**: calls `analyse` and shows the shared results view. The field table is labelled "vereinfacht".
- [ ] **NF-14 Grammar reference**: shared SF-13, unchanged.

## Speech
- [ ] **NF-15 Read-aloud**: `speechSynthesis` with a German voice and the speed setting (normal, langsam, sehr langsam). The speaker buttons are hidden when no German voice is available.
- [ ] **NF-16 Dictation**: `SpeechRecognition` where the browser has it, with the same partial-text bubble. The mic buttons are hidden elsewhere, and a note explains that Chrome and Edge send the audio to their own online service.

## App, settings, pages
- [ ] **NF-17 Installable app (PWA)**: manifest, icons, and a service worker that caches the page and data for offline use.
- [ ] **NF-18 Settings**: theme (system, light, dark), speech speed, data export, import and reset.
- [ ] **NF-19 Quellen page**: sources and licenses from `credits.json`.

## Checks
- [ ] **NF-20 Browser tests** for every tab and flow, in server mode and in static mode, including offline.
- [ ] **NF-21 Visual check** against the Claude version: same layout, colours and themes, on a phone and a desktop.
- [ ] **NF-22 Speed check**: first load, suggestions and entry open times against the plan's targets.
