// German verb conjugation for Wortwerkstatt.
//
// Two steps:
//  1. "Verb data" = the simple (one-word) forms of a verb: present, preterite, subjunctive I and II,
//     imperative, participles, auxiliary. It comes from Wiktionary (preferred, see the data pipeline)
//     or, for verbs Wiktionary lacks, from ruleVerbData() below.
//  2. buildVerbForms() turns verb data into the full table object the original page shows
//     (all tenses, reflexive pronouns, separable prefixes in main-clause word order, imperative, passive).
//
// Persons are always in this order: ich, du, er/sie/es, wir, ihr, sie/Sie.

export const PRON = ['ich', 'du', 'er/sie/es', 'wir', 'ihr', 'sie/Sie'];
const REFL = { Akk: ['mich', 'dich', 'sich', 'uns', 'euch', 'sich'], Dat: ['mir', 'dir', 'sich', 'uns', 'euch', 'sich'] };

export const AUX = {
  haben: {
    pres: ['habe', 'hast', 'hat', 'haben', 'habt', 'haben'],
    praet: ['hatte', 'hattest', 'hatte', 'hatten', 'hattet', 'hatten'],
    konj1: ['habe', 'habest', 'habe', 'haben', 'habet', 'haben'],
    konj2: ['hätte', 'hättest', 'hätte', 'hätten', 'hättet', 'hätten'],
  },
  sein: {
    pres: ['bin', 'bist', 'ist', 'sind', 'seid', 'sind'],
    praet: ['war', 'warst', 'war', 'waren', 'wart', 'waren'],
    konj1: ['sei', 'seist', 'sei', 'seien', 'seiet', 'seien'],
    konj2: ['wäre', 'wärst', 'wäre', 'wären', 'wärt', 'wären'],
  },
  werden: {
    pres: ['werde', 'wirst', 'wird', 'werden', 'werdet', 'werden'],
    konj1: ['werde', 'werdest', 'werde', 'werden', 'werdet', 'werden'],
    konj2: ['würde', 'würdest', 'würde', 'würden', 'würdet', 'würden'],
  },
};

// Irregular verbs that the rules can never derive. Used by ruleVerbData() when no data is given.
const SIMPLE6 = s => s.split(' ');
export const IRREGULAR = {
  sein: { pres: SIMPLE6('bin bist ist sind seid sind'), praet: AUX.sein.praet, konj1: AUX.sein.konj1, konj2: AUX.sein.konj2, impDu: 'sei', impIhr: 'seid', part2: 'gewesen', aux: 'sein', type: 'unregelmäßig' },
  haben: { pres: AUX.haben.pres, praet: AUX.haben.praet, konj1: AUX.haben.konj1, konj2: AUX.haben.konj2, impDu: 'hab', part2: 'gehabt', aux: 'haben', type: 'unregelmäßig' },
  werden: { pres: AUX.werden.pres, praet: SIMPLE6('wurde wurdest wurde wurden wurdet wurden'), konj1: AUX.werden.konj1, konj2: AUX.werden.konj2, impDu: 'werde', part2: 'geworden', aux: 'sein', type: 'unregelmäßig' },
  tun: { pres: SIMPLE6('tue tust tut tun tut tun'), praet: SIMPLE6('tat tatest tat taten tatet taten'), konj1: SIMPLE6('tue tuest tue tuen tuet tuen'), konj2: SIMPLE6('täte tätest täte täten tätet täten'), impDu: 'tu', part2: 'getan', aux: 'haben', type: 'unregelmäßig' },
  wissen: { pres: SIMPLE6('weiß weißt weiß wissen wisst wissen'), praet: SIMPLE6('wusste wusstest wusste wussten wusstet wussten'), konj1: SIMPLE6('wisse wissest wisse wissen wisset wissen'), konj2: SIMPLE6('wüsste wüsstest wüsste wüssten wüsstet wüssten'), impDu: 'wisse', part2: 'gewusst', aux: 'haben', type: 'unregelmäßig' },
  können: { pres: SIMPLE6('kann kannst kann können könnt können'), praet: SIMPLE6('konnte konntest konnte konnten konntet konnten'), konj1: SIMPLE6('könne könnest könne können könnet können'), konj2: SIMPLE6('könnte könntest könnte könnten könntet könnten'), impDu: null, part2: 'gekonnt', aux: 'haben', type: 'Modalverb' },
  dürfen: { pres: SIMPLE6('darf darfst darf dürfen dürft dürfen'), praet: SIMPLE6('durfte durftest durfte durften durftet durften'), konj1: SIMPLE6('dürfe dürfest dürfe dürfen dürfet dürfen'), konj2: SIMPLE6('dürfte dürftest dürfte dürften dürftet dürften'), impDu: null, part2: 'gedurft', aux: 'haben', type: 'Modalverb' },
  müssen: { pres: SIMPLE6('muss musst muss müssen müsst müssen'), praet: SIMPLE6('musste musstest musste mussten musstet mussten'), konj1: SIMPLE6('müsse müssest müsse müssen müsset müssen'), konj2: SIMPLE6('müsste müsstest müsste müssten müsstet müssten'), impDu: null, part2: 'gemusst', aux: 'haben', type: 'Modalverb' },
  sollen: { pres: SIMPLE6('soll sollst soll sollen sollt sollen'), praet: SIMPLE6('sollte solltest sollte sollten solltet sollten'), konj1: SIMPLE6('solle sollest solle sollen sollet sollen'), konj2: SIMPLE6('sollte solltest sollte sollten solltet sollten'), impDu: null, part2: 'gesollt', aux: 'haben', type: 'Modalverb' },
  wollen: { pres: SIMPLE6('will willst will wollen wollt wollen'), praet: SIMPLE6('wollte wolltest wollte wollten wolltet wollten'), konj1: SIMPLE6('wolle wollest wolle wollen wollet wollen'), konj2: SIMPLE6('wollte wolltest wollte wollten wolltet wollten'), impDu: 'wolle', part2: 'gewollt', aux: 'haben', type: 'Modalverb' },
  mögen: { pres: SIMPLE6('mag magst mag mögen mögt mögen'), praet: SIMPLE6('mochte mochtest mochte mochten mochtet mochten'), konj1: SIMPLE6('möge mögest möge mögen möget mögen'), konj2: SIMPLE6('möchte möchtest möchte möchten möchtet möchten'), impDu: null, part2: 'gemocht', aux: 'haben', type: 'Modalverb' },
};

// Prefixes. Ambiguous ones (durch, über, um, unter, hinter, wider, wieder, voll) are decided by
// Wiktionary data when it exists; the rule fallback uses the more common reading listed here.
export const INSEP = ['miss', 'emp', 'ent', 'zer', 'ver', 'be', 'er', 'ge', 'über', 'unter', 'hinter', 'wider'];
export const SEP = ['zusammen', 'zurück', 'zwischen', 'entgegen', 'gegenüber', 'herunter', 'herüber', 'heraus', 'herein', 'herauf', 'heran', 'herab', 'herbei', 'herum', 'hervor',
  'hinunter', 'hinüber', 'hinaus', 'hinein', 'hinauf', 'hinab', 'hinzu', 'voraus', 'vorbei', 'voran', 'vorüber', 'weiter', 'nieder', 'kennen', 'statt', 'fest', 'fort',
  'durch', 'wieder', 'voll', 'teil', 'frei', 'hoch', 'fern', 'nach', 'auf', 'aus', 'bei', 'dar', 'ein', 'her', 'hin', 'los', 'mit', 'vor', 'weg', 'ab', 'an', 'um', 'zu'];

const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const join = (...p) => p.filter(Boolean).join(' ');

// ---------------------------------------------------------------- rules (fallback) ---------------
const needsE = stem => /[dt]$/.test(stem) || (/[mn]$/.test(stem) && /[^aeiouäöüylrhmn]/.test(stem.slice(-2, -1)));
const sSound = stem => /[sßxz]$/.test(stem);

// Split a separable or inseparable prefix off an infinitive. Returns { sep, insep, base }.
// With a verb table, a split is only accepted when the rest is a known verb (or splits again into one),
// so "antworten" is never read as "an + tworten". Without a table only safe prefixes are split.
const SAFE_INSEP = ['miss', 'emp', 'ent', 'zer', 'ver'];
export function splitPrefix(inf, opts = {}, isKnown = null) {
  if (opts.sep !== undefined) {
    const sep = opts.sep || '';
    return { sep, insep: '', base: sep ? inf.slice(sep.length) : inf };
  }
  const ok = (p, rest, safe) => inf.startsWith(p) && rest.length >= 4 && (isKnown ? isKnown(rest) : safe);
  for (const p of SEP) { const rest = inf.slice(p.length); if (ok(p, rest, p.length >= 4)) return { sep: p, insep: '', base: rest }; }
  for (const p of INSEP) { const rest = inf.slice(p.length); if (ok(p, rest, SAFE_INSEP.includes(p))) return { sep: '', insep: p, base: rest }; }
  return { sep: '', insep: '', base: inf };
}

function weakSimple(base, { noGe = false } = {}) {
  let kind = 'en', stem;
  if (/[^aeiouäöü](el|er)n$/.test(base) || /(el|er)n$/.test(base) && base.length > 4) { kind = base.slice(-3, -1); stem = base.slice(0, -1); }
  else if (base.endsWith('en')) stem = base.slice(0, -2);
  else stem = base.slice(0, -1);
  const e = needsE(stem) ? 'e' : '';
  const ieren = /ieren$/.test(base);
  let pres, konj1, impDu;
  if (kind === 'el') {
    const short = stem.slice(0, -2) + 'le';
    pres = [short, stem + 'st', stem + 't', base, stem + 't', base];
    konj1 = [stem + 'e', stem + 'est', stem + 'e', base, stem + 'et', base];
    impDu = short;
  } else if (kind === 'er') {
    pres = [stem + 'e', stem + 'st', stem + 't', base, stem + 't', base];
    konj1 = [stem + 'e', stem + 'est', stem + 'e', base, stem + 'et', base];
    impDu = stem + 'e';
  } else {
    pres = [stem + 'e', stem + (sSound(stem) ? 't' : e + 'st'), stem + e + 't', base, stem + e + 't', base];
    konj1 = [stem + 'e', stem + 'est', stem + 'e', stem + 'en', stem + 'et', stem + 'en'];
    impDu = stem + 'e';
  }
  const t = (kind === 'en' ? stem + e : stem) + 'te';
  const praet = [t, t + 'st', t, t + 'n', t + 't', t + 'n'];
  const part2 = (noGe || ieren ? '' : 'ge') + (kind === 'en' ? stem + e : stem) + 't';
  return { pres, praet, konj1, konj2: praet.slice(), impDu, part2, aux: 'haben', type: 'schwach' };
}

// Prefix every form of simple verb data with an inseparable prefix (be + wirbt → bewirbt).
function withInsep(d, p) {
  const pre = a => a.map(x => p + x);
  return {
    ...d, pres: pre(d.pres), praet: pre(d.praet), konj1: pre(d.konj1), konj2: pre(d.konj2),
    impDu: d.impDu ? p + d.impDu : d.impDu,
    part2: p + d.part2.replace(/^ge/, ''),
  };
}

// Verb data for an infinitive from rules. `table` maps verbs (gehen, werben, bereiten …) to verb data,
// normally extracted from Wiktionary; IRREGULAR is always included.
export function ruleVerbData(infinitive, table = {}, opts = {}) {
  const inf = infinitive.trim().replace(/^sich\s+/, '');
  const hasTable = Object.keys(table).length > 0;
  const lookup = w => table[w] || IRREGULAR[w];
  const isKnown = hasTable ? (w => !!lookup(w) || splitPrefix(w, {}, isKnown).base !== w) : null;
  let d;
  const direct = opts.sep === undefined && lookup(inf);
  if (direct) d = { ...direct, sep: direct.sep || '' };
  else {
    const sp = splitPrefix(inf, opts, isKnown);
    if (sp.sep) {
      const inner = ruleVerbData(sp.base, table);
      d = { ...inner, sep: sp.sep, part2: sp.sep + inner.part2 };
    } else if (sp.insep) {
      const known = lookup(sp.base);
      const innerD = known ? { ...known } : ruleVerbData(sp.base, table);
      d = withInsep(innerD, sp.insep);
      d.sep = '';
      if (known && /^(gehen|kommen|fahren|laufen|fallen|fliegen|reisen|treten)$/.test(sp.base)) d.aux = 'haben';
    } else {
      d = { ...weakSimple(inf), sep: '' };
    }
  }
  d.infinitive = inf;
  d.part1 = inf + 'd';
  d.zuInf = d.sep ? d.sep + 'zu' + inf.slice(d.sep.length) : 'zu ' + inf;
  d.impIhr = d.pres[4];
  return d;
}

// ---------------------------------------------------------------- full tables --------------------
// vd: verb data { infinitive, sep, pres[6], praet[6], konj1[6], konj2[6], impDu, impIhr, part1, part2, zuInf, aux, type }
// opts: { reflexive: null | 'Akk' | 'Dat'  (pronoun shown in the tables, i.e. headword has "sich"),
//         reflexivMode: 'nein' | 'immer' | 'optional', passive: false | true | { note } }
export function buildVerbForms(vd, opts = {}) {
  const refl = opts.reflexive ? REFL[opts.reflexive] : null;
  const sep = vd.sep || '';
  const aux = AUX[(vd.aux || 'haben').split('/')[0]] || AUX.haben;
  const auxInf = (vd.aux || 'haben').split('/')[0];
  const r = i => refl ? refl[i] : '';
  const simple = list => list.map((f, i) => join(f, r(i), sep));
  const compound = (auxList, tail) => auxList.map((a, i) => join(a, r(i), tail));
  const inf = vd.infinitive;

  const indikativ = {
    'Präsens': simple(vd.pres),
    'Präteritum': simple(vd.praet),
    'Perfekt': compound(aux.pres, vd.part2),
    'Plusquamperfekt': compound(aux.praet, vd.part2),
    'Futur I': compound(AUX.werden.pres, inf),
    'Futur II': compound(AUX.werden.pres, join(vd.part2, auxInf)),
  };
  const konjunktiv1 = {
    'Präsens': simple(vd.konj1),
    'Perfekt': compound(aux.konj1, vd.part2),
  };
  const konjunktiv2 = {
    'Präteritum': simple(vd.konj2),
    'Plusquamperfekt': compound(aux.konj2, vd.part2),
    'würde + Infinitiv': compound(AUX.werden.konj2, inf),
  };
  const imp = (verb, pron, idx) => verb ? cap(join(verb, pron, refl ? refl[idx] : '', sep)) + '!' : null;
  const imperativ = vd.impDu === null || vd.type === 'Modalverb' && !vd.impDu ? { du: null, ihr: null, Sie: null, wir: null } : {
    du: imp(vd.impDu, '', 1),
    ihr: imp(vd.impIhr || vd.pres[4], '', 4),
    Sie: imp(vd.konj1[5], 'Sie', 5),
    wir: imp(vd.konj1[3], 'wir', 3),
  };
  const zu = vd.zuInf || (sep ? sep + 'zu' + inf.slice(sep.length) : 'zu ' + inf);

  let passiv = null;
  if (opts.passive) {
    const p2 = vd.part2;
    passiv = {
      'Präsens': `wird ${p2}`,
      'Präteritum': `wurde ${p2}`,
      'Perfekt': `ist ${p2} worden`,
      'Modalverb': `muss ${p2} werden`,
      note: (typeof opts.passive === 'object' && opts.passive.note) || 'Vorgangspassiv, 3. Person Singular (z. B. „Das wird … “).',
    };
  }
  const p3 = join(vd.pres[2], sep), pr3 = join(vd.praet[2], sep);
  return {
    stammformen: `${inf} – ${p3} – ${pr3} – ${aux.pres[2]} ${vd.part2}`,
    hilfsverb: vd.aux || 'haben',
    typ: vd.type || 'schwach',
    trennbar: !!sep,
    reflexiv: opts.reflexivMode || (refl ? 'immer' : 'nein'),
    reflexivKasus: refl ? opts.reflexive : (opts.reflexivMode && opts.reflexivMode !== 'nein' ? (opts.reflexivKasus || 'Akk') : null),
    partizip1: join(refl ? 'sich' : '', vd.part1 || inf + 'd'),
    partizip2: vd.part2,
    zuInfinitiv: join(refl ? 'sich' : '', zu),
    indikativ, konjunktiv1, konjunktiv2, imperativ, passiv,
  };
}

// Convenience: full forms object (same shape as the original page's formsPrompt answer) for a verb.
export function verbFormsObject(headword, vd, opts = {}) {
  return { headword, kind: 'verb', note: opts.note || '', verb: buildVerbForms(vd, opts), noun: null, adjective: null };
}

// Every word form a verb can appear as in a sentence (for the "form → dictionary word" index).
export function verbWordForms(vd) {
  const out = new Set([vd.infinitive, vd.part2, vd.part1, ...vd.pres, ...vd.praet, ...vd.konj1, ...vd.konj2]);
  if (vd.impDu) out.add(vd.impDu);
  if (vd.sep) {
    const tail = vd.infinitive.slice(vd.sep.length);
    out.add(tail);
    for (const f of [...vd.pres, ...vd.praet]) out.add(vd.sep + f); // subordinate clause: "dass er anruft"
    out.add(vd.zuInf);
  }
  return [...out].filter(Boolean);
}
