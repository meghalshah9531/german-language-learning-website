// Compact verb knowledge for the grammar checker and the field-model analyser.
// Built from dictionary entries; small enough to load in the browser (static mode).
//
// lexicon = { verbs: [[word, sep, reflKasus|'', reflMode 'i'|'o'|'', preps[], curatedPreps[], curatedWithSich 0|1]],
//             forms: { form: [verbIdx, kind] … } }
// reflMode: 'i' always reflexive, 'o' optionally reflexive, '' never.
// kind: 'f' finite only, 'n' non-finite only (infinitive, participle, zu-infinitive), 'b' both.
import { verbPrepMap, VERB_PREPS } from '../page-data.js';

export function buildLexicon(entries) {
  const verbs = [];
  const forms = {};
  const curated = verbPrepMap();
  const curatedSich = new Set(VERB_PREPS.filter(([v]) => /^sich /.test(v)).map(([v]) => v.slice(5)));
  const put = (form, idx, kind) => {
    const k = form.toLowerCase();
    const cur = forms[k];
    if (!cur) { forms[k] = [idx, kind]; return; }
    if (cur[0] === idx && cur[1] !== kind) cur[1] = 'b';
    else if (cur[0] !== idx && cur[1] !== kind) cur[1] = 'b';
  };
  for (const e of entries) {
    const vd = e.grammar?.verb;
    if (!vd) continue;
    const idx = verbs.length;
    const word = vd.infinitive;
    const preps = [...new Set((e.prepositions || []).map(p => `${p.prep}:${p.case}`))];
    const cur = (curated[word] || []).map(p => `${p.prep}:${p.case}`);
    const g = e.grammar;
    const mode = g.reflexivMode === 'immer' ? 'i' : g.reflexivMode === 'optional' ? 'o' : '';
    verbs.push([word, vd.sep || '', mode ? (g.reflexivKasus || 'Akk') : '', mode, preps, cur, curatedSich.has(word) ? 1 : 0]);
    const sep = (vd.sep || '').replace(/ /g, '');
    for (const list of [vd.pres, vd.praet, vd.konj1, vd.konj2]) for (const f of list) {
      put(f, idx, 'f');
      if (sep) put(sep + f, idx, 'f'); // subordinate clause: "dass er anruft"
    }
    if (vd.impDu) put(vd.impDu, idx, 'f');
    put(vd.infinitive, idx, 'n');
    if (vd.part2) put(vd.part2, idx, 'n');
    if (vd.zuInf && !vd.zuInf.includes(' ')) put(vd.zuInf, idx, 'n');
  }
  return { verbs, forms };
}

export function createLexicon(lex) {
  const verbIndex = new Map(lex.verbs.map((v, i) => [v[0], i]));
  return {
    // { idx, kind, word, sep, reflKasus, reflMode, preps, curated, curatedSich } or null
    lookup(token) {
      const f = lex.forms[token.toLowerCase()];
      if (!f) return null;
      const v = lex.verbs[f[0]];
      return { idx: f[0], kind: f[1], word: v[0], sep: v[1], reflKasus: v[2], reflMode: v[3], preps: v[4], curated: v[5], curatedSich: !!v[6] };
    },
    verb(word) { const i = verbIndex.get(word); return i === undefined ? null : lex.verbs[i]; },
    hasVerb: word => verbIndex.has(word),
  };
}
