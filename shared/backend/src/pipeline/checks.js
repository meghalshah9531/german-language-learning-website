// Data checks (SB-13). Fatal problems stop the build; the rest are counted and reported.
import { formsFor } from '../forms.js';

export function checkEntries(entries) {
  const fatal = [];
  const counts = { 'without English meaning': 0, 'without examples': 0, 'verbs without tables': 0, 'nouns without gender': 0, 'example without headword mark': 0, 'with German definition': 0 };
  const ids = new Set();
  for (const e of entries) {
    if (ids.has(e.id)) fatal.push(`duplicate id ${e.id}`);
    ids.add(e.id);
    if (!e.headword) fatal.push(`missing headword (${e.id})`);
    if (!e.english.length) counts['without English meaning']++;
    if (!e.examples.length) counts['without examples']++;
    if (e.definition) counts['with German definition']++;
    for (const x of e.examples) if (!x.de.includes('**')) counts['example without headword mark']++;
    if (e.pos === 'Verb') {
      try {
        const f = formsFor(e);
        if (!f.verb || f.verb.indikativ['Präsens'].some(x => !x)) counts['verbs without tables']++;
      } catch (err) { fatal.push(`forms crash for ${e.id}: ${err.message}`); }
    }
    if (e.pos === 'Nomen' && !e.gender && e.grammar.noun?.sg) counts['nouns without gender']++;
  }
  if (counts['without English meaning'] > entries.length * 0.02) fatal.push(`too many entries without English meaning: ${counts['without English meaning']}`);
  return { fatal, counts };
}
