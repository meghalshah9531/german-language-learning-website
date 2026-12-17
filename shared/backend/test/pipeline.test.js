import test from 'node:test';
import assert from 'node:assert/strict';
import { prepsFromGloss } from '../src/pipeline/read-sources.js';
import { levelForRank, mustIncludeWords } from '../src/pipeline/build-entries.js';
import { formsFor } from '../src/forms.js';

test('prepositions and cases are read from glosses', () => {
  const p = prepsFromGloss('(reflexive) to apply [with bei (+ dative) ‘to a company’, along with um (+ accusative) or für (+ accusative) ‘for a position’]');
  assert.deepEqual(p.map(x => x.prep + ':' + x.case), ['bei:Dat', 'um:Akk', 'für:Akk']);
  assert.equal(p[0].meaning, 'to a company');
  assert.deepEqual(prepsFromGloss('to help [with dative ‘someone’ and bei (+ dative) ‘with’]').map(x => x.prep), ['bei']);
});
test('levels from frequency rank', () => {
  assert.equal(levelForRank(100), 'A1');
  assert.equal(levelForRank(3000), 'B1');
  assert.equal(levelForRank(11000), 'C1');
});
test('every word the original page links to is required', () => {
  const m = mustIncludeWords();
  for (const w of ['bewerben', 'Voraussetzung', 'verzichten', 'handeln', 'Angst', 'umgehen']) assert.ok(m.has(w), w);
});
test('noun forms with articles, n-declension detected', () => {
  const f = formsFor({ headword: 'der Kollege', grammar: { noun: { genus: 'der', sg: { Nominativ: 'Kollege', Akkusativ: 'Kollegen', Dativ: 'Kollegen', Genitiv: 'Kollegen' }, pl: { Nominativ: 'Kollegen', Akkusativ: 'Kollegen', Dativ: 'Kollegen', Genitiv: 'Kollegen' } } } });
  assert.equal(f.kind, 'noun');
  assert.equal(f.noun.deklination.Dativ.sg, 'dem Kollegen');
  assert.equal(f.noun.genitiv, 'des Kollegen');
  assert.equal(f.noun.nDeklination, true);
});
