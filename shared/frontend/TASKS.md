# Shared frontend: task list

User-interface parts that look and behave the same in both versions. They are taken from the current Claude page and split into modules. Nothing in this folder knows where data comes from: each version passes in its own data source, storage and speech adapters.

Plans: [Claude version](../../claude-version/PLAN.md) · [no-AI version](../../no-ai-version/PLAN.md)

## Foundation
- [ ] **SF-1 Styles** (`app.css`): copy the current design unchanged.
  - colours, light and dark themes, fonts, cards, chips
  - der/die/das colours and case colours
  - reduced-motion support
- [ ] **SF-2 Small helpers** (`dom.js`): `$`, `esc`, `marks`, `toast`, `diffWords`, date helpers, and `localStorage` helpers using the same `ww.*` keys as today.
- [ ] **SF-3 Page shell and router**
  - header with stats, the 4 tabs (Wörterbuch, Meine Wörter, Redewendungen, Satzbau & Grammatik) and hash routing
  - keyboard shortcuts: `/` to search; Space, 1, 2 and 3 during review
- [ ] **SF-4 Adapter interfaces.** Each version provides these:
  - `data`: `search`, `getEntry`, `getIdioms`
  - `storage`: saved words and settings
  - `speech`: speak, dictate
  - `checker`: check sentences, analyse a text

## Dictionary tab
- [ ] **SF-5 Search box with suggestions as you type**
  - results update within one frame
  - arrow keys and Enter to choose; Escape closes the list
  - existing "Ausprobieren" and "Zuletzt" chips
- [ ] **SF-6 Entry view**: the current `entryHTML()` layout split into section renderers (header, usage, forms, prepositions and patterns, examples, word field and mistakes, exercises).
  - Each section can show content, a "being written" placeholder, or be hidden when there is no data.
  - Adds a credits line showing which sources the entry used.
- [ ] **SF-7 Forms tables**: the current `formsHTML()` (verb, noun and adjective tables), unchanged.
- [ ] **SF-8 Feedback box**: verdict pill, corrected sentence with word-level changes highlighted, explanations. The optional "more natural" line is hidden when there's no data for it.

## Meine Wörter tab
- [ ] **SF-9 Saved-words list**: filters, in-list search, delete with confirmation, opening an entry or idiom.
- [ ] **SF-10 Review**: same Leitner boxes and intervals (`0,1,2,4,8,16,32,64`), German → English and English → German direction, summary at the end.
- [ ] **SF-11 Stat tiles and streak.**

## Redewendungen tab
- [ ] **SF-12 Idiom cards, the 3 idioms of the day** (same seeded daily order) **and the themed archive.**

## Grammar tab
- [ ] **SF-13 Grammar reference cards**: field model, word order, prepositions, adjective endings, connectors, Konjunktiv II, passive, n-declension, verbs with prepositions. Unchanged.
- [ ] **SF-14 Satz-Check result view**: your text and the corrected text side by side, error list, field-model table, tip.

## Quality
- [ ] **SF-15 Accessibility**: works with the keyboard alone, ARIA roles and labels, visible focus, contrast in both themes.
- [ ] **SF-16 Visual comparison**: screenshots of each tab in the old and new page, in light and dark themes, on a phone and a desktop.
