// Merges the sources into dictionary entries (shared entry format, see shared/README.md).
import { wordId, plain } from '../normalize.js';
import { ruleVerbData, verbWordForms, SEP } from '../conjugate.js';
import { formsFor } from '../forms.js';
import { verbPrepMap, SUGGEST, VERB_PREPS } from '../page-data.js';

// ------------------------------------------------------------------ helpers
const CASE_DE = { Akk: 'Akkusativ', Dat: 'Dativ', Gen: 'Genitiv', Nom: 'Nominativ' };
const PREP_EN = { um: 'for, about', bei: 'at, with', auf: 'on, for', an: 'at, to, of', für: 'for', mit: 'with', über: 'about, over', von: 'of, from', vor: 'of, before', zu: 'to, for', aus: 'of, from', unter: 'from, under', nach: 'for, after', gegen: 'against', ohne: 'without', in: 'in, into', durch: 'through, by', wegen: 'because of', zwischen: 'between' };
const REGISTER = { colloquial: 'umgangssprachlich', informal: 'umgangssprachlich', slang: 'salopp', formal: 'formell', literary: 'gehoben', poetic: 'gehoben', dated: 'veraltend', archaic: 'veraltet', obsolete: 'veraltet', vulgar: 'vulgär', derogatory: 'abwertend', humorous: 'scherzhaft', technical: 'fachsprachlich', jargon: 'fachsprachlich' };
const REFL_PRON = new Set(['mich', 'dich', 'sich', 'uns', 'euch', 'mir', 'dir']);
const SUBCONJ = new Set(['dass', 'weil', 'wenn', 'ob', 'obwohl', 'als', 'nachdem', 'bevor', 'damit', 'da', 'während', 'sobald', 'falls', 'bis', 'seitdem', 'sodass', 'indem', 'ehe', 'solange', 'sofern', 'wie', 'wo', 'warum', 'was', 'wer', 'wann']);
const S = s => new Set(s.split(' '));
const HABEN_PRES = S('habe hast hat haben habt'), SEIN_PRES = S('bin bist ist sind seid');
const HATTE = S('hatte hattest hatten hattet'), WAR = S('war warst waren wart');
const WERDEN = S('werde wirst wird werden werdet'), WURDE = S('wurde wurdest wurden wurdet');
const WUERDE = S('würde würdest würden würdet'), KONJ2AUX = S('hätte hättest hätten hättet wäre wärst wären wärt');
const MODAL = S('kann kannst können könnt muss musst müssen müsst darf darfst dürfen dürft soll sollst sollen sollt will willst wollen wollt mag magst mögen möchte möchtest möchten möchtet konnte musste durfte sollte wollte');
const NAMES = /\b(Tom|Mary|Maria|John|Jack|Ken|Mike|Bill|Lisa|Sami|Layla|Tomás|Toms|Marias)\b/;

const tokenize = text => {
  const out = [];
  const re = /[A-Za-zÄÖÜäöüßéèàáç]+/g;
  let m;
  while ((m = re.exec(text))) out.push({ w: m[0], lw: m[0].toLowerCase(), i: m.index, end: m.index + m[0].length });
  return out;
};

function cleanGloss(g) {
  return String(g || '').replace(/\s*\[[^\]]*\]/g, '').replace(/\s+/g, ' ').replace(/[.;:]+$/, '').trim();
}
function shortGloss(g) {
  let s = cleanGloss(g);
  if (s.length > 70) s = s.split(/;\s*/)[0];
  if (s.length > 80) s = s.slice(0, 77).replace(/\s+\S*$/, '') + ' …';
  return s;
}

// Wrap the marked character ranges in **…**, merging ranges separated only by spaces.
function markRanges(text, ranges) {
  if (!ranges.length) return text;
  ranges = ranges.slice().sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (last && /^\s*$/.test(text.slice(last[1], r[0]))) last[1] = Math.max(last[1], r[1]);
    else merged.push([...r]);
  }
  let out = '', pos = 0;
  for (const [a, b] of merged) { out += text.slice(pos, a) + '**' + text.slice(a, b) + '**'; pos = b; }
  return out + text.slice(pos);
}

// ------------------------------------------------------------------ headword selection
// Rare words that only rank high because they share a spelling with a very common one.
const EXCLUDE = new Set(['einen', 'haten']);
export function selectHeadwords(groups, freq, { limit = 12000, must = new Set() } = {}) {
  groups = groups.slice();
  const claims = new Map();
  const keysOf = g => {
    const ks = new Set([g.word.toLowerCase()]);
    for (const v of g.variants) for (const f of v.forms) {
      if (f.includes(' ')) continue;
      ks.add(f.toLowerCase());
    }
    return ks;
  };
  // A spelling in the frequency list can belong to several words ("hat": haben/haten, "einen": ein/einen,
  // "ich": ich/das Ich). Its count is shared in proportion to each word's weight, refined over a few rounds.
  const nonNoun = new Set(groups.filter(g => g.pos !== 'Nomen').map(g => g.word));
  for (const g of groups) {
    g.keys = [...keysOf(g)];
    g.prior = g.pos === 'Nomen' && nonNoun.has(g.word.toLowerCase()) ? 0.25 : g.pos === 'Artikel' ? 4 : 1;
    g.w = g.prior;
    for (const k of g.keys) { if (!claims.has(k)) claims.set(k, []); claims.get(k).push(g); }
  }
  for (let round = 0; round < 4; round++) {
    const total = new Map();
    for (const [k, list] of claims) total.set(k, list.reduce((a, g) => a + g.w, 0));
    for (const g of groups) {
      let s = 0;
      for (const k of g.keys) { const f = freq.get(k); if (f) s += f * g.w / total.get(k); }
      g.score = s;
    }
    for (const g of groups) g.w = g.prior * Math.sqrt(g.score + 1);
  }
  // A word whose spelling is mainly an inflected form of a far more common word (einen ← ein) drops back.
  const formOwner = new Map();
  for (const g of groups) for (const k of g.keys) {
    if (k === g.word.toLowerCase()) continue;
    if ((formOwner.get(k)?.score || 0) < g.score) formOwner.set(k, g);
  }
  for (const g of groups) {
    const o = formOwner.get(g.word.toLowerCase());
    if (o && o !== g && o.score > g.score * 5) g.score *= 0.05;
  }
  for (const g of groups) { delete g.keys; delete g.w; }
  // Function words with several parts of speech (nicht, und, wie …) become one entry
  const FUNC = new Set(['Adverb', 'Konjunktion', 'Präposition', 'Pronomen', 'Partikel', 'Zahlwort', 'Ausdruck', 'Adjektiv']);
  const byWord = new Map();
  for (const g of groups.slice().sort((a, b) => b.score - a.score)) {
    if (!FUNC.has(g.pos)) continue;
    const main = byWord.get(g.word);
    if (main) { main.variants.push(...g.variants); main.score += g.score; g.merged = true; }
    else byWord.set(g.word, g);
  }
  groups = groups.filter(g => !g.merged);
  const ok = g => {
    if (g.pos === 'Artikel' || EXCLUDE.has(g.word)) return false;
    if (must.has(g.word)) return true;
    if (g.word.includes(' ') || /\d|[^A-Za-zÄÖÜäöüß-]/.test(g.word) || g.word.length < 2) return false;
    if (/^[A-ZÄÖÜ]{2,}$/.test(g.word) || /^-|-$/.test(g.word)) return false;
    const v = g.variants[0];
    if (v.senses.every(s => s.tags.some(t => /abbreviation|initialism|acronym|surname|given-name|letter/.test(t)))) return false;
    return g.score > 0;
  };
  const pick = groups.filter(ok).sort((a, b) => b.score - a.score);
  const chosen = pick.slice(0, limit);
  const have = new Set(chosen);
  for (const g of pick.slice(limit)) if (must.has(g.word) && !have.has(g)) chosen.push(g);
  chosen.forEach((g, i) => { g.rank = i + 1; });
  return chosen;
}

export function mustIncludeWords() {
  const m = new Set();
  for (const s of SUGGEST) if (!s.startsWith('to ')) m.add(s.replace(/^(sich|der|die|das)\s+/, ''));
  for (const [v] of VERB_PREPS) m.add(v.replace(/^sich\s+/, '').replace(/^es handelt sich$/, 'handeln').replace(/^Angst haben$/, 'Angst'));
  return m;
}

export const levelForRank = r => r <= 700 ? 'A1' : r <= 1800 ? 'A2' : r <= 4000 ? 'B1' : r <= 7500 ? 'B2' : 'C1';

// ------------------------------------------------------------------ example sentences
export function makeExampleIndex(pairs, entries) {
  // formLower -> [entry index]
  const formMap = new Map();
  entries.forEach((e, i) => { for (const f of e._forms) { const k = f.toLowerCase(); if (!formMap.has(k)) formMap.set(k, []); formMap.get(k).push(i); } });
  const cand = entries.map(() => []);
  for (let p = 0; p < pairs.length; p++) {
    const de = pairs[p].de;
    if (de.length > 110 || de.length < 12) continue;
    const seen = new Set();
    for (const t of tokenize(de)) {
      const list = formMap.get(t.lw);
      if (!list) continue;
      for (const i of list) {
        if (seen.has(i)) continue;
        seen.add(i);
        if (cand[i].length < 600) cand[i].push(p);
      }
    }
  }
  return cand;
}

function labelVerbSentence(toks, text, vd) {
  const lw = toks.map(t => t.lw);
  const has = set => lw.some(w => set.has(w));
  const part2 = (vd.part2 || '').toLowerCase(), inf = vd.infinitive.toLowerCase();
  const hasPart2 = lw.includes(part2) || (vd.sep && lw.includes(part2.slice(vd.sep.length)));
  const praet = new Set(vd.praet.map(x => x.toLowerCase())), pres = new Set(vd.pres.map(x => x.toLowerCase()));
  const konj2 = new Set(vd.konj2.map(x => x.toLowerCase()).filter(x => !praet.has(x)));
  if (/!\s*$/.test(text) && vd.impDu && lw[0] === vd.impDu.toLowerCase()) return 'Imperativ';
  if (has(WUERDE) || (has(KONJ2AUX) && hasPart2) || lw.some(w => konj2.has(w))) return 'Konjunktiv II';
  if ((has(WERDEN) || has(WURDE)) && hasPart2 && !has(HABEN_PRES) && !has(SEIN_PRES)) return 'Passiv';
  if (hasPart2 && (has(HABEN_PRES) || has(SEIN_PRES))) return 'Perfekt';
  if (hasPart2 && (has(HATTE) || has(WAR))) return 'Plusquamperfekt';
  if (has(WERDEN) && lw.includes(inf)) return 'Futur I';
  if (lw.some(w => praet.has(w) && !pres.has(w))) return 'Präteritum';
  if ((vd.zuInf && lw.includes(vd.zuInf.toLowerCase())) || lw.some((w, i) => w === 'zu' && lw[i + 1] === inf)) return 'zu-Infinitiv';
  if (lw.slice(1).some(w => SUBCONJ.has(w)) && /,/.test(text)) return 'Nebensatz';
  if (/\?\s*$/.test(text)) return 'Frage';
  if (has(MODAL) && lw.includes(inf)) return 'Modalverb';
  return 'Präsens';
}
function labelOther(toks, text) {
  if (/\?\s*$/.test(text)) return 'Frage';
  if (toks.slice(1).some(t => SUBCONJ.has(t.lw)) && /,/.test(text)) return 'Nebensatz';
  if (/!\s*$/.test(text)) return 'Ausruf';
  return 'Aussage';
}

// Check one sentence for an entry; returns { ranges, score, label } or null.
function matchSentence(e, pair, ctx) {
  const toks = tokenize(pair.de);
  const forms = e._formSet;
  const ranges = [];
  let hit = -1;
  toks.forEach((t, i) => {
    if (!forms.has(t.lw)) return;
    const isCap = t.w[0] !== t.w[0].toLowerCase();
    if (e.pos === 'Nomen' && !isCap) return;
    if (e.pos !== 'Nomen' && isCap && i > 0 && !ctx.allCapsOk) return;
    ranges.push([t.i, t.end]);
    if (hit < 0) hit = i;
  });
  if (hit < 0) return null;
  const g = e.grammar || {};
  const vd = g.verb;
  if (vd) {
    const clauseEnd = j => { for (let k = j + 1; k < toks.length; k++) if (/[,.;!?]/.test(pair.de.slice(toks[k - 1].end, toks[k].i))) return k - 1; return toks.length - 1; };
    if (vd.sep) {
      // joined form (anmelden, angemeldet, anzumelden) or split form + particle at the end of the clause
      const joined = toks.some(t => e._joined.has(t.lw));
      if (!joined) {
        const end = clauseEnd(hit);
        const sepWords = vd.sep.split(' ');
        const last = toks[end];
        if (!last || last.lw !== sepWords[sepWords.length - 1]) return null;
        ranges.push([last.i, last.end]);
      }
    } else {
      // a simplex verb must not be part of a separable verb ("meldet … an" is anmelden, not melden)
      const end = clauseEnd(hit);
      const last = toks[end];
      if (end > hit && last && ctx.sepParticles(vd.infinitive).has(last.lw)) return null;
    }
    if (g.reflexive) {
      const r = toks.findIndex((t, i) => REFL_PRON.has(t.lw) && Math.abs(i - hit) <= 4);
      if (r < 0) return null;
      ranges.push([toks[r].i, toks[r].end]);
    }
  }
  const n = toks.length;
  let score = Math.abs(n - 8) + (NAMES.test(pair.de) ? 4 : 0) + (/["„“«»]/.test(pair.de) ? 3 : 0) + (pair.en.length > 120 ? 3 : 0);
  if (n < 4) score += 6;
  const label = vd ? labelVerbSentence(toks, pair.de, vd) : labelOther(toks, pair.de);
  return { ranges, score, label, toks };
}

function chooseExamples(e, candidates, pairs, ctx, max = 7) {
  const scored = [];
  for (const p of candidates) {
    const m = matchSentence(e, pairs[p], ctx);
    if (m) scored.push({ p, ...m });
  }
  scored.sort((a, b) => a.score - b.score || pairs[a.p].de.length - pairs[b.p].de.length);
  const out = [], used = new Set(), byLabel = new Map();
  for (const s of scored) { if (!byLabel.has(s.label)) byLabel.set(s.label, []); byLabel.get(s.label).push(s); }
  // round-robin over labels so tenses and sentence types vary
  const labels = [...byLabel.keys()];
  while (out.length < max && labels.some(l => byLabel.get(l).length)) {
    for (const l of labels) {
      const list = byLabel.get(l);
      while (list.length && used.has(pairs[list[0].p].de.toLowerCase())) list.shift();
      const s = list.shift();
      if (!s) continue;
      used.add(pairs[s.p].de.toLowerCase());
      out.push({ de: markRanges(pairs[s.p].de, s.ranges), en: pairs[s.p].en, tense: s.label, src: 'tatoeba', id: pairs[s.p].id });
      if (out.length >= max) break;
    }
  }
  return { examples: out, scored };
}

// ------------------------------------------------------------------ prepositions, patterns, cases
function prepositionInfo(e, w, scored, pairs, curated) {
  const list = [];
  const seen = new Set();
  for (const p of [...(curated || []), ...(w.preps || [])]) {
    const k = p.prep + p.case;
    if (seen.has(k) || list.length >= 5) continue;
    seen.add(k);
    list.push(p);
  }
  const g = e.grammar || {};
  const sich = g.reflexive ? 'sich ' : '';
  const verb = w.word;
  const prepositions = [], patterns = [];
  for (const p of list) {
    const ex = scored.find(s => s.toks.some(t => t.lw === p.prep));
    const meaning = p.meaning || PREP_EN[p.prep] || '';
    prepositions.push({ prep: p.prep, case: p.case, meaning, example: ex ? plain(pairs[ex.p].de) : '', exampleEn: ex ? pairs[ex.p].en : '' });
    if (e.pos === 'Verb') {
      const obj = p.case === 'Dat' ? (p.prep === 'bei' || p.prep === 'mit' ? 'jdm./etw.' : 'etw.') : 'etw.';
      patterns.push({
        pattern: `${sich}${p.prep} ${obj} (${p.case}) ${verb}`,
        meaning: p.meaning || (p.note ? p.note : `${shortGloss(w.senses[0].gloss).replace(/\s*\([^)]*\)/g, '')} (${p.prep} …)`),
        example: ex ? markRanges(pairs[ex.p].de, ex.ranges) : '',
        exampleEn: ex ? pairs[ex.p].en : '',
      });
    }
  }
  if (e.pos === 'Verb') {
    const plainEx = scored.find(s => !list.some(p => s.toks.some(t => t.lw === p.prep)));
    if (w.dativeObject) patterns.unshift({ pattern: `${sich}jdm. (Dat) ${verb}`, meaning: shortGloss(w.senses[0].gloss), example: plainEx ? markRanges(pairs[plainEx.p].de, plainEx.ranges) : '', exampleEn: plainEx ? pairs[plainEx.p].en : '' });
    else if (w.transitive && !g.reflexive) patterns.unshift({ pattern: `etw. (Akk) ${verb}`, meaning: shortGloss(w.transitiveGloss || w.senses[0].gloss), example: plainEx ? markRanges(pairs[plainEx.p].de, plainEx.ranges) : '', exampleEn: plainEx ? pairs[plainEx.p].en : '' });
    else if (g.reflexive && !list.length) patterns.unshift({ pattern: `sich (${g.reflexive}) ${verb}`, meaning: shortGloss(w.senses[0].gloss), example: plainEx ? markRanges(pairs[plainEx.p].de, plainEx.ranges) : '', exampleEn: plainEx ? pairs[plainEx.p].en : '' });
  }
  // German explanation of the cases involved
  const parts = [];
  if (g.reflexive) parts.push(`Das Reflexivpronomen steht im ${g.reflexive === 'Dat' ? 'Dativ (mir, dir, sich …)' : 'Akkusativ (mich, dich, sich …)'}.`);
  if (e.pos === 'Verb' && w.dativeObject) parts.push('Das Objekt steht im Dativ (Wem?).');
  else if (e.pos === 'Verb' && w.transitive && !g.reflexive) parts.push('Das direkte Objekt steht im Akkusativ (Wen? Was?).');
  if (list.length) parts.push(list.map((p, i) => `${i ? 'nach' : 'Nach'} „${p.prep}“ ${i ? 'der' : 'folgt hier der'} ${CASE_DE[p.case] || p.case} (${p.case})`).join(', ') + '.');
  if (e.pos === 'Präposition') {
    const c = { mit: 'Dat', von: 'Dat', zu: 'Dat', bei: 'Dat', aus: 'Dat', nach: 'Dat', seit: 'Dat', gegenüber: 'Dat', ab: 'Dat', außer: 'Dat', für: 'Akk', um: 'Akk', durch: 'Akk', gegen: 'Akk', ohne: 'Akk', bis: 'Akk', entlang: 'Akk', wegen: 'Gen', trotz: 'Gen', während: 'Gen', statt: 'Gen', innerhalb: 'Gen', außerhalb: 'Gen' }[w.word];
    const wechsel = ['an', 'auf', 'hinter', 'in', 'neben', 'über', 'unter', 'vor', 'zwischen'].includes(w.word);
    if (c) parts.push(`„${w.word}“ steht mit dem ${CASE_DE[c]} (${c}).`);
    if (wechsel) parts.push(`„${w.word}“ ist eine Wechselpräposition: Wo? → Dativ (Dat), Wohin? → Akkusativ (Akk).`);
  }
  return { prepositions, patterns: patterns.slice(0, 5), cases: parts.join(' ') };
}

const CURATED_SICH = new Set(VERB_PREPS.filter(([v]) => /^sich /.test(v)).map(([v]) => v.slice(5)));
const SUGGEST_SICH = new Set(SUGGEST.filter(v => /^sich /.test(v)).map(v => v.slice(5)));

// ------------------------------------------------------------------ one entry
export function buildEntry(group, ctx) {
  const variants = group.variants;
  // primary variant: separable verbs first for homographs (umgehen = "deal with"), then most senses
  const sorted = variants.slice().sort((a, b) => {
    if ((a.pos === group.pos) !== (b.pos === group.pos)) return a.pos === group.pos ? -1 : 1;
    if (a.verb && b.verb && !!a.verb.sep !== !!b.verb.sep) return a.verb.sep ? -1 : 1;
    return b.senses.length - a.senses.length;
  });
  const w = sorted[0];
  const de = ctx.dewikt.get(`${w.word}|${w.pos}`) || null;
  const grammar = {};
  let headword = w.word, gender = null;
  if (w.pos === 'Verb') {
    const vd = w.verb || ruleVerbData(w.word, ctx.verbTable);
    let r = w.refl || { mode: 'nein', kasus: null, headwordSich: false };
    // The page's curated lists name the reflexive verb ("sich freuen", "sich beschweren"): use that headword
    if (!r.headwordSich && r.mode !== 'nein' && (CURATED_SICH.has(w.word) || SUGGEST_SICH.has(w.word))) r = { ...r, headwordSich: true, kasus: r.kasus || 'Akk' };
    grammar.verb = vd;
    grammar.reflexive = r.headwordSich ? r.kasus : null;
    grammar.reflexivMode = r.mode;
    grammar.reflexivKasus = r.kasus;
    if (vd.aux.startsWith('haben') && w.transitive && vd.type !== 'Modalverb') {
      grammar.passive = r.headwordSich && w.transitiveGloss ? { note: `Nur ohne „sich“ in der Bedeutung „${shortGloss(w.transitiveGloss)}“. „sich ${w.word}“ hat kein Passiv.` } : true;
    }
    const notes = [];
    if (vd.aux === 'haben/sein' || vd.aux === 'sein/haben') { const [a, b] = vd.aux.split('/'); notes.push(`Perfekt meist mit „${a}“, in manchen Bedeutungen auch mit „${b}“.`); }
    const other = sorted.find(v => v !== w && v.verb && !!v.verb.sep !== !!vd.sep);
    if (other) notes.push(`Es gibt auch „${w.word}“ ${other.verb.sep ? 'trennbar' : 'untrennbar'} (${other.verb.pres[2]}${other.verb.sep ? ' ' + other.verb.sep : ''}, ${other.verb.part2}): ${shortGloss(other.senses[0].gloss)}.`);
    if (notes.length) grammar.note = notes.join(' ');
    if (grammar.reflexive) headword = 'sich ' + w.word;
  } else if (w.pos === 'Nomen') {
    let n = w.noun || { genus: null, sg: null, pl: null };
    const csv = ctx.nouns.get(w.word);
    if (csv) {
      if (!n.genus && csv.genus) n = { ...n, genus: csv.genus };
      if ((!n.sg || n.sg.approx) && csv.sg) n = { ...n, sg: csv.sg };
      if ((!n.pl || n.pl.approx) && csv.pl) n = { ...n, pl: csv.pl };
    }
    const hin = [];
    if (n.feminine) hin.push(`Weibliche Form: die ${n.feminine}.`);
    grammar.noun = { genus: n.genus, sg: n.sg ? { Nominativ: n.sg.Nominativ, Akkusativ: n.sg.Akkusativ, Dativ: n.sg.Dativ, Genitiv: n.sg.Genitiv } : null, pl: n.pl ? { Nominativ: n.pl.Nominativ, Akkusativ: n.pl.Akkusativ, Dativ: n.pl.Dativ, Genitiv: n.pl.Genitiv } : null, hinweis: hin.join(' ') };
    gender = n.genus;
    headword = n.genus ? `${n.genus} ${w.word}` : (n.pl ? `die ${w.word}` : w.word);
  } else if (w.pos === 'Adjektiv' && w.adjective) {
    grammar.adjective = w.adjective;
    const adv = variants.find(v => v.pos === 'Adverb');
    if (adv) grammar.note = 'Wird auch als Adverb gebraucht.';
  }

  const senses = w.senses;
  const english = [];
  // a reflexive headword ("sich freuen") lists its reflexive meanings first
  const reflFirst = ss => grammar.reflexive ? [...ss.filter(s => s.tags.includes('reflexive')), ...ss.filter(s => !s.tags.includes('reflexive'))] : ss;
  for (const v of sorted) for (const s of (v === w ? reflFirst(v.senses) : v.senses)) {
    const g = shortGloss(s.gloss);
    if (g && !english.includes(g) && english.length < 4) english.push(g);
  }
  const reg = senses[0].tags.map(t => REGISTER[t]).find(Boolean) || 'neutral';
  const sounds = w.ipa ? (w.ipa.startsWith('/') || w.ipa.startsWith('[') ? w.ipa : `[${w.ipa}]`) : '';

  const entry = {
    id: wordId(headword),
    headword, pos: w.pos, gender,
    level: levelForRank(group.rank),
    levelEstimated: true,
    ipa: sounds,
    english,
    definition: de?.definitions?.[0] ? de.definitions[0].replace(/\s*\[\d+\]\s*/g, ' ').trim() : '',
    definitions: (de?.definitions || []).slice(0, 3).map(d => d.replace(/\s*\[\d+\]\s*/g, ' ').trim()),
    definitionEn: cleanGloss(reflFirst(senses)[0].raw || reflFirst(senses)[0].gloss),
    register: reg,
    usage: [],
    cases: '', prepositions: [], patterns: [],
    examples: [],
    collocations: [], synonyms: [], antonyms: [], wordFamily: [],
    mistakes: [], tip: '', exercises: [],
    grammar,
    rank: group.rank,
    sources: ['wiktionary'],
  };
  // forms the word can take in a sentence
  const forms = new Set([w.word]);
  if (grammar.verb) verbWordForms(grammar.verb).forEach(f => f.split(' ').length === 1 && forms.add(f));
  else for (const v of variants) for (const f of v.forms) if (!f.includes(' ')) forms.add(f);
  entry._forms = [...forms];
  entry._formSet = new Set([...forms].map(f => f.toLowerCase()));
  entry._joined = new Set();
  if (grammar.verb?.sep) {
    const sep = grammar.verb.sep.replace(/ /g, '');
    for (const f of [...grammar.verb.pres, ...grammar.verb.praet]) entry._joined.add((sep + f).toLowerCase());
    [grammar.verb.infinitive, grammar.verb.part2, grammar.verb.zuInf].forEach(f => f && entry._joined.add(f.toLowerCase()));
  }
  entry._w = w;
  entry._variants = sorted;
  return entry;
}

// Second pass, after the example index exists: examples, prepositions, word field.
export function finishEntry(e, candidates, pairs, ctx) {
  const w = e._w;
  const { examples, scored } = chooseExamples(e, candidates, pairs, ctx, 7);
  // Wiktionary's own examples first (they belong to a specific meaning)
  const wikt = [];
  for (const s of w.senses.slice(0, 3)) for (const x of s.examples) {
    if (wikt.length >= 2 || x.de.length > 120) continue;
    let ranges = (x.bold || []).map(([a, b]) => [a, b]);
    if (!ranges.length) { const m = matchSentence(e, { de: x.de, en: x.en }, ctx); if (m) ranges = m.ranges; }
    wikt.push({ de: markRanges(x.de, ranges), en: x.en, tense: e.grammar.verb ? labelVerbSentence(tokenize(x.de), x.de, e.grammar.verb) : labelOther(tokenize(x.de), x.de), src: 'wiktionary' });
  }
  e.examples = [...wikt, ...examples].slice(0, 7);
  if (examples.length) e.sources.push('tatoeba');

  const curated = e.pos === 'Verb' || e.pos === 'Nomen' ? ctx.verbPreps[w.word] : null;
  Object.assign(e, prepositionInfo(e, w, scored, pairs, curated));

  const withArticle = word => {
    const n = ctx.nounGender.get(word);
    return n ? `${n} ${word}` : word;
  };
  const de = ctx.dewikt.get(`${w.word}|${w.pos}`) || {};
  const fam = new Set();
  // forms of the word itself (participles, the capitalised infinitive) are not family members
  const own = new Set([w.word.toLowerCase()]);
  if (w.verb) for (const f of [w.verb.part1, w.verb.part2, w.verb.infinitive]) if (f) own.add(f.toLowerCase());
  for (const x of [...(w.derived || []), ...(de.derived || []), ...(w.related || [])]) {
    if (!x || own.has(x.toLowerCase()) || x.split(' ').length > 1 || fam.size >= 8) continue;
    fam.add(withArticle(x));
  }
  e.wordFamily = [...fam];
  const syn = new Set();
  for (const x of [...w.senses.slice(0, 2).flatMap(s => s.synonyms), ...(w.synonyms || [])]) if (x && x !== w.word && syn.size < 6) syn.add(withArticle(x));
  e.synonyms = [...syn];
  const ant = new Set();
  for (const x of [...w.senses.slice(0, 3).flatMap(s => s.antonyms), ...(w.antonyms || [])]) if (x && x !== w.word && ant.size < 4) ant.add(withArticle(x));
  e.antonyms = [...ant];
  const col = new Set();
  for (const x of [...(w.derived || []), ...(w.related || [])]) {
    if (x && x.split(' ').length > 1 && x.split(' ').length <= 5 && col.size < 6) col.add(x);
  }
  e.collocations = [...col];
  // English search keys from Wiktionary and the German Wiktionary's translations
  e._englishKeys = [...new Set([...e._variants.flatMap(v => v.senses.slice(0, 4).map(s => cleanGloss(s.gloss))), ...(de.english || [])])];
  return e;
}

// Drop the build-only fields before writing.
export function publicEntry(e) {
  const out = {};
  for (const [k, v] of Object.entries(e)) if (!k.startsWith('_')) out[k] = v;
  return out;
}

export function sepParticlesFactory(allVerbWords) {
  const cache = new Map();
  return inf => {
    if (cache.has(inf)) return cache.get(inf);
    const s = new Set();
    for (const p of SEP) if (allVerbWords.has(p + inf)) s.add(p);
    cache.set(inf, s);
    return s;
  };
}

export { formsFor, verbPrepMap };
