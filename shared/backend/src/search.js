// Dictionary search. Runs on the server, in a Web Worker and in the Claude artifact.
//
// index.json : { v, w: [[id, headword, pos, gender, english, level], …] (ordered by frequency),
//                en: [[englishKey, [wordIdx…]], …] }
// forms.json : { v, f: [[formKey, [wordIdx…]], …] }   (conjugated/declined forms → dictionary word)
import { searchKey, fold, editDistance } from './normalize.js';

function lowerBound(arr, key) {
  let lo = 0, hi = arr.length;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (arr[mid][0] < key) lo = mid + 1; else hi = mid; }
  return lo;
}

export function createSearch(index, formsIndex = null) {
  const words = index.w;
  const hw = words.map(([, headword], i) => [searchKey(headword), i]).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1]));
  const en = (index.en || []).slice().sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  const enMap = new Map(en);
  let forms = new Map(formsIndex ? formsIndex.f : []);
  const byFirst = new Map();
  for (const [k, i] of hw) { const c = k[0]; if (!byFirst.has(c)) byFirst.set(c, []); byFirst.get(c).push([k, i]); }

  function item(i, score, matched) {
    const [id, headword, pos, gender, english, level] = words[i];
    return { id, headword, pos, gender, english, level, matched, _s: score + i / 1e6 };
  }

  function search(q, limit = 20) {
    const k = searchKey(q);
    if (!k) return [];
    const best = new Map();
    const add = (i, s, m) => { const cur = best.get(i); if (!cur || s < cur._s) best.set(i, item(i, s, m)); };

    // German headwords: exact, then prefix (frequency order)
    let p = lowerBound(hw, k);
    for (let n = 0; p < hw.length && hw[p][0].startsWith(k) && n < 400; p++, n++) add(hw[p][1], hw[p][0] === k ? 0 : 2, hw[p][0] === k ? 'exact' : 'prefix');
    // conjugated or declined forms (ging → gehen, Häuser → Haus)
    const f = k.length > 1 ? (forms.get(k) || forms.get(fold(q))) : null;
    if (f) for (const i of f) add(i, 1, 'form');
    // English
    const ek = enMap.get(k);
    if (ek) ek.forEach((i, r) => add(i, 1.5 + r / 100, 'english'));
    if (k.length >= 3) {
      let e = lowerBound(en, k);
      for (let n = 0; e < en.length && en[e][0].startsWith(k) && n < 60; e++, n++) {
        if (en[e][0] === k) continue;
        en[e][1].slice(0, 3).forEach((i, r) => add(i, 3 + r / 100, 'english'));
      }
    }
    // Typos, only when nothing matched
    if (!best.size && k.length >= 3) {
      const max = k.length > 6 ? 2 : 1;
      for (const [hk, i] of byFirst.get(k[0]) || []) {
        if (Math.abs(hk.length - k.length) > max) continue;
        const d = editDistance(k, hk, max);
        if (d <= max) add(i, 4 + d, 'typo');
      }
    }
    return [...best.values()].sort((a, b) => a._s - b._s).slice(0, limit).map(({ _s, ...r }) => r);
  }

  return {
    search,
    size: words.length,
    setForms(fi) { forms = new Map(fi.f); },
    hasForms: () => forms.size > 0,
    byId(id) { const i = words.findIndex(w => w[0] === id); return i < 0 ? null : item(i, 0, 'id'); },
  };
}

// --------------------------------------------------------------- building (pipeline only)
const cleanEn = g => g.replace(/\([^)]*\)/g, ' ').replace(/\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim();
export function englishKeys(glosses) {
  const out = [];
  for (const g of glosses) {
    for (const part of cleanEn(g).split(/[,;/]| or /)) {
      const k = searchKey(part);
      if (k && k.length >= 2 && k.split(' ').length <= 4 && !out.includes(k)) out.push(k);
    }
  }
  return out;
}

export function buildIndex(entries, version) {
  const w = entries.map(e => [e.id, e.headword, e.pos, e.gender || null, (e.english[0] || '').slice(0, 48), e.level]);
  const en = new Map();
  entries.forEach((e, i) => {
    englishKeys(e._englishKeys || e.english).forEach((k, order) => {
      if (!en.has(k)) en.set(k, []);
      en.get(k).push([order, i]);
    });
  });
  const enArr = [...en].map(([k, list]) => [k, list.sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, 12).map(x => x[1])]);
  const forms = new Map();
  entries.forEach((e, i) => {
    const hk = searchKey(e.headword);
    for (const f of e._forms || []) {
      const k = fold(f);
      if (!k || k === hk || hk.startsWith(k)) continue; // prefix search already finds these
      if (!forms.has(k)) forms.set(k, []);
      const l = forms.get(k);
      if (!l.includes(i) && l.length < 6) l.push(i);
    }
  });
  return { index: { v: version, w, en: enArr }, forms: { v: version, f: [...forms] } };
}
