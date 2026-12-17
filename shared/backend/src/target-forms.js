// Every form in which a dictionary word can appear in a learner's sentence, used by the exercise
// check to see whether the target word was used ("Du hast „…“ nicht benutzt."). Lowercase.
import { verbWordForms } from './conjugate.js';
import { plain } from './normalize.js';

const ADJ_ENDINGS = ['', 'e', 'en', 'er', 'es', 'em'];

export function targetForms(entry) {
  const g = entry?.grammar || {};
  const out = new Set();
  if (g.verb) for (const f of verbWordForms(g.verb)) out.add(f);
  if (g.noun) for (const num of [g.noun.sg, g.noun.pl]) if (num) for (const f of Object.values(num)) if (f) out.add(f);
  if (g.adjective) {
    const a = g.adjective;
    for (const base of [a.positiv, a.komparativ, (a.superlativ || '').replace(/^am /, '').replace(/en$/, '')]) {
      if (!base) continue;
      for (const end of ADJ_ENDINGS) out.add(base.endsWith('e') && end.startsWith('e') ? base + end.slice(1) : base + end);
    }
  }
  // the headword itself and, for expressions, its content words
  const hw = plain(entry?.headword || '').replace(/^(der|die|das|sich)\s+/i, '');
  out.add(hw);
  if (/\s/.test(hw)) for (const w of hw.split(/\s+/)) if (w.length > 3) out.add(w);
  return [...out].filter(f => f && !/\s/.test(f)).map(f => f.toLowerCase());
}
