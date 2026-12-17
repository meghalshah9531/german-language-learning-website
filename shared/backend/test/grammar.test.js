import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createLexicon } from '../src/grammar/lexicon.js';
import { analyseText } from '../src/grammar/fieldmodel.js';
import { checkText, checkAnswer, diffFragment } from '../src/grammar/checker.js';
import { tokenize } from '../src/grammar/fieldmodel.js';
import { WRONG, RIGHT } from './fixtures/grammar-sentences.js';

const lex = createLexicon(JSON.parse(fs.readFileSync(new URL('./fixtures/grammar-lexicon.json', import.meta.url), 'utf8')));
const row = r => [r.type, r.vorfeld, r.linkeKlammer, r.mittelfeld, r.rechteKlammer, r.nachfeld];

test('field model matches the reference table of the original page', () => {
  assert.deepEqual(analyseText('Gestern habe ich mich bei SAP beworben.', lex).map(row), [['Hauptsatz', 'Gestern', 'habe', 'ich mich bei SAP', 'beworben', '']]);
  assert.deepEqual(analyseText('Morgen rufe ich den Kunden an.', lex).map(row), [['Hauptsatz', 'Morgen', 'rufe', 'ich den Kunden', 'an', '']]);
  assert.deepEqual(analyseText('Wir müssen das Angebot bis Freitag fertigstellen.', lex).map(row), [['Hauptsatz', 'Wir', 'müssen', 'das Angebot bis Freitag', 'fertigstellen', '']]);
  assert.deepEqual(analyseText('Wo hast du dich beworben?', lex).map(row), [['Fragesatz', 'Wo', 'hast', 'du dich', 'beworben', '']]);
  assert.deepEqual(analyseText('Hast du dich schon beworben?', lex).map(row), [['Fragesatz', '', 'Hast', 'du dich schon', 'beworben', '']]);
  const two = analyseText('Er sagt, dass er morgen anrufen wird.', lex).map(row);
  assert.deepEqual(two[1], ['Nebensatz', '', 'dass', 'er morgen', 'anrufen wird', '']);
  assert.deepEqual(analyseText('Ich versuche, mehr Deutsch zu sprechen.', lex).map(row)[1], ['Infinitivsatz', '', '', 'mehr Deutsch', 'zu sprechen', '']);
  assert.deepEqual(analyseText('Ruf mich morgen an!', lex).map(row), [['Imperativsatz', '', 'Ruf', 'mich morgen', 'an', '']]);
});

test('word-order, reflexive and preposition rules correct the typical mistakes', async () => {
  for (const [wrong, right] of WRONG) {
    const r = await checkText(wrong, { lex });
    assert.equal(r.corrected, right, wrong);
    assert.equal(r.verdict, 'fehlerhaft', wrong);
    assert.ok(r.errors.length > 0 && r.errors.every(e => e.wrong && e.right && e.explanation && e.explanationEn), wrong);
  }
});

test('correct sentences produce no false alarms', async () => {
  for (const s of RIGHT) {
    const r = await checkText(s, { lex });
    assert.deepEqual(r.errors.map(e => `${e.wrong} → ${e.right}`), [], s);
    assert.equal(r.verdict, 'richtig', s);
    assert.equal(r.corrected, s);
  }
});

test('LanguageTool matches are applied, categorised and combined with our rules', async () => {
  const text = 'Ich freue mich über das Wochenende, weil ich fahre nach Berlin mit meine Frau.';
  const lt = async () => ({ matches: [{ message: 'Die Präposition ‚mit‘ erfordert in der Regel den Dativ.', offset: text.indexOf('meine'), length: 5, replacements: [{ value: 'meiner' }], rule: { id: 'PRAEP_DAT', category: { id: 'GRAMMAR' } } }] });
  const r = await checkText(text, { lex, lt });
  assert.equal(r.corrected, 'Ich freue mich über das Wochenende, weil ich nach Berlin mit meiner Frau fahre.');
  assert.deepEqual(r.errors.map(e => e.category), ['Kasus', 'Wortstellung']);
  assert.deepEqual(r.clauses.map(c => c.type), ['Hauptsatz', 'Nebensatz']);
  assert.equal(r.native, '');
  assert.ok(r.tip);
});

test('minor problems give "fast richtig"; spelling suggestions prefer known words', async () => {
  const text = 'ich gehe morgen in die shule.';
  const lt = async () => ({ matches: [
    { message: 'Dieser Satz fängt nicht mit einem großgeschriebenen Wort an.', offset: 0, length: 3, replacements: [{ value: 'Ich' }], rule: { id: 'UPPERCASE_SENTENCE_START', category: { id: 'CASING' } } },
    { message: 'Möglicher Tippfehler gefunden.', offset: text.indexOf('shule'), length: 5, replacements: [{ value: 'Thule' }, { value: 'schule' }, { value: 'spule' }], rule: { id: 'GERMAN_SPELLER_RULE', category: { id: 'TYPOS' }, issueType: 'misspelling' } },
  ] });
  const known = w => ({ Schule: 300, Spule: 9000 })[w] ?? null;
  const r = await checkText(text, { lex, lt, known });
  assert.equal(r.corrected, 'Ich gehe morgen in die Schule.');
  assert.deepEqual(r.errors.map(e => e.category), ['Großschreibung', 'Rechtschreibung']);
  assert.equal(r.verdict, 'fehlerhaft');
  const r2 = await checkText('ich gehe.', { lex, lt: async () => ({ matches: [{ message: 'x', offset: 0, length: 3, replacements: [{ value: 'Ich' }], rule: { id: 'UPPERCASE_SENTENCE_START', category: { id: 'CASING' } } }] }) });
  assert.equal(r2.verdict, 'fast richtig');
});

test('LanguageTool failure still checks with our rules and says so', async () => {
  const r = await checkText('Ich warte für den Bus.', { lex, lt: async () => { throw new Error('offline'); } });
  assert.equal(r.corrected, 'Ich warte auf den Bus.');
  assert.match(r.warning, /offline/);
});

test('exercise check: verdicts, missing final stop ignored, target must be used', async () => {
  const lt = async () => ({ matches: [{ message: 'Satzzeichen fehlt', offset: 10, length: 0, replacements: [{ value: '.' }], rule: { id: 'PUNCTUATION_PARAGRAPH_END', category: { id: 'PUNCTUATION' } } }] });
  const ok = await checkAnswer({ answer: 'Ich warte', target: 'warten', targetForms: ['warte', 'wartest', 'wartet', 'warten'] }, { lex, lt });
  assert.equal(ok.verdict, 'richtig');
  const miss = await checkAnswer({ answer: 'Ich gehe nach Hause.', target: 'warten', targetForms: ['warte', 'warten'] }, { lex });
  assert.equal(miss.verdict, 'fast richtig');
  assert.equal(miss.targetUsed, false);
  const bad = await checkAnswer({ answer: 'Ich warte für den Bus.', target: 'warten', targetForms: ['warte'] }, { lex });
  assert.equal(bad.verdict, 'falsch');
  assert.equal(bad.corrected, 'Ich warte auf den Bus.');
  assert.equal(bad.natural, '');
});

test('diffFragment shows the smallest change with context for insertions', () => {
  assert.deepEqual(diffFragment(tokenize('Gestern ich habe gearbeitet'), tokenize('Gestern habe ich gearbeitet')), { wrong: 'ich habe', right: 'habe ich' });
  assert.deepEqual(diffFragment(tokenize('Ich bewerbe für'), tokenize('Ich bewerbe mich für')), { wrong: 'bewerbe', right: 'bewerbe mich' });
});
