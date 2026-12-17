// Readers for kaikki.org (Wiktextract) records of English Wiktionary's German entries.
// Each function takes one parsed JSON record and returns plain data in Wortwerkstatt's own shapes.

const has = (tags, ...want) => want.every(t => tags.includes(t));
const PERSON = ['first-person', 'second-person', 'third-person'];
const idx = tags => {
  const p = PERSON.findIndex(t => tags.includes(t));
  if (p < 0) return -1;
  return tags.includes('plural') ? p + 3 : tags.includes('singular') ? p : -1;
};
const SKIP = new Set(['multiword-construction', 'subordinate-clause', 'table-tags', 'inflection-template', 'class']);
const usable = f => f.form && f.form !== '-' && !(f.tags || []).some(t => SKIP.has(t));

function six(forms, test) {
  const out = new Array(6).fill(null);
  for (const f of forms) {
    const tags = f.tags || [];
    if (!usable(f) || !test(tags)) continue;
    const i = idx(tags);
    if (i >= 0 && out[i] === null) out[i] = f.form;
  }
  return out.every(Boolean) ? out : null;
}

const TYPE = { weak: 'schwach', strong: 'stark', irregular: 'unregelmäßig', mixed: 'gemischt', present: 'Modalverb' };

// Verb data (see conjugate.js) from a Wiktionary verb record, or null when the table is incomplete.
export function verbDataFromWiktionary(rec) {
  const forms = rec.forms || [];
  const inf = rec.word;
  const pres = six(forms, t => has(t, 'indicative', 'present'));
  const praet = six(forms, t => has(t, 'indicative', 'preterite'));
  const konj1 = six(forms, t => t.includes('subjunctive-i') && !t.includes('future'));
  const konj2 = six(forms, t => t.includes('subjunctive-ii') && !t.includes('future'));
  if (!pres || !praet || !konj1 || !konj2) return null;

  // Separable prefix: the words after the finite verb in "meldet an"
  const sepOf = f => f.includes(' ') ? f.slice(f.indexOf(' ') + 1) : '';
  const sep = sepOf(pres[2]);
  const strip = list => list.map(f => sep && f.endsWith(' ' + sep) ? f.slice(0, -(sep.length + 1)) : f);

  const firstTag = t => forms.find(f => usable(f) && has(f.tags || [], ...t))?.form || null;
  const auxes = [...new Set(forms.filter(f => (f.tags || []).includes('auxiliary')).map(f => f.form))].filter(a => a === 'haben' || a === 'sein');
  const tableTag = forms.find(f => (f.tags || []).includes('table-tags'))?.form;
  let type = TYPE[tableTag] || 'schwach';
  if (type === 'Modalverb' && inf === 'wissen') type = 'unregelmäßig';
  if (/^(sein|haben|werden|tun)$/.test(inf)) type = 'unregelmäßig';
  // Mixed verbs (bringen, denken, kennen …) are tagged weak; their preterite changes the stem vowel.
  if (type === 'schwach' && /te$/.test(praet[0])) {
    const stem = inf.replace(sep.replace(/ /g, ''), '').replace(/e?n$/, '');
    const p = praet[0].replace(sep ? ' ' + sep : '', '').replace(/e?te$/, '');
    if (stem && p && !p.endsWith(stem.slice(-2)) && !/ier$/.test(stem)) type = 'gemischt';
  }

  // Imperative du: Wiktionary lists the short and the -e form ("meld an", "melde an").
  // Weak verbs and stems ending in -d/-t use the -e form, strong verbs the short form (geh, komm, bewirb).
  const imps = forms.filter(f => usable(f) && has(f.tags || [], 'imperative', 'second-person', 'singular')).map(f => f.form);
  let impDu = null;
  if (imps.length) {
    const bare = imps.map(f => strip([f])[0]);
    const withE = bare.find(f => /e$/.test(f));
    const short = bare.slice().sort((a, b) => a.length - b.length)[0];
    const stemDT = /[dt]e?$/.test(short);
    impDu = (type === 'schwach' || type === 'gemischt' || stemDT) ? (withE || short) : short;
  }
  const impIhrF = forms.find(f => usable(f) && has(f.tags || [], 'imperative', 'second-person', 'plural'))?.form;

  return {
    infinitive: inf,
    sep,
    pres: strip(pres), praet: strip(praet), konj1: strip(konj1), konj2: strip(konj2),
    impDu,
    impIhr: impIhrF ? strip([impIhrF])[0] : null,
    part1: firstTag(['participle', 'present']) || inf + 'd',
    part2: firstTag(['participle', 'past']),
    zuInf: firstTag(['infinitive-zu']) || (sep ? null : 'zu ' + inf),
    aux: auxes.length ? auxes.join('/') : 'haben',
    type,
    source: 'wiktionary',
  };
}

// How a verb's senses use "sich". mode: nein | immer | optional; headwordSich: main sense is reflexive.
export function verbReflexive(rec) {
  const senses = (rec.senses || []).filter(s => (s.glosses || []).length);
  if (!senses.length) return { mode: 'nein', kasus: null, headwordSich: false };
  const isRefl = s => (s.tags || []).includes('reflexive');
  // "reflexive, transitive" on one sense means "sich anmelden / etw. anmelden": reflexive is optional there.
  const pureRefl = s => isRefl(s) && !(s.tags || []).some(t => t === 'transitive' || t === 'intransitive');
  const n = senses.filter(isRefl).length;
  const first = senses[0];
  const firstRefl = senses.find(isRefl);
  const dative = !!firstRefl && ((firstRefl.tags || []).includes('dative') || /dative reflexive|reflexive[^)]*dative|\bsich \(dative\)/.test((firstRefl.raw_glosses || []).join(' ')));
  const mode = n === 0 ? 'nein' : senses.every(pureRefl) ? 'immer' : 'optional';
  const headwordSich = pureRefl(first);
  return { mode, kasus: n ? (dative ? 'Dat' : 'Akk') : null, headwordSich };
}
