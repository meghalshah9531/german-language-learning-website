// A simplified, rule-based topological field model (Feldermodell) for German, plus the word-order
// rules LanguageTool does not check. Works on single sentences; long or unusual sentences can be
// analysed wrongly, which is why the interface labels the table "vereinfacht".

export const SUBCONJ = new Set(['dass', 'weil', 'ob', 'obwohl', 'wenn', 'als', 'nachdem', 'bevor', 'damit', 'da', 'während', 'sobald', 'falls', 'bis', 'seitdem', 'sodass', 'indem', 'ehe', 'solange', 'sofern', 'obgleich', 'wohingegen']);
export const WWORDS = new Set(['wie', 'wo', 'was', 'wer', 'wen', 'wem', 'wessen', 'warum', 'wann', 'wohin', 'woher', 'weshalb', 'wieso', 'welche', 'welcher', 'welches', 'welchen', 'welchem', 'womit', 'wofür', 'worüber', 'worauf', 'wozu']);
export const RELPRON = new Set(['der', 'die', 'das', 'dem', 'den', 'denen', 'deren', 'dessen', 'welche', 'welcher', 'welches', 'welchem', 'welchen']);
const AMBIG = new Set(['da', 'als', 'bis', 'während', 'seitdem']);
export const COORD = new Set(['und', 'aber', 'oder', 'denn', 'sondern']);
export const INFCONJ = new Set(['um', 'ohne', 'statt', 'anstatt']);
export const SUBJ_PRON = new Set(['ich', 'du', 'er', 'sie', 'es', 'wir', 'ihr', 'man']);
const NEVER_VERB = new Set(['die', 'der', 'das', 'den', 'dem', 'des', 'ein', 'eine', 'einen', 'einem', 'einer', 'eines', 'ich', 'du', 'er', 'sie', 'es', 'wir', 'ihr', 'mich', 'dich', 'sich', 'uns', 'euch', 'mir', 'dir', 'ihm', 'ihn', 'nicht', 'auch', 'noch', 'schon', 'sehr', 'mit', 'für', 'auf', 'an', 'in', 'zu', 'von', 'bei', 'nach', 'über', 'um', 'aus', 'vor', 'und', 'oder', 'aber', 'dass', 'weil', 'wenn', 'als', 'wie', 'so', 'da', 'hier', 'dann', 'heute', 'morgen', 'gestern', 'mal', 'nur', 'jetzt']);

// ---------------------------------------------------------------- tokens
export function tokenize(text) {
  const out = [];
  const re = /[A-Za-zÄÖÜäöüßéèàáç]+(?:-[A-Za-zÄÖÜäöüß]+)*|\d+(?:[.,]\d+)?|[^\sA-Za-zÄÖÜäöüß\d]/g;
  let m;
  while ((m = re.exec(text))) out.push({ t: m[0], lw: m[0].toLowerCase(), word: /[A-Za-zÄÖÜäöüß\d]/.test(m[0][0]) });
  return out;
}
export function detok(tokens) {
  let s = '';
  for (const tk of tokens) {
    const t = typeof tk === 'string' ? tk : tk.t;
    if (!s) s = t;
    else if (/^[.,;:!?)\]»“]$/.test(t) || /[(\[„«]$/.test(s)) s += t;
    else s += ' ' + t;
  }
  return s;
}

export function sentences(text) {
  const out = [];
  const re = /[^.!?]+[.!?]*/g;
  let m;
  while ((m = re.exec(text))) if (m[0].trim()) out.push(m[0].trim());
  return out;
}

// ---------------------------------------------------------------- clauses
export const PREP = new Set(['mit', 'für', 'auf', 'an', 'in', 'zu', 'von', 'bei', 'nach', 'über', 'um', 'aus', 'vor', 'ohne', 'gegen', 'durch', 'unter', 'hinter', 'neben', 'zwischen', 'seit', 'wegen', 'trotz', 'während', 'außer', 'gegenüber']);
const POSS = /^(mein|dein|unser|eur)(e|en|em|er|es)$/;
export const isCap = tk => tk && tk.word && tk.t[0] !== tk.t[0].toLowerCase();

// toks/i: the token list and position, so that the neighbours can rule a reading out
function verbInfo(toks, i, lex) {
  const tok = toks[i];
  if (!tok.word || NEVER_VERB.has(tok.lw)) return null;
  if (i > 0 && isCap(tok)) return null; // capitalised mid-clause: a noun
  // "mit meine Frau", "meinen Bruder": a possessive, not the verb "meinen"
  if (POSS.test(tok.lw) && (PREP.has(toks[i - 1]?.lw) || (isCap(toks[i + 1]) && toks[i + 1].lw !== 'sie'))) return null;
  return lex.lookup(tok.t);
}
export const verbInfos = (toks, lex) => toks.map((_, i) => verbInfo(toks, i, lex));

// Splits one sentence into clause token lists.
export function splitClauses(sentence, lex) {
  const toks = tokenize(sentence);
  const segs = [];
  let cur = [], sep = '';
  const push = () => { if (cur.length) { cur.sep = sep; segs.push(cur); } cur = []; };
  for (const tk of toks) {
    if (tk.t === ',' || tk.t === ';' || tk.t === ':') { push(); sep = tk.t; continue; }
    if (/^[.!?]$/.test(tk.t)) continue;
    cur.push(tk);
  }
  push();
  const hasVerb = seg => verbInfos(seg, lex).some(Boolean);
  // a segment without a verb belongs to the previous clause (lists, appositions)
  const merged = [];
  for (const s of segs) {
    if (merged.length && !hasVerb(s) && !INFCONJ.has(s[0].lw)) merged[merged.length - 1].push({ t: s.sep, lw: s.sep, word: false }, ...s);
    else merged.push(s);
  }
  // split two main clauses joined by und/aber/oder when both halves have a finite verb
  const out = [];
  for (const s of merged) {
    let split = -1;
    for (let i = 2; i < s.length - 1; i++) {
      if (!COORD.has(s[i].lw)) continue;
      const left = s.slice(0, i), right = s.slice(i + 1);
      const fin = seg => verbInfos(seg, lex).some(v => v && v.kind !== 'n');
      if (fin(left) && fin(right) && right.some(t => SUBJ_PRON.has(t.lw) || (t.word && t.t[0] !== t.t[0].toLowerCase()))) { split = i; break; }
    }
    if (split > 0) { const l = s.slice(0, split); l.sep = s.sep; out.push(l); const r = s.slice(split); r.sep = ''; r.joined = true; out.push(r); }
    else out.push(s);
  }
  return out;
}

// "mehr Deutsch zu sprechen", "morgen anzurufen": no subject, and the only verb is a zu-infinitive
function isInfClause(T, info) {
  if (T.some(t => SUBJ_PRON.has(t.lw))) return false;
  const last = T.length - 1;
  if (!info[last]) return false;
  const zuBefore = last > 0 && T[last - 1].lw === 'zu';
  const joined = info[last].kind !== 'f' && /zu/.test(T[last].lw.slice(1, -2)) && !/^zu/.test(info[last].word);
  if (!zuBefore && !joined) return false;
  return !info.some((v, i) => v && i !== last && v.kind === 'f');
}

// Classifies a clause and fills the fields. Returns { type, conj, tokens, fin, right:[a,b], fields }.
export function analyseClause(tokens, { lex, first, endMark, afterComma }) {
  let start = 0, conj = '';
  if (COORD.has(tokens[0]?.lw) && tokens.length > 2) { conj = tokens[0].t; start = 1; }
  const T = tokens.slice(start);
  const lw0 = T[0]?.lw;
  const info = verbInfos(T, lex);
  let type = 'Hauptsatz';
  // "Da habe ich …", "Während der Pause habe ich …": adverb or preposition, not a conjunction
  const fronted = AMBIG.has(lw0) && T.slice(1, 6).some((t, k) => info[k + 1] && info[k + 1].kind !== 'n' && (k === 0 || SUBJ_PRON.has(T[k + 2]?.lw)));
  if (SUBCONJ.has(lw0) && !fronted || (afterComma && (WWORDS.has(lw0) || RELPRON.has(lw0) || (T[1] && RELPRON.has(T[1].lw) && /^(mit|in|an|auf|von|zu|bei|für|über|um|aus|nach)$/.test(lw0))))) type = 'Nebensatz';
  else if (INFCONJ.has(lw0) || (afterComma && isInfClause(T, info))) type = 'Infinitivsatz';
  else if (endMark === '?' && first) type = 'Fragesatz';
  else if (endMark === '!' && info[0] && first) type = 'Imperativsatz';
  if (type === 'Nebensatz' && RELPRON.has(lw0) && !afterComma) type = 'Hauptsatz';

  const fields = { vorfeld: '', linkeKlammer: '', mittelfeld: '', rechteKlammer: '', nachfeld: '' };
  let fin = -1, rA = -1, rB = -1, left = 0;
  const isVerbAt = i => !!info[i];
  if (type === 'Nebensatz' || type === 'Infinitivsatz') {
    // linke Klammer: the conjunction (or relative pronoun with its preposition)
    let l = 1;
    if (type === 'Infinitivsatz' && !INFCONJ.has(lw0)) l = 0;
    if (type === 'Nebensatz' && T[1] && RELPRON.has(T[1].lw) && !SUBCONJ.has(lw0) && !RELPRON.has(lw0)) l = 2;
    fields.linkeKlammer = detok(T.slice(0, l));
    left = l;
    // rechte Klammer: the verb cluster at the end (zu + infinitive included)
    let b = T.length - 1;
    while (b >= l && !isVerbAt(b) && !/^(als|wie)$/.test(T[b].lw)) b--;
    let nach = T.length;
    for (let i = l; i < T.length; i++) if (/^(als|wie)$/.test(T[i].lw) && i > l + 1 && isVerbAt(i - 1)) { nach = i; break; }
    if (nach < T.length) b = nach - 1;
    if (b >= l && isVerbAt(b)) {
      let a = b;
      while (a - 1 >= l && (isVerbAt(a - 1) || T[a - 1].lw === 'zu')) a--;
      rA = a; rB = b;
      fields.rechteKlammer = detok(T.slice(a, b + 1));
      fields.mittelfeld = detok(T.slice(l, a));
      fields.nachfeld = detok(T.slice(b + 1));
      fin = info.slice(a, b + 1).findIndex(v => v && v.kind !== 'n');
      if (fin >= 0) fin += a;
    } else fields.mittelfeld = detok(T.slice(l));
  } else {
    // main clause, question or imperative: the first finite verb is the linke Klammer
    // At the start of a sentence the first word may be a capitalised noun ("Essen ist fertig"),
    // so in a first main clause position 0 is only used when nothing else fits.
    let order = [...T.keys()];
    if (type === 'Hauptsatz' && first) order = [...order.slice(1), 0];
    for (const i of order) if (info[i] && info[i].kind !== 'n') { fin = i; break; }
    if (fin >= 0) {
      fields.vorfeld = detok(T.slice(0, fin));
      fields.linkeKlammer = T[fin].t;
      left = fin + 1;
      // rechte Klammer: separable particle of the finite verb or the last non-finite verb cluster
      const fv = info[fin];
      let b = -1;
      for (let i = T.length - 1; i > fin; i--) {
        if (fv.sep && T[i].lw === fv.sep.split(' ').pop()) { b = i; break; }
        // "Ruf mich an": the particle of a separable verb the finite form did not resolve to
        if (i === T.length - 1 && !isCap(T[i]) && !info[i] && lex.hasVerb(T[i].lw + fv.word)) { b = i; break; }
        if (info[i] && info[i].kind !== 'f') { b = i; break; }
      }
      if (b > fin) {
        let a = b;
        while (a - 1 > fin && ((info[a - 1] && info[a - 1].kind !== 'f') || T[a - 1].lw === 'zu')) a--;
        rA = a; rB = b;
        fields.mittelfeld = detok(T.slice(fin + 1, a));
        fields.rechteKlammer = detok(T.slice(a, b + 1));
        fields.nachfeld = detok(T.slice(b + 1));
      } else fields.mittelfeld = detok(T.slice(fin + 1));
    } else fields.mittelfeld = detok(T);
  }
  if (fin >= 0) fin += start;
  return { type, conj, start, left: left + start, tokens, info: [...new Array(start).fill(null), ...info], fin, right: rA >= 0 ? [rA + start, rB + start] : null, fields };
}

// Analyses a whole text: [{ text, type, vorfeld, linkeKlammer, mittelfeld, rechteKlammer, nachfeld }]
export function analyseText(text, lex, max = 6) {
  const out = [];
  for (const s of sentences(text)) {
    const endMark = /[?!]$/.test(s) ? s.slice(-1) : '.';
    splitClauses(s, lex).forEach((c, i) => {
      const a = analyseClause(c, { lex, first: i === 0, endMark, afterComma: i > 0 });
      out.push({ text: detok(c), type: a.type, ...a.fields });
    });
  }
  return out.slice(0, max);
}

// Rebuilds a sentence from clause token lists (as splitClauses returns them) and an end mark.
export function joinClauses(clauses, endMark = '') {
  let out = '';
  clauses.forEach((c, i) => {
    const t = detok(c);
    if (i === 0) out = t;
    else if (c.joined || !c.sep) out += ' ' + t;
    else out += c.sep + ' ' + t;
  });
  return out + endMark;
}
