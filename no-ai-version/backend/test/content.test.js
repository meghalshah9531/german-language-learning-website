// NB-17: content files and the entry finisher.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GEN_IDIOMS, THEMES, KINDS, pickIdioms } from '../content/idioms.js';
import { NOTES } from '../content/notes.js';
import { finishEntry, autoMistakes } from '../src/finish.js';
import { IDIOMS } from '../../../shared/backend/src/page-data.js';
import { idiomId } from '../../../shared/backend/src/normalize.js';

const entries = fs.readFileSync(new URL('./fixtures/mini-out/entries.jsonl', import.meta.url), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));
const byId = Object.fromEntries(entries.map(e => [e.id, e]));

test('idioms: complete rows, no duplicates, every theme and kind covered', () => {
  const orig = new Set(IDIOMS.map(x => idiomId(x.de)));
  const ids = new Set();
  for (const x of GEN_IDIOMS) {
    for (const k of ['de', 'literal', 'meaning', 'en', 'register', 'example', 'exampleEn']) assert.ok(x[k], `${x.de}: ${k}`);
    assert.ok(!orig.has(x.id) && !ids.has(x.id), `duplicate ${x.de}`);
    ids.add(x.id);
  }
  for (const t of THEMES) for (const k of Object.values(KINDS)) assert.ok(GEN_IDIOMS.filter(x => x.theme === t && x.kind === k).length >= 4, `${t} / ${k}`);
  assert.ok(IDIOMS.length + GEN_IDIOMS.length >= 300);
});

test('pickIdioms falls back to other themes when a cell runs out', () => {
  const cell = GEN_IDIOMS.filter(x => x.theme === THEMES[0] && x.kind === KINDS.S).map(x => x.id);
  const r = pickIdioms(THEMES[0], KINDS.S, cell);
  assert.equal(r.exact, 0);
  assert.equal(r.items.length, 5);
  assert.ok(r.items.every(x => x.kind === KINDS.S));
});

test('notes have the original field shapes', () => {
  for (const [hw, n] of Object.entries(NOTES)) {
    for (const u of n.usage || []) assert.ok(u.context && u.text, hw);
    for (const m of n.mistakes || []) assert.ok(m.wrong && m.right && m.why && m.wrong !== m.right, hw);
    for (const x of n.exercises || []) assert.ok(x.task && x.hint, hw);
  }
});

test('finisher: data-derived mistakes, tip and four exercises', () => {
  const g = finishEntry(byId['w-gehen']);
  assert.deepEqual(g.mistakes.map(m => m.right), ['Ich bin … gegangen.', 'Ich bin … gegangen.']);
  assert.equal(g.exercises.length, 4);
  assert.match(g.tip, /gehen – geht – ging – ist gegangen/);
  assert.deepEqual(autoMistakes(byId['w-warten']).map(m => m.wrong), ['Ich warte für …']);
  assert.ok(autoMistakes(byId['w-kunde']).some(m => m.right === 'Ich spreche mit dem Kunden.'));
  assert.ok(autoMistakes(byId['w-gut']).some(m => m.right === 'Das ist besser.'));
  const b = finishEntry(byId['w-bewerben']);
  assert.equal(b.tip, NOTES['sich bewerben'].tip);
  assert.ok(b.sources.includes('notes'));
});
