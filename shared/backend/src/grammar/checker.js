// Grammar checking without AI: LanguageTool for spelling, agreement, case and conjugation, plus our
// own rules for the mistakes LanguageTool does not catch (verb position, missing "sich", wrong
// preposition after a verb). Shared by the server and the static (browser) build.
//
//   checkText(text, ctx)   → Satz-Check result, same shape as the original page's satzPrompt answer
//   checkAnswer(item, ctx) → exercise feedback, same shape as one result of the original checkPrompt
//
// ctx = { lt: async text => LanguageTool JSON (optional), lex: createLexicon(...), known: word => rank|null (optional) }
import { tokenize, detok, sentences, splitClauses, analyseClause, analyseText, joinClauses, SUBJ_PRON, COORD, isCap } from './fieldmodel.js';

export const CATEGORIES = ['Wortstellung', 'Kasus', 'Artikel', 'Adjektivendung', 'Präposition', 'Verbform', 'Konjugation', 'Rechtschreibung', 'Großschreibung', 'Zeichensetzung', 'Wortwahl', 'Stil'];
const MINOR = new Set(['Stil', 'Zeichensetzung', 'Großschreibung']);

const EN = {
  Wortstellung: 'Word order: a word is in the wrong position.',
  Kasus: 'Wrong case – check which case the preposition or verb needs.',
  Artikel: 'The article does not match the noun (gender, number or case).',
  Adjektivendung: 'The adjective ending must match the article, gender, number and case.',
  Präposition: 'This verb or expression needs a different preposition.',
  Verbform: 'Wrong verb form.',
  Konjugation: 'The verb ending must match the subject.',
  Rechtschreibung: 'Spelling mistake.',
  Großschreibung: 'Capitalisation: nouns and the first word of a sentence start with a capital letter.',
  Zeichensetzung: 'Punctuation mistake.',
  Wortwahl: 'Another word fits better here.',
  Stil: 'Correct, but this sounds better.',
};
const TIP = {
  Wortstellung: 'Hauptsatz: konjugiertes Verb auf Position 2. Nebensatz: konjugiertes Verb ans Ende. Nebensatz zuerst? Dann gilt: Verb, Komma, Verb.',
  Kasus: 'Lerne Präpositionen mit ihrem Kasus: mit, bei, von, zu, aus, nach, seit + Dativ; für, um, durch, gegen, ohne + Akkusativ.',
  Artikel: 'Lerne jedes Nomen mit Artikel und Plural: der Tisch, die Tische.',
  Adjektivendung: 'Nach der/die/das endet das Adjektiv auf -e oder -en; nach ein/kein/mein zeigt das Adjektiv das Genus: ein guter Tag, ein gutes Jahr.',
  Präposition: 'Lerne Verben immer zusammen mit Präposition und Kasus: sich freuen auf + Akk, sich beschweren über + Akk.',
  Verbform: 'Achte auf die ganze Verbform: reflexive Verben brauchen ihr Pronomen (ich bewerbe mich), im Perfekt steht das Partizip II am Ende.',
  Konjugation: 'Achte auf die Endung: ich -e, du -st, er/sie/es -t, wir -en, ihr -t, sie/Sie -en. Starke Verben ändern oft den Vokal: ich bewerbe → du bewirbst.',
  Rechtschreibung: 'Prüfe Umlaute (ä, ö, ü) und ß – und schreib Nomen groß.',
  Großschreibung: 'Alle Nomen und der Satzanfang werden großgeschrieben.',
  Zeichensetzung: 'Vor Nebensätzen (weil, dass, wenn, obwohl …) steht immer ein Komma.',
  Wortwahl: 'Schau im Wörterbuch nach typischen Verbindungen und Beispielsätzen.',
  Stil: 'Lies deinen Satz laut – kurze, klare Sätze klingen am natürlichsten.',
};
const TIP_OK = 'Sehr gut! Probier als Nächstes einen Nebensatz mit „obwohl“ oder „nachdem“.';

const ARTICLE = /^(der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines|kein|keine|keinen|keinem|keiner|keines|mein|meine|meinen|meinem|meiner|meines|dein|deine|deinen|deinem|deiner|deines|sein|seine|seinen|seinem|seiner|seines|ihr|ihre|ihren|ihrem|ihrer|ihres|unser|unsere|unseren|unserem|unserer|unseres|euer|eure|euren|eurem|eurer|eures|dieser|diese|diesen|diesem|dieses|jeder|jede|jeden|jedem|jedes)$/i;
const REFL_PRON = new Set(['mich', 'dich', 'sich', 'uns', 'euch', 'mir', 'dir']);
const REFL_FOR = { ich: ['mich', 'mir'], du: ['dich', 'dir'], wir: ['uns', 'uns'], ihr: ['euch', 'euch'] };
const PREP_CASE = { für: 'Akk', um: 'Akk', durch: 'Akk', gegen: 'Akk', ohne: 'Akk', mit: 'Dat', von: 'Dat', zu: 'Dat', bei: 'Dat', aus: 'Dat', nach: 'Dat', seit: 'Dat' };
const PREP_OBJ = new Set(['für', 'an', 'auf', 'über', 'um', 'von', 'mit', 'nach', 'zu', 'vor', 'bei']);
const TIME_WORD = /^(uhr|woche|wochen|jahr|jahren|jahre|tag|tagen|tage|monat|monaten|stunde|stunden|minute|minuten|arbeit|feierabend|pause|urlaub|kurzem|langem|allem)$/i;
const FOCUS = new Set(['nur', 'auch', 'sogar', 'selbst', 'gerade', 'besonders', 'genau', 'ausgerechnet', 'noch']);
const FRONT_ADV = new Set(['gestern', 'heute', 'morgen', 'dann', 'danach', 'deshalb', 'deswegen', 'darum', 'trotzdem', 'jetzt', 'leider', 'hier', 'dort', 'manchmal', 'oft', 'immer', 'normalerweise', 'zuerst', 'später', 'damals', 'außerdem', 'also', 'plötzlich', 'natürlich', 'vielleicht', 'bald', 'endlich', 'nun', 'abends', 'morgens', 'montags', 'sonst', 'dabei', 'dafür', 'daher', 'inzwischen', 'schließlich', 'zum']);

const mk = t => ({ t, lw: t.toLowerCase(), word: /[A-Za-zÄÖÜäöüß\d]/.test(t[0]) });
function withProps(tokens, from) { tokens.sep = from.sep; tokens.joined = from.joined; return tokens; }
function move(T, from, to) { const a = T.slice(); const [x] = a.splice(from, 1); a.splice(to > from ? to - 1 : to, 0, x); return a; }

// The smallest changed fragment between two token lists, with one word of context for insertions.
export function diffFragment(a, b) {
  let p = 0;
  while (p < a.length && p < b.length && a[p].t === b[p].t) p++;
  let s = 0;
  while (s < a.length - p && s < b.length - p && a[a.length - 1 - s].t === b[b.length - 1 - s].t) s++;
  let a0 = p, a1 = a.length - s, b0 = p, b1 = b.length - s;
  if (a0 === a1 || b0 === b1) { if (a0 > 0) { a0--; b0--; } else { a1++; b1++; } }
  return { wrong: detok(a.slice(a0, a1)), right: detok(b.slice(b0, b1)) };
}

// ------------------------------------------------------------------ our rules
// Each rule gets the clause analysis and returns { tokens, category, explanation, explanationEn } or null.
const RULES = [
  // Missing reflexive pronoun: "Ich bewerbe für die Stelle" → "Ich bewerbe mich für die Stelle"
  function missingReflexive(a, c) {
    const T = a.tokens, info = a.info;
    if (T.some(t => REFL_PRON.has(t.lw))) return null;
    let v = -1;
    for (let j = a.start; j < T.length; j++) {
      const x = info[j];
      if (!x || !x.reflMode || !(x.curatedSich || x.reflMode === 'i')) continue;
      const preps = new Set([...x.curated, ...x.preps].map(p => p.split(':')[0]));
      if (T.some(t => preps.has(t.lw))) { v = j; break; }
    }
    if (v < 0) return null;
    const x = info[v];
    const subj = T.find(t => SUBJ_PRON.has(t.lw) && t.t !== 'Sie');
    const dat = x.reflKasus === 'Dat' ? 1 : 0;
    let pron = 'sich';
    if (subj && REFL_FOR[subj.lw]) pron = REFL_FOR[subj.lw][dat];
    else if (!subj && a.type === 'Imperativsatz' && !T.some(t => t.t === 'Sie')) pron = dat ? 'dir' : 'dich';
    let at;
    if (a.type === 'Nebensatz' || a.type === 'Infinitivsatz') {
      at = a.left;
      if (SUBJ_PRON.has(T[at]?.lw)) at++;
      else if (T[at] && (ARTICLE.test(T[at].lw) || isCap(T[at]))) { let k = at; while (k < Math.min(T.length, at + 4) && !isCap(T[k])) k++; if (isCap(T[k]) && k < v) at = k + 1; }
    } else {
      const f = a.fin >= 0 ? a.fin : v;
      at = f + 1;
      if (T[at] && (SUBJ_PRON.has(T[at].lw) || T[at].t === 'Sie')) at++;
    }
    const tokens = T.slice(); tokens.splice(at, 0, mk(pron));
    return {
      tokens, category: 'Verbform',
      explanation: `„sich ${x.word}“ ist reflexiv: Du brauchst das Reflexivpronomen („${pron}“).`,
      explanationEn: `"sich ${x.word}" is a reflexive verb, so it needs the reflexive pronoun ("${pron}").`,
    };
  },
  // Wrong preposition after a verb from the curated list: "sich beschweren für" → "über"
  function verbPreposition(a, c) {
    const T = a.tokens, info = a.info;
    for (let j = a.start; j < T.length; j++) {
      const x = info[j];
      if (!x || !x.curated.length) continue;
      const curated = x.curated.map(p => p.split(':'));
      const allowed = new Set([...curated.map(p => p[0]), ...x.preps.map(p => p.split(':')[0])]);
      if (T.some(t => allowed.has(t.lw))) return null;
      for (let k = a.start; k < T.length - 1; k++) {
        const p = T[k].lw;
        if (!PREP_OBJ.has(p) || k === j) continue;
        const next = T[k + 1];
        if (!next.word || info[k + 1] || /^\d/.test(next.t) || (isCap(next) && !ARTICLE.test(next.lw)) || TIME_WORD.test(next.lw) || T.slice(k + 1, k + 4).some(t => TIME_WORD.test(t.lw))) continue;
        if (/^(hause|haus)$/i.test(next.lw)) continue;
        const want = PREP_CASE[p];
        const rep = curated.find(q => want && q[1] === want) || curated[0];
        const tokens = T.slice(); tokens[k] = mk(rep[0]);
        const sich = x.curatedSich ? 'sich ' : '';
        return {
          tokens, category: 'Präposition',
          explanation: `Man sagt „${sich}${x.word} ${rep[0]} + ${rep[1]}“, nicht „${p}“.`,
          explanationEn: `The verb "${sich}${x.word}" takes "${rep[0]}" (+ ${rep[1] === 'Akk' ? 'accusative' : rep[1] === 'Dat' ? 'dative' : 'genitive'}), not "${p}".`,
        };
      }
      return null;
    }
    return null;
  },
  // A subordinate clause (or um…zu) at the start fills the Vorfeld: the main clause starts with the verb.
  function verbAfterFrontedClause(a, c) {
    if (a.type !== 'Hauptsatz' || c.i === 0 || c.clause.joined || a.fin <= a.start) return null;
    if (!c.prev.length || !c.prev.every(p => p.type === 'Nebensatz' || p.type === 'Infinitivsatz')) return null;
    const vf = a.tokens.slice(a.start, a.fin);
    if (vf.length > 4 || /^(dann|so)$/.test(vf[0].lw) || a.info.slice(a.start, a.fin).some(Boolean)) return null;
    return {
      tokens: move(a.tokens, a.fin, a.start), category: 'Wortstellung',
      explanation: 'Steht der Nebensatz am Anfang, ist er das Vorfeld. Danach kommt sofort das konjugierte Verb: Verb, Komma, Verb.',
      explanationEn: 'When a sentence starts with a subordinate clause, the main clause starts with the conjugated verb.',
    };
  },
  // Verb second: "Gestern ich habe …" → "Gestern habe ich …"
  function verbSecond(a) {
    if (a.type !== 'Hauptsatz' || a.fin < 0) return null;
    const T = a.tokens, s = a.start, f = a.fin;
    if (f - s < 2) return null;
    let to = -1;
    if (SUBJ_PRON.has(T[f - 1].lw) && !COORD.has(T[f - 2].lw) && !FOCUS.has(T[f - 2].lw) && T[f - 2].word && !a.info.slice(s, f).some(Boolean)) to = f - 1;
    // "Heute der Kunde hat angerufen": adverb, then a subject noun phrase
    if (FRONT_ADV.has(T[s].lw) && T[s].lw !== 'zum' && (ARTICLE.test(T[s + 1].lw) || SUBJ_PRON.has(T[s + 1].lw)) && !a.info.slice(s, f).some(Boolean)) to = s + 1;
    if (to < 0) return null;
    return {
      tokens: move(T, f, to), category: 'Wortstellung',
      explanation: `Im Hauptsatz steht das konjugierte Verb auf Position 2. Steht „${detok(T.slice(s, to))}“ am Anfang, kommt das Subjekt nach dem Verb.`,
      explanationEn: 'In a main clause the conjugated verb comes second; if something else comes first, the subject follows the verb.',
    };
  },
  // Verb last in subordinate clauses: "weil wir haben ein Problem" → "weil wir ein Problem haben"
  function verbFinal(a, c) {
    if (a.type !== 'Nebensatz') return null;
    const T = a.tokens, info = a.info, l = a.left;
    let end = T.length - 1;
    for (let k = l + 1; k < T.length; k++) if (/^(als|wie)$/.test(T[k].lw) && info.slice(l, k).some(Boolean) && !info.slice(k).some(Boolean)) { end = k - 1; break; }
    const verbs = [];
    for (let j = l; j <= end; j++) if (info[j]) verbs.push(j);
    if (!verbs.length) return null;
    const conj = T[a.start].t, conjText = /^(der|die|das|dem|den|denen|deren|dessen|welche[rnms]?)$/i.test(conj) || T[a.left - 1] !== T[a.start]
      ? 'Im Relativsatz' : `Nach „${conj.toLowerCase()}“`;
    const out = (tokens) => ({
      tokens, category: 'Wortstellung',
      explanation: `${conjText} steht das konjugierte Verb am Ende des Satzes.`,
      explanationEn: 'In a subordinate clause the conjugated verb goes to the end.',
    });
    if (info[end]) {
      let cs = end;
      while (cs - 1 >= l && (info[cs - 1] || T[cs - 1].lw === 'zu')) cs--;
      const outside = verbs.filter(j => j < cs && info[j].kind !== 'n');
      if (!outside.length) return null;
      return out(move(T, outside[0], end + 1));
    }
    // something follows the last verb
    const fins = verbs.filter(j => info[j].kind !== 'n');
    if (!fins.length) return null;
    const f = fins[0];
    const later = verbs.filter(j => j > f);
    if (later.length) return out(move(T, f, later[later.length - 1] + 1));
    if (f > l && info[f - 1] && info[f - 1].kind === 'n') return null; // "… gekommen ist mit seiner Frau": a Nachfeld
    // separable particle at the end: "weil ich rufe ihn morgen an" → "anrufe"
    const last = T[end];
    if (end > f && !isCap(last) && !info[end] && c.lex.hasVerb(last.lw + info[f].word)) {
      const joined = c.lex.lookup(last.lw + T[f].lw);
      if (joined) {
        const a2 = T.slice(); a2.splice(end, 1, mk(last.lw + T[f].lw)); a2.splice(f, 1);
        return out(a2);
      }
    }
    return out(move(T, f, end + 1));
  },
  // Prepositional phrase after the second verb part: "wir gehen spazieren in dem Park"
  function rightBracketLast(a) {
    if (!a.right || (a.type !== 'Hauptsatz' && a.type !== 'Fragesatz')) return null;
    const T = a.tokens, [rA, rB] = a.right;
    const nf = T.slice(rB + 1);
    if (!nf.length || nf.length > 6 || !PREP_OBJ.has(nf[0].lw) && !/^(in|im|am|ins|zum|zur|beim|vom|unter|neben|hinter|zwischen|gegen|ohne|durch|aus|seit)$/.test(nf[0].lw)) return null;
    if (nf.some(t => !t.word)) return null;
    const out = [...T.slice(0, rA), ...nf, ...T.slice(rA, rB + 1)];
    return {
      tokens: out, category: 'Wortstellung',
      explanation: `Der zweite Verbteil („${detok(T.slice(rA, rB + 1))}“) steht am Ende des Satzes. Ergänzungen wie „${detok(nf)}“ kommen davor ins Mittelfeld.`,
      explanationEn: 'The second part of the verb (participle, infinitive or prefix) goes to the end; objects and phrases come before it.',
    };
  },
];

function applyRules(text, lex) {
  const errors = [];
  let out = '', pos = 0;
  for (const s of sentences(text)) {
    const at = text.indexOf(s, pos);
    out += text.slice(pos, at);
    pos = at + s.length;
    const endMark = (s.match(/[.!?]+$/) || [''])[0];
    const clauses = splitClauses(s, lex);
    let changed = false;
    const prev = [];
    clauses.forEach((clause, i) => {
      const opts = { lex, first: i === 0, endMark: endMark.slice(-1) || '.', afterComma: i > 0 && !clause.joined };
      let a = analyseClause(clause, opts);
      for (let round = 0; round < 4; round++) {
        let hit = null;
        for (const rule of RULES) { hit = rule(a, { i, prev, clause: clauses[i], lex }); if (hit) break; }
        if (!hit) break;
        const before = clauses[i];
        const after = withProps(hit.tokens, before);
        errors.push({ ...diffFragment(before, after), category: hit.category, explanation: hit.explanation, explanationEn: hit.explanationEn });
        clauses[i] = after;
        changed = true;
        a = analyseClause(after, opts);
      }
      prev.push(a);
    });
    out += changed ? joinClauses(clauses, endMark) : s;
  }
  out += text.slice(pos);
  return { text: out, errors };
}

// ------------------------------------------------------------------ LanguageTool
function categorize(m, wrong, right) {
  const id = m.rule?.id || '', cat = m.rule?.category?.id || '', msg = m.message || '';
  if (cat === 'CASING') return 'Großschreibung';
  if (cat === 'TYPOS' || m.rule?.issueType === 'misspelling') return 'Rechtschreibung';
  if (cat === 'PUNCTUATION' || cat === 'TYPOGRAPHY') return 'Zeichensetzung';
  if (/STYLE|REDUNDANCY|COLLOQUIALISMS|EMPFEHLUNGEN|GENDER_NEUTRALITY/.test(cat)) return 'Stil';
  if (cat === 'CONFUSED_WORDS' || cat === 'SEMANTICS' || cat === 'IDIOMS') return 'Wortwahl';
  if (/PRAEP_(DAT|AKK|GEN)|_KASUS|CASE/.test(id) || /\b(Dativ|Akkusativ|Genitiv|Nominativ)\b/.test(msg)) return 'Kasus';
  if (/PRAEP|PREP/.test(id)) return 'Präposition';
  if (/VERBAGREEMENT|KONJUGATION|AGREEMENT_VERB|SUBJECT_VERB|VERB_AGREEMENT/.test(id)) return 'Konjugation';
  if (/WORD_ORDER|POSITION|STELLUNG|SATZBAU/.test(id)) return 'Wortstellung';
  if (/AGREEMENT|ART_|DET_|ADJ/.test(id)) {
    const A = tokenize(wrong).filter(t => t.word), B = tokenize(right).filter(t => t.word);
    const k = A.findIndex((t, i) => !B[i] || t.lw !== B[i].lw);
    if (k >= 0 && ARTICLE.test(A[k].lw)) return 'Artikel';
    if (k >= 0 && B[k] && !isCap(A[k]) && A[k].lw.slice(0, 3) === B[k].lw.slice(0, 3)) return 'Adjektivendung';
    return 'Kasus';
  }
  if (/VERB|PARTIZIP|INFINITIV|PERFEKT|HILFSVERB/.test(id)) return 'Verbform';
  return 'Wortwahl';
}

function chooseReplacement(m, wrong, text, known) {
  const reps = (m.replacements || []).map(r => r.value).filter(v => v !== undefined).slice(0, 8);
  if (!reps.length) return null;
  if (!known || m.rule?.issueType !== 'misspelling' || /\s/.test(wrong)) return reps[0];
  const before = text.slice(Math.max(0, m.offset - 12), m.offset).trim().split(/\s+/).pop() || '';
  const afterArticle = ARTICLE.test(before);
  let best = null, bestScore = Infinity;
  reps.slice(0, 6).forEach((r, i) => {
    for (const cand of afterArticle && !isCap(mk(r)) ? [r[0].toUpperCase() + r.slice(1), r] : [r]) {
      const rank = known(cand);
      if (rank == null) continue;
      const score = rank / 1000 + i * 2 + (cand === r ? 0 : -1);
      if (score < bestScore) { best = cand; bestScore = score; }
    }
  });
  return best || reps[0];
}

async function languageTool(text, ctx, { ignoreFinalStop }) {
  if (!ctx.lt) return { text, errors: [], unavailable: false };
  let json;
  try { json = await ctx.lt(text); } catch (e) { return { text, errors: [], unavailable: e.message || 'LanguageTool ist nicht erreichbar.' }; }
  const ms = (json.matches || []).slice().sort((x, y) => x.offset - y.offset);
  const keep = [];
  let lastEnd = -1;
  for (const m of ms) {
    if (m.offset < lastEnd) continue;
    if (ignoreFinalStop && /PARAGRAPH_END|PUNCTUATION_PARAGRAPH_END/.test(m.rule?.id || '')) continue;
    const wrong = text.substr(m.offset, m.length);
    const right = chooseReplacement(m, wrong, text, ctx.known);
    if (right == null || right === wrong) continue;
    keep.push({ m, wrong, right });
    lastEnd = m.offset + m.length;
  }
  let out = text;
  for (const k of keep.slice().reverse()) out = out.slice(0, k.m.offset) + k.right + out.slice(k.m.offset + k.m.length);
  const errors = keep.map(({ m, wrong, right }) => {
    const category = categorize(m, wrong, right);
    return { wrong, right, category, explanation: m.message.replace(/\s+/g, ' ').trim(), explanationEn: EN[category] };
  });
  return { text: out, errors, unavailable: false };
}

// ------------------------------------------------------------------ public API
function summary(errors) {
  if (!errors.length) return { level: 'ok', tip: TIP_OK };
  const major = errors.find(e => !MINOR.has(e.category));
  return { level: major ? 'bad' : 'minor', tip: TIP[(major || errors[0]).category] };
}

export async function checkText(text, ctx) {
  const input = String(text || '').slice(0, 3000);
  const lt = await languageTool(input, ctx, { ignoreFinalStop: false });
  const own = applyRules(lt.text, ctx.lex);
  const errors = [...lt.errors, ...own.errors];
  const sum = summary(errors);
  return {
    verdict: sum.level === 'ok' ? 'richtig' : sum.level === 'minor' ? 'fast richtig' : 'fehlerhaft',
    corrected: own.text,
    errors,
    clauses: analyseText(own.text, ctx.lex),
    native: '',
    tip: sum.tip,
    ...(lt.unavailable ? { warning: `Rechtschreibung und Grammatik konnten nicht geprüft werden (${lt.unavailable}). Geprüft wurden nur Wortstellung, Reflexivpronomen und Präpositionen.` } : {}),
  };
}

// item = { task, answer, target, targetForms: [lowercase forms] }
export async function checkAnswer(item, ctx) {
  const answer = String(item.answer || '').slice(0, 1000);
  const lt = await languageTool(answer, ctx, { ignoreFinalStop: true });
  const own = applyRules(lt.text, ctx.lex);
  const errors = [...lt.errors, ...own.errors];
  const sum = summary(errors);
  const forms = new Set((item.targetForms || []).map(f => f.toLowerCase()));
  const used = !forms.size || tokenize(answer).some(t => forms.has(t.lw));
  let verdict = sum.level === 'ok' ? 'richtig' : sum.level === 'minor' ? 'fast richtig' : 'falsch';
  const ex = errors.slice(0, 2).map(e => `${e.wrong} → ${e.right}: ${e.explanation}`);
  const exEn = [...new Set(errors.slice(0, 2).map(e => e.explanationEn))];
  if (!used) {
    if (verdict === 'richtig') verdict = 'fast richtig';
    ex.push(`Du hast „${item.target}“ nicht benutzt.`);
    exEn.push(`You did not use "${item.target}".`);
  }
  if (!ex.length) { ex.push('Sehr gut – der Satz ist korrekt.'); exEn.push('Well done – the sentence is correct.'); }
  return {
    verdict, corrected: own.text, explanation: ex.join(' '), explanationEn: exEn.join(' '), natural: '', errors, targetUsed: used,
    ...(lt.unavailable ? { warning: lt.unavailable } : {}),
  };
}

export async function checkAnswers(items, ctx) {
  const results = [];
  for (const [i, it] of items.entries()) results.push({ n: i + 1, ...(await checkAnswer(it, ctx)) });
  const bad = results.flatMap(r => r.errors);
  return { results, tip: summary(bad).tip };
}
