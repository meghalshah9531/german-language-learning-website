// Entry finisher of the no-AI version (NB-5): fills the parts that the original page asked Claude for
// and that the shared data build leaves empty — typical mistakes, a learning tip and four writing
// exercises — from the word's own grammar data, then lays hand-written notes (content/notes.js) on top.
// Everything here is derived from checked data, so it is correct for every word, if less personal
// than hand-written text.
import { NOTES } from '../content/notes.js';
import { verbPrepMap, VERB_PREPS } from '../../../shared/backend/src/page-data.js';

const CURATED = verbPrepMap();
const CURATED_SICH = new Set(VERB_PREPS.filter(([v]) => /^sich /.test(v)).map(([v]) => v.slice(5)));
const CASE_LONG = { Akk: 'Akkusativ', Dat: 'Dativ', Gen: 'Genitiv', Nom: 'Nominativ' };
const REFL = /\b(sich|mich|dich|uns|euch|mir|dir)\b/;
const EN_PREP = { for: 'für', about: 'über', of: 'von', on: 'auf', in: 'in', with: 'mit', at: 'an', from: 'von', to: 'zu' };

const strip = s => String(s || '').replace(/\*\*/g, '');
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const stemOf = inf => /(el|er)n$/.test(inf) ? inf.slice(0, -1) : inf.replace(/e?n$/, '');
const needsE = stem => /[dt]$/.test(stem) || /[^aeioulrhn][mn]$/.test(stem);
function example(e, ...labels) {
  for (const l of labels) { const x = (e.examples || []).find(x => x.tense === l); if (x) return strip(x.de); }
  return '';
}

// ------------------------------------------------------------------ typical mistakes
function verbMistakes(e) {
  const vd = e.grammar.verb, out = [];
  const inf = vd.infinitive, sep = vd.sep || '';
  const base = sep ? inf.slice(sep.replace(/ /g, '').length) : inf;
  const refl = !!e.grammar.reflexive;
  const mich = refl ? (e.grammar.reflexivKasus === 'Dat' ? ' mir' : ' mich') : '';
  const sich = refl ? 'sich ' : '';
  // 1. missing reflexive pronoun, shown on a real example sentence
  if (refl) {
    const src = [...(e.patterns || []).map(p => p.example), ...(e.examples || []).map(x => x.de)].map(strip).find(s => REFL.test(s));
    if (src) {
      const wrong = src.replace(REFL, '').replace(/\s{2,}/g, ' ').replace(/\s([.,!?])/g, '$1').trim();
      if (wrong !== src) out.push({ wrong, right: src, why: `„sich ${inf}“ ist reflexiv: Das Reflexivpronomen (mich, dich, sich …) darf nicht fehlen.` });
    }
  }
  // 2. preposition copied from English
  const curated = (CURATED[inf] || []).map(p => [p.prep, p.case]);
  const known = new Set([...curated.map(p => p[0]), ...(e.prepositions || []).map(p => p.prep)]);
  const right = curated[0] || (e.prepositions?.[0] ? [e.prepositions[0].prep, e.prepositions[0].case] : null);
  if (right) {
    const gl = (e.english || [])[0] || '';
    const m = /^(?:\(.*?\)\s*)?to \w+\s*\(?(for|about|of|on|in|with|at|from)\b/.exec(gl);
    const calque = m && EN_PREP[m[1]];
    if (calque && !known.has(calque)) {
      const tail = sep ? ` … ${sep}.` : ' …';
      out.push({
        wrong: `Ich ${vd.pres[0]}${mich} ${calque}${tail}`,
        right: `Ich ${vd.pres[0]}${mich} ${right[0]}${tail}`,
        why: `Man sagt „${sich}${inf} ${right[0]} + ${right[1]}“. Englisch „${m[1]}“ heißt hier nicht „${calque}“.`,
      });
    }
  }
  // 3. vowel change in the 2nd/3rd person singular
  const st = stemOf(base);
  const regular3 = st + (needsE(st) ? 'et' : 't');
  if (vd.type !== 'Modalverb' && vd.pres[0] === st + 'e' && vd.pres[2] !== regular3 && !/^(sein|haben|werden|wissen|tun)$/.test(base)) {
    out.push({
      wrong: `Er ${regular3}${refl ? ' sich' : ''}${sep ? ' … ' + sep : ''}.`,
      right: `Er ${vd.pres[2]}${refl ? ' sich' : ''}${sep ? ' … ' + sep : ''}.`,
      why: `Starkes Verb mit Vokalwechsel in der 2. und 3. Person Singular: du ${vd.pres[1]}, er ${vd.pres[2]}.`,
    });
  }
  // 4. weak participle for a strong verb
  if (vd.type === 'stark' && /en$/.test(vd.part2)) {
    const sepJ = sep.replace(/ /g, '');
    const p2 = vd.part2.slice(sepJ.length);
    const hasGe = p2.startsWith('ge') && (!base.startsWith('ge') || p2.slice(2).startsWith('g'));
    const weak = sepJ + (hasGe ? 'ge' + st + 't' : st + 't');
    if (weak !== vd.part2) {
      const aux = vd.aux.startsWith('sein') ? 'bin' : 'habe';
      out.push({ wrong: `Ich ${aux}${mich} … ${weak}.`, right: `Ich ${aux}${mich} … ${vd.part2}.`, why: `Das Partizip II ist unregelmäßig: ${vd.part2}.` });
    }
  }
  // 5. Perfekt with "sein"
  if (vd.aux === 'sein') out.push({ wrong: `Ich habe … ${vd.part2}.`, right: `Ich bin … ${vd.part2}.`, why: `„${inf}“ bildet das Perfekt mit „sein“ (Bewegung oder Veränderung).` });
  // 6. separable prefix left at the front
  if (sep && !sep.includes(' ')) out.push({ wrong: `Ich ${sep}${vd.pres[0]}${mich} …`, right: `Ich ${vd.pres[0]}${mich} … ${sep}.`, why: `Trennbares Verb: Im Hauptsatz steht „${sep}“ am Satzende.` });
  return out;
}

function nounMistakes(e) {
  const n = e.grammar.noun, out = [];
  if (!n?.sg) return out;
  const sg = n.sg.Nominativ, art = n.genus;
  const datArt = { der: 'dem', die: 'der', das: 'dem' }[art];
  if (art === 'der' && n.sg.Akkusativ !== sg && n.sg.Akkusativ.endsWith('n')) {
    out.push({ wrong: `Ich spreche mit dem ${sg}.`, right: `Ich spreche mit dem ${n.sg.Dativ}.`, why: `n-Deklination: „${sg}“ bekommt außer im Nominativ Singular die Endung -${n.sg.Dativ.endsWith('en') ? 'en' : 'n'}.` });
  }
  const pl = n.pl?.Nominativ;
  if (pl && pl !== sg && !pl.endsWith('s') && !/[sxzß]$/.test(sg)) out.push({ wrong: `zwei ${sg}s`, right: `zwei ${pl}`, why: `Plural: die ${pl}. Die meisten deutschen Nomen bilden den Plural nicht mit -s.` });
  if (pl && n.pl.Dativ && n.pl.Dativ !== pl) out.push({ wrong: `mit den ${pl}`, right: `mit den ${n.pl.Dativ}`, why: 'Dativ Plural: Das Nomen bekommt ein -n (außer bei Plural auf -s oder -n).' });
  if (datArt && out.length < 2) out.push({ wrong: `mit ${art} ${sg}`, right: `mit ${datArt} ${n.sg.Dativ}`, why: `„mit“ steht immer mit dem Dativ: ${art} → ${datArt}.` });
  return out;
}

function adjectiveMistakes(e) {
  const a = e.grammar.adjective, out = [];
  if (!a) return out;
  if (a.steigerbar && a.komparativ) {
    const naive = a.positiv + 'er';
    if (a.komparativ !== naive) out.push({ wrong: `Das ist ${naive}.`, right: `Das ist ${a.komparativ}.`, why: `Unregelmäßige Steigerung: ${a.positiv} – ${a.komparativ} – ${a.superlativ}.` });
    out.push({ wrong: `Das ist mehr ${a.positiv}.`, right: `Das ist ${a.komparativ}.`, why: 'Der Komparativ wird mit der Endung -er gebildet, nicht mit „mehr“ wie im Englischen.' });
  }
  const r = (a.rows || []).find(x => x.label === 'Nom. mask.');
  if (r && /^ein \S+er /.test(r.unbestimmt)) {
    const wrong = r.unbestimmt.replace(/^ein (\S+)er /, 'ein $1e ');
    out.push({ wrong, right: r.unbestimmt, why: 'Nach „ein“ zeigt das Adjektiv das Genus: ein guter Mann (-er), ein gutes Kind (-es).' });
  }
  return out;
}

export function autoMistakes(e) {
  const g = e.grammar || {};
  const list = g.verb ? verbMistakes(e) : g.noun ? nounMistakes(e) : g.adjective ? adjectiveMistakes(e) : [];
  return list.slice(0, 3);
}

// ------------------------------------------------------------------ tip
const GENDER_RULES = [
  [/(ung|heit|keit|schaft|ion|tät|ik|ei|ur|enz|anz)$/, 'die', 'feminin'],
  [/(chen|lein|ment|um|tum)$/, 'das', 'neutral'],
  [/(ling|ismus|ich|ig|or)$/, 'der', 'maskulin'],
];
export function autoTip(e) {
  const g = e.grammar || {};
  if (g.verb) {
    const vd = g.verb, inf = vd.infinitive;
    const cur = CURATED[inf]?.[0];
    const sich = g.reflexive || CURATED_SICH.has(inf) ? 'sich ' : '';
    if (cur) return `Lerne „${sich}${inf} ${cur.prep} + ${cur.case}“ immer als Einheit – mit Präposition und Kasus.`;
    if (vd.sep && !vd.sep.includes(' ')) return `Trennbar: Im Hauptsatz wandert „${vd.sep}“ ans Ende („Ich ${vd.pres[0]} … ${vd.sep}“), im Nebensatz bleibt das Verb zusammen („…, weil ich … ${vd.sep}${vd.pres[0]}“).`;
    if (vd.type === 'stark' || vd.type === 'unregelmäßig' || vd.type === 'gemischt') return `Lerne die Stammformen zusammen: ${inf} – ${vd.pres[2]} – ${vd.praet[0]} – ${vd.aux.startsWith('sein') ? 'ist' : 'hat'} ${vd.part2}.`;
    if (vd.aux === 'sein') return `Perfekt mit „sein“: Ich bin ${vd.part2}. Verben der Bewegung und Veränderung nehmen meist „sein“.`;
    return '';
  }
  if (g.noun?.genus && g.noun.sg) {
    const sg = g.noun.sg.Nominativ;
    for (const [re, art, label] of GENDER_RULES) if (re.test(sg) && art === g.noun.genus) return `Nomen auf -${re.exec(sg)[1]} sind fast immer ${label}: ${art} ${sg}.`;
    const pl = g.noun.pl?.Nominativ;
    return `Lerne das Nomen immer mit Artikel und Plural: ${g.noun.genus} ${sg}${pl && pl !== sg ? `, die ${pl}` : ''}.`;
  }
  if (g.adjective?.steigerbar && g.adjective.komparativ) return `Steigerung: ${g.adjective.positiv} – ${g.adjective.komparativ} – ${g.adjective.superlativ}.`;
  return '';
}

// ------------------------------------------------------------------ exercises
export function autoExercises(e) {
  const g = e.grammar || {}, hw = e.headword;
  if (g.verb) {
    const vd = g.verb, refl = !!g.reflexive;
    const mich = refl ? (g.reflexivKasus === 'Dat' ? 'mir ' : 'mich ') : '';
    const aux = vd.aux.startsWith('sein') ? 'bin' : 'habe';
    const sepJoined = (vd.sep || '').replace(/ /g, '');
    const tasks = [{ task: `Erzähl im Perfekt, was du oder jemand anders neulich gemacht hat – mit „${hw}“.`, hint: `${aux} ${mich}… ${vd.part2}`, sample: example(e, 'Perfekt') }];
    const cur = CURATED[vd.infinitive]?.[0] || e.prepositions?.[0];
    if (cur) {
      const pat = (e.patterns || []).find(p => new RegExp(`\\b${cur.prep}\\b`).test(p.pattern));
      const pex = (e.prepositions || []).find(p => p.prep === cur.prep)?.example;
      tasks.push({ task: `Schreib einen Satz mit „${hw} ${cur.prep} + ${CASE_LONG[cur.case] || cur.case}“.`, hint: pat ? pat.pattern : `${cur.prep} + ${cur.case}`, sample: strip(pat?.example || pex || '') });
    } else {
      tasks.push({ task: `Formuliere eine höfliche Bitte oder Frage mit „${hw}“.`, hint: `Könnten Sie ${mich ? 'sich ' : ''}… ${vd.infinitive}?`, sample: example(e, 'Frage', 'Modalverb') });
    }
    tasks.push({ task: 'Verbinde zwei Gedanken mit „weil“ oder „obwohl“ (Verb ans Ende!).', hint: `…, weil ich ${mich}… ${sepJoined}${vd.pres[0]}.`, sample: example(e, 'Nebensatz') });
    tasks.push({ task: 'Gib jemandem einen Rat mit Konjunktiv II.', hint: `An deiner Stelle würde ich ${mich}… ${vd.infinitive}.`, sample: example(e, 'Konjunktiv II') });
    return tasks;
  }
  if (g.noun?.sg) {
    const n = g.noun, sg = n.sg.Nominativ, art = n.genus || '';
    const datArt = { der: 'dem', die: 'der', das: 'dem' }[art] || '';
    const pl = n.pl?.Nominativ;
    return [
      pl && pl !== sg
        ? { task: `Schreib einen Satz mit „${hw}“ im Plural.`, hint: `die ${pl}`, sample: (e.examples || []).map(x => strip(x.de)).find(s => new RegExp(`\\b${pl}\\b`).test(s)) || '' }
        : { task: `Schreib einen Satz über deinen Alltag mit „${hw}“.`, hint: `${art} ${sg}`.trim(), sample: example(e, 'Aussage') },
      { task: 'Schreib einen Satz mit „mit“ oder „bei“ + Dativ.', hint: `mit ${datArt} ${n.sg.Dativ}`.replace(/\s+/g, ' '), sample: (e.examples || []).map(x => strip(x.de)).find(s => /\b(mit|bei|von|zu|nach|aus) (dem|der|einem|einer|meinem|meiner)\b/.test(s)) || '' },
      { task: `Stell eine Frage mit „${hw}“.`, hint: 'Wo …? / Hast du …? / Wie viel …?', sample: example(e, 'Frage') },
      { task: 'Schreib einen Nebensatz mit „dass“ oder „weil“ (Verb ans Ende!).', hint: `…, weil ${art} ${sg} … ist.`.replace(/\s+/g, ' '), sample: example(e, 'Nebensatz') },
    ];
  }
  if (g.adjective) {
    const a = g.adjective;
    const r = (a.rows || []).find(x => x.label === 'Nom. mask.');
    const out = [];
    if (a.steigerbar && a.komparativ) out.push({ task: `Vergleiche zwei Dinge mit „${a.komparativ} als“.`, hint: `X ist ${a.komparativ} als Y.`, sample: '' });
    out.push({ task: `Benutze „${a.positiv}“ vor einem Nomen (mit Artikel).`, hint: r ? `${r.unbestimmt} / ${r.bestimmt}` : `ein … ${a.positiv}er …`, sample: example(e, 'Aussage') });
    out.push({ task: `Stell eine Frage mit „${hw}“.`, hint: `Ist das …? / Findest du … ${a.positiv}?`, sample: example(e, 'Frage') });
    out.push({ task: 'Sag deine Meinung mit „Ich finde, dass …“ (Verb ans Ende!).', hint: `Ich finde, dass … ${a.positiv} ist.`, sample: example(e, 'Nebensatz') });
    return out.slice(0, 4);
  }
  return [
    { task: `Schreib einen Satz über deinen Alltag mit „${hw}“.`, hint: 'Das konjugierte Verb steht auf Position 2.', sample: example(e, 'Aussage', 'Präsens') },
    { task: `Stell eine Frage mit „${hw}“.`, hint: 'W-Frage: Fragewort + Verb + Subjekt …?', sample: example(e, 'Frage') },
    { task: `Verbinde zwei Gedanken mit „weil“ oder „dass“ und benutze „${hw}“.`, hint: '…, weil … (Verb ans Ende).', sample: example(e, 'Nebensatz') },
    { task: `Sag deine Meinung zu einem Thema und benutze „${hw}“.`, hint: 'Ich finde / Ich glaube, dass …', sample: example(e, 'Ausruf', 'Aussage') },
  ];
}

// ------------------------------------------------------------------ finisher
const NOTE_FIELDS = ['usage', 'mistakes', 'tip', 'exercises', 'collocations', 'synonyms', 'antonyms', 'wordFamily', 'register', 'definition', 'definitionEn'];

// Returns a new entry with mistakes, tip and exercises filled; hand-written notes win.
export function finishEntry(entry) {
  const e = { ...entry };
  if (!e.mistakes?.length) e.mistakes = autoMistakes(e);
  if (!e.tip) e.tip = autoTip(e);
  if (!e.exercises?.length) e.exercises = autoExercises(e);
  const note = NOTES[e.headword] || NOTES[e.id];
  if (note) {
    for (const k of NOTE_FIELDS) if (note[k] !== undefined && (!Array.isArray(note[k]) || note[k].length)) e[k] = note[k];
    e.sources = [...new Set([...(e.sources || []), 'notes'])];
  }
  return e;
}
