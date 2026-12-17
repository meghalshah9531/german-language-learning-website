// Readers for the downloaded data sources. Each one streams its file and returns compact plain data.
import fs from 'node:fs';
import zlib from 'node:zlib';
import readline from 'node:readline';
import { spawn } from 'node:child_process';
import { verbDataFromWiktionary, verbReflexive } from '../wiktionary.js';

function lines(file) {
  let input;
  if (file.endsWith('.gz')) input = fs.createReadStream(file).pipe(zlib.createGunzip());
  else if (file.endsWith('.bz2')) input = spawn('bzip2', ['-dc', file], { stdio: ['ignore', 'pipe', 'inherit'] }).stdout;
  else input = fs.createReadStream(file);
  return readline.createInterface({ input, crlfDelay: Infinity });
}

// ------------------------------------------------------------------ frequency list
export async function readFrequency(file) {
  const m = new Map();
  for await (const line of lines(file)) {
    const i = line.lastIndexOf(' ');
    if (i > 0) m.set(line.slice(0, i).toLowerCase(), (m.get(line.slice(0, i).toLowerCase()) || 0) + Number(line.slice(i + 1)));
  }
  return m;
}

// ------------------------------------------------------------------ English Wiktionary (German entries)
export const POS = {
  verb: 'Verb', noun: 'Nomen', adj: 'Adjektiv', adv: 'Adverb', prep: 'Präposition', postp: 'Präposition',
  conj: 'Konjunktion', pron: 'Pronomen', det: 'Pronomen', particle: 'Partikel', intj: 'Partikel',
  phrase: 'Ausdruck', prep_phrase: 'Ausdruck', num: 'Zahlwort', article: 'Artikel',
};
const BAD_SENSE = new Set(['obsolete', 'archaic', 'historical', 'rare', 'nonstandard', 'misspelling', 'proscribed']);
const CASE_EN = { accusative: 'Akk', dative: 'Dat', genitive: 'Gen', nominative: 'Nom' };
const isFormOf = s => s.form_of || s.alt_of || (s.tags || []).some(t => t === 'form-of' || t === 'alt-of');

const NOUN_CASE = { nominative: 'Nominativ', accusative: 'Akkusativ', dative: 'Dativ', genitive: 'Genitiv' };
function nounFromRecord(rec) {
  const forms = rec.forms || [];
  const head = (rec.head_templates || []).find(h => h.name === 'de-noun');
  const g0 = (head?.args?.['1'] || '').split(/[.,]/)[0];
  const tags = (rec.senses || []).flatMap(s => s.tags || []);
  let genus = { m: 'der', f: 'die', n: 'das' }[g0[0]] || null;
  if (!genus) genus = tags.includes('masculine') ? 'der' : tags.includes('feminine') ? 'die' : tags.includes('neuter') ? 'das' : null;
  const pluralOnly = g0 === 'p' || tags.includes('plural-only');
  const sg = {}, pl = {};
  for (const f of forms) {
    const t = f.tags || [];
    if (f.source !== 'declension' || !f.form || f.form === '-' || f.form.endsWith('*')) continue;
    const c = Object.keys(NOUN_CASE).find(k => t.includes(k));
    if (!c) continue;
    if (t.includes('singular') && !sg[NOUN_CASE[c]]) sg[NOUN_CASE[c]] = f.form;
    if (t.includes('plural') && !pl[NOUN_CASE[c]]) pl[NOUN_CASE[c]] = f.form;
  }
  const headPl = forms.find(f => !f.source && (f.tags || []).join() === 'plural')?.form;
  const headGen = forms.find(f => !f.source && (f.tags || []).join() === 'genitive')?.form;
  const full = o => Object.keys(o).length === 4;
  let SG = full(sg) ? sg : null, PL = full(pl) ? pl : null;
  if (!SG && !pluralOnly && headGen) SG = { Nominativ: rec.word, Akkusativ: rec.word, Dativ: rec.word, Genitiv: headGen, approx: true };
  if (!PL && headPl && headPl !== '-') PL = { Nominativ: headPl, Akkusativ: headPl, Dativ: /[ns]$/.test(headPl) ? headPl : headPl + 'n', Genitiv: headPl, approx: true };
  if (pluralOnly) { SG = null; genus = null; }
  return { genus, sg: SG, pl: PL, feminine: forms.find(f => !f.source && (f.tags || []).join() === 'feminine')?.form || null };
}

const ADJ_ROWS = [
  ['Nom. mask.', ['nominative', 'masculine'], 'Mann'],
  ['Akk. mask.', ['accusative', 'masculine'], 'Mann'],
  ['Dat. fem.', ['dative', 'feminine'], 'Frau'],
  ['Nom. neutr.', ['nominative', 'neuter'], 'Kind'],
  ['Nom. Plural', ['nominative', 'plural'], 'Kinder'],
];
const ART_ROW = {
  'Nom. mask.': ['der', 'ein'], 'Akk. mask.': ['den', 'einen'], 'Dat. fem.': ['der', 'einer'], 'Nom. neutr.': ['das', 'ein'], 'Nom. Plural': ['die', 'meine'],
};
function adjectiveFromRecord(rec) {
  const forms = rec.forms || [];
  const find = (...want) => forms.find(f => f.form && f.form !== '-' && want.every(t => (f.tags || []).includes(t)))?.form || null;
  const last = s => s ? s.split(' ').pop() : null;
  const komparativ = find('comparative');
  const superlativ = find('superlative');
  const rows = [];
  for (const [label, tags, noun] of ADJ_ROWS) {
    const strong = find('strong', ...tags);
    const weak = last(find('weak', ...tags));
    const mixed = last(find('mixed', ...tags));
    if (!strong || !weak || !mixed) continue;
    const [def, indef] = ART_ROW[label];
    rows.push({ label, bestimmt: `${def} ${weak} ${noun}`, unbestimmt: `${indef} ${mixed} ${noun}`, ohne: `${strong} ${noun}` });
  }
  return { positiv: rec.word, komparativ, superlativ, steigerbar: !!komparativ, rows };
}

// Prepositions and object cases mentioned in English glosses: "[with bei (+ dative) ‘to a company’]"
const PREP_CASE = { mit: 'Dat', von: 'Dat', zu: 'Dat', bei: 'Dat', aus: 'Dat', nach: 'Dat', seit: 'Dat', gegenüber: 'Dat', für: 'Akk', um: 'Akk', durch: 'Akk', gegen: 'Akk', ohne: 'Akk', wegen: 'Gen', trotz: 'Gen', während: 'Gen' };
export function prepsFromGloss(raw) {
  const out = [];
  const re = /(?:with|along with|or|and)\s+([a-zäöüß]+)\s*(?:\(\+\s*(accusative|dative|genitive)\))?\s*(?:‘([^’]+)’)?/g;
  const br = raw.match(/\[([^\]]+)\]/g) || [];
  for (const b of br) {
    let m;
    while ((m = re.exec(b))) {
      const prep = m[1];
      if (/^(a|an|the|object|dative|accusative|genitive|infinitive|zu-infinitive|clause|dass|ob|sich|reflexive|or|and|both|either)$/.test(prep)) continue;
      const kasus = m[2] ? CASE_EN[m[2]] : PREP_CASE[prep];
      if (!kasus) continue;
      out.push({ prep, case: kasus, meaning: m[3] || '' });
    }
  }
  return out;
}

function compactSenses(rec) {
  const all = (rec.senses || []).filter(s => !isFormOf(s) && (s.glosses || []).length);
  const good = all.filter(s => !(s.tags || []).some(t => BAD_SENSE.has(t)));
  return (good.length ? good : all).slice(0, 8).map(s => ({
    gloss: s.glosses[s.glosses.length - 1],
    raw: (s.raw_glosses || s.glosses)[(s.raw_glosses || s.glosses).length - 1],
    tags: s.tags || [],
    examples: (s.examples || []).filter(e => e.text && (e.english || e.translation) && e.text.length < 160 && e.type !== 'quotation')
      .slice(0, 3).map(e => ({ de: e.text, en: e.english || e.translation, bold: e.bold_text_offsets || null })),
    synonyms: (s.synonyms || []).map(x => x.word).filter(Boolean).slice(0, 8),
    antonyms: (s.antonyms || []).map(x => x.word).filter(Boolean).slice(0, 5),
  }));
}

export function compactRecord(rec) {
  const pos = POS[rec.pos];
  if (!pos || !rec.word) return null;
  const senses = compactSenses(rec);
  if (!senses.length) return null;
  const forms = new Set();
  for (const f of rec.forms || []) {
    const t = f.tags || [];
    if (!f.form || f.form === '-' || t.some(x => x === 'table-tags' || x === 'inflection-template' || x === 'class' || x === 'auxiliary')) continue;
    forms.add(f.form);
  }
  const ipa = (rec.sounds || []).find(s => s.ipa)?.ipa || null;
  const out = {
    word: rec.word, pos, wpos: rec.pos, ipa, senses,
    forms: [...forms],
    derived: (rec.derived || []).map(d => d.word).filter(Boolean).slice(0, 25),
    related: (rec.related || []).map(d => d.word).filter(Boolean).slice(0, 15),
    synonyms: (rec.synonyms || []).map(d => d.word).filter(Boolean).slice(0, 10),
    antonyms: (rec.antonyms || []).map(d => d.word).filter(Boolean).slice(0, 6),
    preps: senses.flatMap(s => prepsFromGloss(s.raw || '')),
  };
  if (rec.pos === 'verb') {
    out.verb = verbDataFromWiktionary(rec);
    out.refl = verbReflexive(rec);
    out.transitive = senses.some(s => s.tags.includes('transitive'));
    out.transitiveGloss = senses.find(s => s.tags.includes('transitive') && !s.tags.includes('reflexive'))?.gloss || null;
    out.dativeObject = senses.slice(0, 2).some(s => /\b(?:with|and|plus) dative\b(?! reflexive)/.test(s.raw || '') && !s.tags.includes('reflexive'));
  } else if (rec.pos === 'noun') out.noun = nounFromRecord(rec);
  else if (rec.pos === 'adj') out.adjective = adjectiveFromRecord(rec);
  return out;
}

export async function readEnWiktionary(file, { onRecord } = {}) {
  const out = [];
  for await (const line of lines(file)) {
    let rec;
    try { rec = JSON.parse(line); } catch { continue; }
    const c = compactRecord(rec);
    if (c) { out.push(c); onRecord?.(c); }
  }
  return out;
}

// ------------------------------------------------------------------ German Wiktionary (only wanted words)
const DE_POS = { verb: 'Verb', noun: 'Nomen', adj: 'Adjektiv', adv: 'Adverb', prep: 'Präposition', conj: 'Konjunktion', pron: 'Pronomen', particle: 'Partikel', intj: 'Partikel', phrase: 'Ausdruck', num: 'Zahlwort', det: 'Pronomen', postp: 'Präposition' };
const DE_BAD = /veraltet|historisch|landschaftlich|regional|schweizerisch|österreichisch|Swiss|Austrian|selten|archaic|obsolete|dated|bildungssprachlich/i;
export async function readDeWiktionary(file, wanted) {
  const out = new Map();
  const re = /^\{"word": "((?:[^"\\]|\\.)*)", "pos": "([a-z_]+)"/;
  for await (const line of lines(file)) {
    const m = re.exec(line);
    if (!m) continue;
    const key = `${m[1]}|${DE_POS[m[2]] || ''}`;
    if (!wanted.has(key) || out.has(key)) continue;
    let rec;
    try { rec = JSON.parse(line); } catch { continue; }
    const senses = (rec.senses || []).filter(s => (s.glosses || []).length);
    const ok = senses.filter(s => !DE_BAD.test((s.tags || []).join(' ') + ' ' + (s.raw_glosses || []).join(' ')));
    const glosses = (ok.length ? ok : senses).map(s => s.glosses[s.glosses.length - 1]).filter(g => g && g.length > 3);
    out.set(key, {
      definitions: glosses.slice(0, 3),
      derived: (rec.derived || []).map(d => d.word).filter(w => w && w.length > 2).slice(0, 15),
      english: [...new Set((rec.translations || []).filter(t => t.lang_code === 'en' && t.word).map(t => t.word))].slice(0, 8),
    });
  }
  return out;
}

// ------------------------------------------------------------------ noun table (CSV)
function parseCsvLine(line) {
  const out = [];
  let cur = '', q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true; else if (c === ',') { out.push(cur); cur = ''; } else cur += c;
  }
  out.push(cur);
  return out;
}
export async function readNouns(file, wanted) {
  const out = new Map();
  let head = null;
  for await (const line of lines(file)) {
    const row = parseCsvLine(line);
    if (!head) { head = row; continue; }
    const lemma = row[0];
    if (!wanted.has(lemma) || out.has(lemma)) continue;
    const get = name => row[head.indexOf(name)] || '';
    const g = get('genus') || get('genus 1');
    const sg = {}, pl = {};
    for (const [csv, de] of [['nominativ', 'Nominativ'], ['akkusativ', 'Akkusativ'], ['dativ', 'Dativ'], ['genitiv', 'Genitiv']]) {
      const s = get(`${csv} singular`) || get(`${csv} singular 1`);
      const p = get(`${csv} plural`) || get(`${csv} plural 1`);
      if (s) sg[de] = s;
      if (p) pl[de] = p;
    }
    out.set(lemma, {
      genus: { m: 'der', f: 'die', n: 'das' }[g] || null,
      sg: Object.keys(sg).length === 4 ? sg : null,
      pl: Object.keys(pl).length === 4 ? pl : null,
    });
  }
  return out;
}

// ------------------------------------------------------------------ Tatoeba
// Returns [{ id, de, en }] for German sentences that have an English translation.
export async function readTatoeba(deuFile, engFile, linksFile) {
  const links = new Map();
  for await (const line of lines(linksFile)) {
    const [d, e] = line.split('\t');
    if (d && e) { if (!links.has(d)) links.set(d, []); links.get(d).push(e); }
  }
  const needEng = new Set([...links.values()].flat());
  const eng = new Map();
  for await (const line of lines(engFile)) {
    const a = line.indexOf('\t'), b = line.indexOf('\t', a + 1);
    const id = line.slice(0, a);
    if (needEng.has(id)) eng.set(id, line.slice(b + 1));
  }
  const out = [];
  for await (const line of lines(deuFile)) {
    const a = line.indexOf('\t'), b = line.indexOf('\t', a + 1);
    const id = line.slice(0, a);
    const ens = (links.get(id) || []).map(x => eng.get(x)).filter(Boolean);
    if (!ens.length) continue;
    ens.sort((x, y) => x.length - y.length);
    out.push({ id: Number(id), de: line.slice(b + 1), en: ens[0] });
  }
  return out;
}
