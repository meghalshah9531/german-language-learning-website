import test from 'node:test';
import assert from 'node:assert/strict';
import { slug, normHW, wordId, idiomId, fold, searchKey, editDistance } from '../src/normalize.js';

test('IDs match the original page', () => {
  assert.equal(wordId('sich bewerben'), 'w-bewerben');
  assert.equal(wordId('die Voraussetzung'), 'w-voraussetzung');
  assert.equal(wordId('Bescheid geben'), 'w-bescheid-geben');
  assert.equal(wordId('berücksichtigen'), 'w-beruecksichtigen');
  assert.equal(idiomId('jdm. die Daumen drücken'), 'r-jdm-die-daumen-druecken');
  assert.equal(slug('Straße'), 'strasse');
  assert.equal(normHW('Der Zusammenhang.'), 'zusammenhang');
});

test('search keys fold umlauts, ß, articles, sich and "to"', () => {
  assert.equal(searchKey('Die Rücksicht'), 'ruecksicht');
  assert.equal(searchKey('ruecksicht'), 'ruecksicht');
  assert.equal(searchKey('sich gewöhnen'), 'gewoehnen');
  assert.equal(searchKey('to deal with'), 'deal with');
  assert.equal(fold('groß'), fold('gross'));
  assert.equal(fold('Café'), 'cafe');
});

test('edit distance with cut-off', () => {
  assert.equal(editDistance('bewerben', 'bewerbem'), 1);
  assert.equal(editDistance('verzichten', 'verzichtne'), 2);
  assert.equal(editDistance('haus', 'katzenklo', 2), 3);
});
