// Regenerates grammar-lexicon.json from a full data build (shared/backend/out/entries.jsonl):
// only the verbs that occur in the grammar tests, so the tests run without the 23 MB build.
//   node shared/backend/test/fixtures/make-grammar-lexicon.mjs
import fs from 'node:fs';
import { buildLexicon, createLexicon } from '../../src/grammar/lexicon.js';
import { tokenize } from '../../src/grammar/fieldmodel.js';
import { SENTENCES } from './grammar-sentences.js';

const here = new URL('.', import.meta.url);
const entries = fs.readFileSync(new URL('../../out/entries.jsonl', here), 'utf8').trim().split('\n').map(l => JSON.parse(l));
const full = buildLexicon(entries);
const lex = createLexicon(full);
const words = new Set();
for (const s of SENTENCES) for (const t of tokenize(s)) {
  const v = lex.lookup(t.t); if (v) words.add(v.word);
  for (const p of ['an', 'auf', 'mit', 'aus', 'ein', 'zu', 'vor', 'nach', 'ab', 'zurück', 'fest', 'statt']) if (lex.hasVerb(p + (v?.word || ''))) words.add(p + v.word);
}
const keep = entries.filter(e => e.grammar?.verb && words.has(e.grammar.verb.infinitive));
fs.writeFileSync(new URL('grammar-lexicon.json', here), JSON.stringify(buildLexicon(keep)));
console.log(keep.length, 'verbs');
