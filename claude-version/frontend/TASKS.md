# Claude version, frontend: task list

The page the learner sees inside Claude. Plan: [../PLAN.md](../PLAN.md)

Depends on: [shared frontend](../../shared/frontend/TASKS.md) (styles, tabs, entry view, review, idioms, grammar reference) and [Claude backend](../backend/TASKS.md).

## Startup
- [ ] **CF-1 Page shell** (`index.html`, `main.js`): loads the shared UI and connects `window.claude` the same way the current `connect()` does (`sample`, `db`, `user`, `tts`, `dictation`). It then picks the adapters:
  - Claude storage, or browser storage as a fallback
  - Claude speech, or the browser's speech as a fallback
- [ ] **CF-2 "Not available" notes**: the same wording as today, but shown only on the Claude-written parts. Search and the built-in entry keep working.

## Dictionary tab
- [ ] **CF-3 Suggestions as you type**: the shared component (SF-5) wired to the bundle's search, running in a Web Worker.
- [ ] **CF-4 Built-in entry first**: on choosing a word, show the header, Formen and built-in sections immediately. The save button works straight away.
- [ ] **CF-5 Claude progress states**: "being written" placeholders only on the sections Claude is still writing, plus the seconds counter and **Stopp** button. When Claude's text arrives, the section updates in place without jumping or losing what you've typed.
- [ ] **CF-6 Load part B lazily**: an `IntersectionObserver` on the Übung section starts part B early when you scroll to it.
- [ ] **CF-7 Exercise checking**: same UI and wording as today. Your answers are kept while the entry updates.
- [ ] **CF-8 "Neu erstellen" and "Formen neu laden"** keep working. "Formen neu laden" first re-runs the engine, and asks Claude only for unknown words.

## Other tabs
- [ ] **CF-9 Meine Wörter**: shared list and review using Claude storage. Adds an **Export** button that saves a JSON file for the no-AI version.
- [ ] **CF-10 Redewendungen**: shared idiom cards. "5 neue Ausdrücke" and "Satz prüfen" use Claude as today.
- [ ] **CF-11 Satz-Check**: same input, dictation and results. The results view is shared (SF-14).

## Speech
- [ ] **CF-12 Read-aloud and dictation**: through `window.claude` as today (with the speed setting and partial-text bubble). If Claude doesn't provide them, use the browser's own speech features.

## Checks
- [ ] **CF-13 Feature check**: every button and flow of the old page, with Claude available and with Claude turned off.
- [ ] **CF-14 Visual check**: screenshots of the old and new page side by side, in light and dark themes, on a phone and a desktop.
