import test from 'node:test';
import assert from 'node:assert/strict';
import { createSearch, buildIndex, englishKeys } from '../src/search.js';

const entries = [
  { id: 'w-gehen', headword: 'gehen', pos: 'Verb', english: ['to go', 'to walk'], level: 'A1', _forms: ['gehen', 'ging', 'gegangen', 'geht'] },
  { id: 'w-bewerben', headword: 'sich bewerben', pos: 'Verb', english: ['to apply (submit oneself as a candidate)'], level: 'B1', _forms: ['bewerben', 'bewirbst', 'bewarb', 'beworben'] },
  { id: 'w-bewerbung', headword: 'die Bewerbung', pos: 'Nomen', gender: 'die', english: ['application'], level: 'B1', _forms: ['Bewerbung', 'Bewerbungen'] },
  { id: 'w-ruecksicht', headword: 'die Rücksicht', pos: 'Nomen', gender: 'die', english: ['consideration'], level: 'B2', _forms: ['Rücksicht'] },
  { id: 'w-verzichten', headword: 'verzichten', pos: 'Verb', english: ['to do without, to forgo'], level: 'B1', _forms: ['verzichten', 'verzichtet'] },
];
const { index, forms } = buildIndex(entries, 'test');
const s = createSearch(index, forms);

test('exact and prefix matches, article and sich ignored', () => {
  assert.equal(s.search('bewerben')[0].id, 'w-bewerben');
  assert.deepEqual(s.search('bewerb').map(r => r.id), ['w-bewerben', 'w-bewerbung']);
  assert.equal(s.search('die Bewerbung')[0].matched, 'exact');
});
test('inflected forms find the dictionary word', () => {
  assert.equal(s.search('ging')[0].id, 'w-gehen');
  assert.equal(s.search('bewirbst')[0].id, 'w-bewerben');
});
test('umlaut spellings and English', () => {
  assert.equal(s.search('ruecksicht')[0].id, 'w-ruecksicht');
  assert.equal(s.search('to apply')[0].id, 'w-bewerben');
  assert.equal(s.search('forgo')[0].id, 'w-verzichten');
});
test('typos only when nothing else matches', () => {
  const r = s.search('verzichtne');
  assert.equal(r[0].id, 'w-verzichten');
  assert.equal(r[0].matched, 'typo');
});
test('English keys drop brackets and split alternatives', () => {
  assert.deepEqual(englishKeys(['to apply (submit oneself as a candidate)', 'to do without, to forgo']), ['apply', 'do without', 'forgo']);
});
