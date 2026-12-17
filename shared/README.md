# Shared code

Both versions of Wortwerkstatt (the Claude version and the no-AI version) use the code in this folder, so it is written once.

| Folder | What it holds | Task list |
|---|---|---|
| `shared/backend/` | Logic and data with no user interface: the conjugation and declension engine, text matching rules, the data pipeline that builds the word data, the entry format and the search function | [`backend/TASKS.md`](backend/TASKS.md) |
| `shared/frontend/` | User-interface parts both versions show the same way: styles, the dictionary entry layout, the conjugation tables, saved words and review, idiom cards, the grammar reference | [`frontend/TASKS.md`](frontend/TASKS.md) |

All shared code is plain JavaScript (ES modules) with no build step. The backend modules run unchanged in Node.js, in the browser and in a Web Worker. Those three places are:
- the no-AI server
- the no-AI static mode (no server)
- the Claude artifact

## The entry format (used by both versions)

A dictionary entry is one JSON object. It uses the same field names the current Claude page uses, so the existing display code and saved words keep working.

```jsonc
{
  "id": "w-sich-bewerben",            // same rule as today: "w-" + slug of the headword
  "headword": "sich bewerben",
  "pos": "Verb",                       // Verb | Nomen | Adjektiv | Adverb | Präposition | Konjunktion | Pronomen | Partikel | Ausdruck
  "gender": null,                      // der | die | das | null
  "level": "B1",                       // no-AI version: estimated from word frequency
  "ipa": "[zɪç bəˈvɛʁbn̩]",
  "english": ["to apply (for)"],
  "definition": "…",                   // German
  "definitionEn": "…",
  "register": "neutral",
  "usage": [{ "context": "Beruf", "text": "…" }],
  "cases": "…",
  "prepositions": [{ "prep": "um", "case": "Akk", "meaning": "for", "example": "…", "exampleEn": "…" }],
  "patterns": [{ "pattern": "sich um etw. (Akk) bewerben", "meaning": "…", "example": "Ich **bewerbe mich** …", "exampleEn": "…" }],
  "examples": [{ "de": "Ich **bewerbe mich** …", "en": "…", "tense": "Präsens" }],
  "collocations": [], "synonyms": [], "antonyms": [], "wordFamily": [],
  "mistakes": [{ "wrong": "…", "right": "…", "why": "…" }],
  "tip": "…",
  "exercises": [{ "task": "…", "hint": "…", "sample": "…" }],
  "sources": ["wiktionary", "tatoeba"]  // new: which data the entry came from, for the credits line
}
```

The conjugation and declension tables (`forms`) keep exactly the structure that the current page's `formsPrompt` asks Claude for: `kind`, `verb`, `noun` and `adjective`. The difference is that the shared engine now produces them instead of Claude.
