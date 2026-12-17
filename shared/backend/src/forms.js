// Builds the "forms" object (the shape the original page got from Claude's formsPrompt) from the
// compact grammar data stored in an entry. Runs in Node and in the browser, so entry files stay small.

import { buildVerbForms } from './conjugate.js';

const ART = {
  der: { Nominativ: 'der', Akkusativ: 'den', Dativ: 'dem', Genitiv: 'des' },
  die: { Nominativ: 'die', Akkusativ: 'die', Dativ: 'der', Genitiv: 'der' },
  das: { Nominativ: 'das', Akkusativ: 'das', Dativ: 'dem', Genitiv: 'des' },
  pl: { Nominativ: 'die', Akkusativ: 'die', Dativ: 'den', Genitiv: 'der' },
};
export const CASES = ['Nominativ', 'Akkusativ', 'Dativ', 'Genitiv'];

// grammar.noun: { genus: 'der'|'die'|'das'|null, sg: {Nominativ, Akkusativ, Dativ, Genitiv} | null,
//                 pl: {…} | null, hinweis }
export function nounForms(n) {
  const g = n.genus;
  const deklination = {};
  for (const c of CASES) {
    deklination[c] = {
      sg: n.sg && n.sg[c] && g ? `${ART[g][c]} ${n.sg[c]}` : '–',
      pl: n.pl && n.pl[c] ? `${ART.pl[c]} ${n.pl[c]}` : '–',
    };
  }
  const nDekl = g === 'der' && !!n.sg && n.sg.Akkusativ !== n.sg.Nominativ && /e?n$/.test(n.sg.Akkusativ || '');
  return {
    genus: g,
    plural: n.pl ? `die ${n.pl.Nominativ}` : '–',
    genitiv: n.sg && g ? `${ART[g].Genitiv} ${n.sg.Genitiv}` : '–',
    nDeklination: nDekl,
    deklination,
    hinweis: n.hinweis || (n.sg ? '' : 'Dieses Nomen gibt es nur im Plural.') || '',
  };
}

// grammar.adjective: { positiv, komparativ, superlativ, steigerbar, rows: [{label, bestimmt, unbestimmt, ohne}] }
export function adjectiveForms(a) {
  return {
    positiv: a.positiv,
    komparativ: a.komparativ || '–',
    superlativ: a.superlativ || '–',
    steigerbar: a.steigerbar !== false,
    deklination: a.rows || [],
  };
}

// The forms object for an entry: { headword, kind, note, verb, noun, adjective }
export function formsFor(entry) {
  const g = entry.grammar || {};
  const base = { headword: entry.headword, kind: 'none', note: g.note || '', verb: null, noun: null, adjective: null };
  if (g.verb) {
    return { ...base, kind: 'verb', verb: buildVerbForms(g.verb, {
      reflexive: g.reflexive || null, reflexivMode: g.reflexivMode || 'nein', reflexivKasus: g.reflexivKasus || null, passive: g.passive || false,
    }) };
  }
  if (g.noun) return { ...base, kind: 'noun', noun: nounForms(g.noun) };
  if (g.adjective) return { ...base, kind: 'adjective', adjective: adjectiveForms(g.adjective) };
  return base;
}
