# Plan: Free German Learning Website

Working name: **"Deutsch Daily"** (can be changed).

## 1. Goals

- **Free for learners.** No sign-up, no ads, no paywall.
- **Free to run.** A static site with no server and no database, hosted for free.
- **Interactive.** Learners practise with exercises, flashcards and audio instead of only reading.
- **Simple and modern.** Clean design that works on phones first, with few moving parts in the code.
- **Beginner focus.** Launch with CEFR levels **A1 to A2**, then add B1.

## 2. Technical approach

| Decision | Choice | Why |
|---|---|---|
| Site type | Static site (HTML, CSS, JavaScript) | Runs on any free host, with nothing to maintain |
| Framework | **Vanilla JS with ES modules, no build step** | Easy to understand and edit. No toolchain to break. Can move to Astro or Vite later if the site grows |
| Content | **JSON files** (one per lesson) | Adding a lesson means adding data, not code |
| Audio | **Web Speech API** (`speechSynthesis`, `de-DE` voice) | Free German pronunciation in the browser, with no audio files to record or host |
| Progress storage | **`localStorage`** in the browser | No accounts or backend needed. Includes export and import of progress as a JSON file |
| Offline use | **PWA** (service worker and manifest) | Installable on a phone and usable offline |
| Hosting | **GitHub Pages** (Netlify and Cloudflare Pages work too) | Free HTTPS, deploys on every push |
| Styling | Plain CSS with custom properties | Light and dark themes, no CSS framework needed |

### Folder structure

```
/
├── index.html              # Home / dashboard
├── learn.html              # Course map (levels → units → lessons)
├── lesson.html             # Lesson player (?id=a1-01)
├── practice.html           # Flashcards / review
├── grammar.html            # Grammar reference
├── about.html
├── manifest.json, sw.js    # PWA
├── css/
│   ├── base.css            # Reset, variables, typography, themes
│   └── components.css      # Buttons, cards, progress bars, exercises
├── js/
│   ├── app.js              # Navigation, theme, shared setup
│   ├── storage.js          # Progress, XP, streaks (localStorage)
│   ├── speech.js           # Text-to-speech helper
│   ├── lesson-player.js    # Runs a lesson step by step
│   ├── exercises/          # One module per exercise type
│   └── srs.js              # Spaced repetition (Leitner boxes)
├── data/
│   ├── course.json         # Course outline
│   ├── lessons/a1-01.json  # Lesson content
│   └── vocab/a1.json       # Vocabulary lists
└── assets/icons/
```

## 3. Features

### Must have (version 1)

1. **Home dashboard.** "Continue where you left off", daily streak, XP, words learned.
2. **Course map.** Levels A1 and A2, divided into units and lessons, with lock or done states and a progress bar.
3. **Lesson player.** Each lesson is a short sequence (5 to 10 minutes):
   1. Intro and new words, each with a 🔊 button
   2. A short grammar explanation with examples
   3. Exercises, with instant feedback and an explanation
   4. A summary screen with XP earned and words to review
4. **Exercise types:**
   - Multiple choice (German to English and back)
   - Choose the article (**der / die / das**, colour-coded: blue, red, green)
   - Fill in the blank (typed answers that accept missing umlauts such as `ue` for `ü` and give a hint)
   - Match pairs
   - Listening: hear the word or sentence, then choose or type it
   - Build the sentence: put word tiles in the right order (teaches German word order)
5. **Flashcards with spaced repetition.** Words from finished lessons go into a review deck (5 Leitner boxes), with a "Due today" count.
6. **Grammar reference.** Short pages with searchable tables: articles, cases, verb conjugation, word order, plurals.
7. **Umlaut keyboard.** Buttons for ä ö ü ß on every typing exercise.
8. **Settings.** Light or dark theme, speech speed, export, import or reset progress.
9. **Responsive and accessible.** Mobile first, works with the keyboard alone, ARIA labels, good contrast, respects `prefers-reduced-motion`.

### Nice to have (later versions)

- Pronunciation practice using speech recognition (works in Chrome and Edge only)
- Vocabulary search and a mini dictionary
- Placement test ("Which level am I?")
- Short dialogues and stories with tap-to-translate
- Level B1 content
- Interface in more languages (for example Hindi or Spanish speakers learning German)
- Printable cheat sheets

## 4. A1 to A2 curriculum (first draft)

**A1**
1. Alphabet and pronunciation (ä, ö, ü, ß, ch, sch, ei and ie)
2. Greetings and introducing yourself (*Hallo, ich heiße…*)
3. Numbers 0 to 100, age, phone numbers
4. Nouns and articles: der, die, das, ein, eine
5. Personal pronouns and *sein* / *haben*
6. Regular verbs in the present tense
7. Family and people
8. Food and drink, ordering at a café
9. Time, days, months
10. Questions (W-questions, yes/no questions) and word order
11. Negation: *nicht* and *kein*
12. Accusative case
13. Home and furniture
14. Modal verbs (*können, müssen, wollen…*)
15. Directions and transport

**A2**
1. Perfect tense (*Perfekt*) with *haben* and *sein*
2. Dative case and prepositions
3. Separable verbs
4. Adjective endings (basic)
5. Comparatives and superlatives
6. Reflexive verbs
7. Subordinate clauses (*weil, dass, wenn*)
8. Travel, health, shopping and work topics

All lesson content will be written from scratch for this project, so there are no copyright issues.

### Lesson data format (example)

```json
{
  "id": "a1-02",
  "title": "Greetings",
  "level": "A1",
  "vocab": [
    { "de": "Guten Morgen", "en": "Good morning" },
    { "de": "der Name", "en": "the name", "gender": "m" }
  ],
  "grammar": "<p>Use <b>du</b> with friends and <b>Sie</b> in formal situations…</p>",
  "exercises": [
    { "type": "choice", "prompt": "Good evening", "options": ["Guten Abend", "Gute Nacht", "Guten Tag"], "answer": 0 },
    { "type": "order", "words": ["heiße", "Ich", "Anna"], "answer": "Ich heiße Anna" }
  ]
}
```

## 5. Design direction

- **Look:** lots of white space, rounded cards, one accent colour (German-flag gold `#FFCE00` with dark text), system fonts for speed.
- **Gender colours** used the same way everywhere: der = blue, die = red, das = green.
- **Motivation without clutter:** a streak flame, an XP counter, a small celebration when a lesson is finished.
- **Navigation:** a bottom tab bar on mobile (Home, Learn, Practice, Grammar) and a top bar on desktop.

## 6. Build phases

| Phase | Deliverable |
|---|---|
| **1. Foundation** | Folder structure, base CSS and themes, layout and navigation, storage and speech helpers |
| **2. Lesson engine** | Lesson player and all 6 exercise types, driven by JSON |
| **3. Content** | First 5 A1 lessons and their vocabulary, then the rest of A1 |
| **4. Practice and progress** | Spaced-repetition flashcards, dashboard, streaks, XP, settings, export and import |
| **5. Grammar reference** | Reference pages with tables |
| **6. Polish** | PWA and offline use, accessibility check, performance (Lighthouse score of 90 or more), SEO meta tags |
| **7. Publish** | Deploy to GitHub Pages with a GitHub Actions workflow, and optionally a custom domain |
| **8. Grow** | A2 content and features from the nice-to-have list |

## 7. Publishing at no cost

1. Push to GitHub (this repository).
2. Turn on **GitHub Pages**: Settings → Pages → Deploy from branch (or use an Actions workflow).
3. The site goes live at `https://<username>.github.io/german-language-learning-website/`.
4. Optional: a custom domain (a domain costs money; hosting stays free).
5. Optional: privacy-friendly analytics without cookies (for example GoatCounter, which is free for non-commercial use).

Ongoing cost: **€0**.

## 8. Open questions for you

1. Which language should the interface use? English is assumed.
2. Should the first release cover A1 only (faster), or A1 and A2?
3. Do you have a preferred name or colour scheme?
4. Is the plain HTML and JavaScript approach fine, or would you rather use a framework such as Astro, React or Vue? A framework is more powerful but adds build tooling.
