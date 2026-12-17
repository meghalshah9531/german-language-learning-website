import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { buildVerbForms, ruleVerbData, verbWordForms, IRREGULAR } from '../src/conjugate.js';
import { verbDataFromWiktionary, verbReflexive } from '../src/wiktionary.js';

const fx = JSON.parse(fs.readFileSync(new URL('./fixtures/wiktionary-verbs.json', import.meta.url)));
const demo = JSON.parse(fs.readFileSync(new URL('./fixtures/demo-forms-sich-bewerben.json', import.meta.url)));
const wikt = (w, i = 0) => verbDataFromWiktionary(fx[w][i]);

test('sich bewerben matches the original page tables exactly', () => {
  const rec = fx.bewerben[0];
  const r = verbReflexive(rec);
  assert.equal(r.headwordSich, true);
  assert.equal(r.kasus, 'Akk');
  const v = buildVerbForms(verbDataFromWiktionary(rec), { reflexive: 'Akk', reflexivMode: r.mode });
  for (const k of ['stammformen', 'hilfsverb', 'typ', 'trennbar', 'reflexivKasus', 'partizip1', 'partizip2', 'zuInfinitiv', 'indikativ', 'konjunktiv1', 'konjunktiv2', 'imperativ']) {
    assert.deepEqual(v[k], demo.verb[k], k);
  }
  // The original said "immer"; Wiktionary also lists "etw. bewerben" (to advertise), so it is optional.
  assert.equal(v.reflexiv, 'optional');
});

test('separable verb word order', () => {
  const v = buildVerbForms(wikt('anmelden'), { reflexive: 'Akk' });
  assert.equal(v.trennbar, true);
  assert.deepEqual(v.indikativ['Präsens'].slice(0, 2), ['melde mich an', 'meldest dich an']);
  assert.equal(v.indikativ['Perfekt'][2], 'hat sich angemeldet');
  assert.equal(v.indikativ['Futur I'][0], 'werde mich anmelden');
  assert.equal(v.imperativ.Sie, 'Melden Sie sich an!');
  assert.equal(v.zuInfinitiv, 'sich anzumelden');
  assert.equal(verbReflexive(fx.anmelden[0]).mode, 'optional');
});

test('homographs: separable and inseparable umgehen', () => {
  const a = buildVerbForms(wikt('umgehen', 0));
  const b = buildVerbForms(wikt('umgehen', 1));
  const [insep, sep] = a.trennbar ? [b, a] : [a, b];
  assert.equal(insep.stammformen, 'umgehen – umgeht – umging – hat umgangen');
  assert.equal(sep.stammformen, 'umgehen – geht um – ging um – ist umgegangen');
  assert.equal(sep.indikativ['Futur II'][0], 'werde umgegangen sein');
});

test('modal verb has no imperative', () => {
  const v = buildVerbForms(wikt('können'));
  assert.equal(v.typ, 'Modalverb');
  assert.deepEqual(v.imperativ, { du: null, ihr: null, Sie: null, wir: null });
  assert.equal(v.indikativ['Präsens'][0], 'kann');
});

test('sein-verbs use sein in compound tenses', () => {
  const v = buildVerbForms(wikt('gehen'));
  assert.equal(v.indikativ['Perfekt'][0], 'bin gegangen');
  assert.equal(v.konjunktiv1['Perfekt'][1], 'seist gegangen');
  assert.equal(v.konjunktiv2['Plusquamperfekt'][3], 'wären gegangen');
  assert.equal(v.imperativ.du, 'Geh!');
});

test('rules: weak verb spelling', () => {
  const cases = {
    arbeiten: ['arbeitest', 'arbeitete', 'gearbeitet'],
    atmen: ['atmest', 'atmete', 'geatmet'],
    öffnen: ['öffnest', 'öffnete', 'geöffnet'],
    lernen: ['lernst', 'lernte', 'gelernt'],
    tanzen: ['tanzt', 'tanzte', 'getanzt'],
    sammeln: ['sammelst', 'sammelte', 'gesammelt'],
    ändern: ['änderst', 'änderte', 'geändert'],
    studieren: ['studierst', 'studierte', 'studiert'],
    antworten: ['antwortest', 'antwortete', 'geantwortet'],
  };
  for (const [inf, [du, pr, p2]] of Object.entries(cases)) {
    const d = ruleVerbData(inf);
    assert.deepEqual([d.pres[1], d.praet[0], d.part2], [du, pr, p2], inf);
  }
  assert.equal(ruleVerbData('sammeln').pres[0], 'sammle');
});

test('rules: prefixes on top of a verb table', () => {
  const table = { werben: wikt('bewerben') && { ...ruleVerbData('werben'), ...{
    pres: ['werbe', 'wirbst', 'wirbt', 'werben', 'werbt', 'werben'], praet: ['warb', 'warbst', 'warb', 'warben', 'warbt', 'warben'],
    konj1: ['werbe', 'werbest', 'werbe', 'werben', 'werbet', 'werben'], konj2: ['würbe', 'würbest', 'würbe', 'würben', 'würbet', 'würben'],
    impDu: 'wirb', part2: 'geworben', type: 'stark' } }, melden: ruleVerbData('melden'), antworten: ruleVerbData('antworten') };
  const be = ruleVerbData('bewerben', table);
  assert.equal(be.pres[2], 'bewirbt');
  assert.equal(be.part2, 'beworben');
  assert.equal(be.konj2[0], 'bewürbe');
  const an = ruleVerbData('anwerben', table);
  assert.equal(an.sep, 'an');
  assert.equal(an.part2, 'angeworben');
  assert.equal(an.zuInf, 'anzuwerben');
  const ab = ruleVerbData('abmelden', table);
  assert.equal(ab.part2, 'abgemeldet');
  // never split "antworten" into an + tworten
  assert.equal(ruleVerbData('antworten', table).sep, '');
  assert.equal(ruleVerbData('beantworten', table).part2, 'beantwortet');
});

test('irregular verbs are built in', () => {
  assert.equal(ruleVerbData('sein').pres[2], 'ist');
  assert.equal(buildVerbForms(ruleVerbData('wissen')).indikativ['Präsens'][0], 'weiß');
  assert.ok(Object.keys(IRREGULAR).length >= 11);
});

test('word forms for the search index include separated and joined forms', () => {
  const forms = verbWordForms(wikt('anmelden'));
  for (const f of ['meldet', 'angemeldet', 'anmeldet', 'anzumelden', 'meldete']) assert.ok(forms.includes(f), f);
});
