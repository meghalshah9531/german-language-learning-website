// Regenerates mini-out/ (a small sample of the shared data build) for the API tests:
//   node no-ai-version/backend/test/fixtures/make-mini-build.mjs
import fs from 'node:fs';
import { buildIndex } from '../../../../shared/backend/src/search.js';
import { buildLexicon } from '../../../../shared/backend/src/grammar/lexicon.js';
import { targetForms } from '../../../../shared/backend/src/target-forms.js';

const here = new URL('.', import.meta.url);
const src = new URL('../../../../shared/backend/out/', here);
const IDS = ['w-bewerben', 'w-warten', 'w-gehen', 'w-anrufen', 'w-freuen', 'w-haus', 'w-kunde', 'w-gut', 'w-schnell', 'w-trotzdem',
  'w-haben', 'w-sein', 'w-werden', 'w-muessen', 'w-koennen', 'w-regnen', 'w-lernen', 'w-spazieren', 'w-beschweren', 'w-loesen', 'w-sprechen', 'w-fahren'];
const all = fs.readFileSync(new URL('entries.jsonl', src), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));
const keep = all.filter(e => IDS.includes(e.id));
const out = new URL('mini-out/', here);
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(new URL('entries.jsonl', out), keep.map(e => JSON.stringify(e)).join('\n') + '\n');
const { index, forms } = buildIndex(keep.map(e => ({ ...e, _englishKeys: e.english, _forms: targetForms(e) })), 'mini');
fs.writeFileSync(new URL('index.json', out), JSON.stringify(index));
fs.writeFileSync(new URL('forms.json', out), JSON.stringify(forms));
fs.writeFileSync(new URL('lexicon.json', out), JSON.stringify(buildLexicon(keep)));
fs.writeFileSync(new URL('credits.json', out), fs.readFileSync(new URL('credits.json', src)));
fs.writeFileSync(new URL('meta.json', out), JSON.stringify({ version: 'mini', entries: keep.length }));
console.log(keep.length, 'entries; missing:', IDS.filter(id => !keep.some(e => e.id === id)));
