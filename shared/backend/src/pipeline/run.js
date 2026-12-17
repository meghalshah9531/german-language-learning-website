#!/usr/bin/env node
// Builds the shared word data: node shared/backend/src/pipeline/run.js [--limit 12000] [--out dir]
// Output (default shared/backend/out/): entries.jsonl, index.json, forms.json, verb-table.json, meta.json, credits.json
import fs from 'node:fs';
import path from 'node:path';
import { ensureSources, sourcePath } from './sources.js';
import { readFrequency, readEnWiktionary, readDeWiktionary, readNouns, readTatoeba } from './read-sources.js';
import { selectHeadwords, mustIncludeWords, buildEntry, finishEntry, makeExampleIndex, publicEntry, sepParticlesFactory, verbPrepMap } from './build-entries.js';
import { buildIndex } from '../search.js';
import { checkEntries } from './checks.js';
import { buildLexicon } from '../grammar/lexicon.js';

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def; };
const LIMIT = Number(opt('limit', 12000));
const OUT = path.resolve(opt('out', path.join(path.dirname(new URL(import.meta.url).pathname), '../../out')));
const t0 = Date.now();
const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a);

const sources = await ensureSources(log);
log('reading frequency list');
const freq = await readFrequency(sourcePath('freq'));
log('reading English Wiktionary');
const recs = await readEnWiktionary(sourcePath('enwikt'));
log(`  ${recs.length} dictionary records`);

// Group by word + part of speech (homographs become variants of one entry)
const groupsByKey = new Map();
const allVerbWords = new Set();
const verbTable = {};
for (const r of recs) {
  const key = `${r.word}|${r.pos}`;
  if (!groupsByKey.has(key)) groupsByKey.set(key, { word: r.word, pos: r.pos, variants: [] });
  groupsByKey.get(key).variants.push(r);
  if (r.pos === 'Verb') {
    allVerbWords.add(r.word);
    if (r.verb && !verbTable[r.word]) verbTable[r.word] = r.verb;
  }
}
// Adverbs that are also adjectives are folded into the adjective entry
for (const [key, g] of groupsByKey) {
  if (g.pos !== 'Adverb') continue;
  const adj = groupsByKey.get(`${g.word}|Adjektiv`);
  if (adj) { adj.variants.push(...g.variants); groupsByKey.delete(key); }
}
const must = mustIncludeWords();
const chosen = selectHeadwords([...groupsByKey.values()], freq, { limit: LIMIT, must });
log(`  chose ${chosen.length} headwords (must-include missing: ${[...must].filter(m => !chosen.some(g => g.word === m)).join(', ') || 'none'})`);

const wanted = new Set(chosen.map(g => `${g.word}|${g.pos}`));
log('reading German Wiktionary (definitions, word family)');
const dewikt = await readDeWiktionary(sourcePath('dewikt'), wanted);
log(`  ${dewikt.size} matched`);
log('reading noun table');
const nouns = await readNouns(sourcePath('nouns'), new Set(chosen.filter(g => g.pos === 'Nomen').map(g => g.word)));
const nounGender = new Map();
for (const g of groupsByKey.values()) if (g.pos === 'Nomen' && g.variants[0].noun?.genus && !nounGender.has(g.word)) nounGender.set(g.word, g.variants[0].noun.genus);

const ctx = { dewikt, nouns, nounGender, verbTable, verbPreps: verbPrepMap(), sepParticles: sepParticlesFactory(allVerbWords) };
log('building entries');
let entries = chosen.map(g => buildEntry(g, ctx));
// Same ID twice (Essen / essen): the more frequent keeps the plain ID
const seen = new Map();
for (const e of entries) {
  if (seen.has(e.id)) e.id = `${e.id}~${e.pos.toLowerCase()}`;
  seen.set(e.id, e);
}
log('reading Tatoeba');
const pairs = await readTatoeba(sourcePath('tatoebaDe'), sourcePath('tatoebaEn'), sourcePath('tatoebaLinks'));
log(`  ${pairs.length} German–English sentence pairs`);
log('choosing example sentences');
const cand = makeExampleIndex(pairs, entries);
entries = entries.map((e, i) => finishEntry(e, cand[i], pairs, ctx));

log('checking data');
const problems = checkEntries(entries);
for (const [k, list] of Object.entries(problems.counts)) log(`  ${k}: ${list}`);
if (problems.fatal.length) { console.error('Fatal data problems:\n' + problems.fatal.slice(0, 30).join('\n')); process.exit(1); }

log('writing output');
fs.mkdirSync(OUT, { recursive: true });
const version = new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + entries.length;
const { index, forms } = buildIndex(entries, version);
fs.writeFileSync(path.join(OUT, 'entries.jsonl'), entries.map(e => JSON.stringify(publicEntry(e))).join('\n') + '\n');
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index));
fs.writeFileSync(path.join(OUT, 'forms.json'), JSON.stringify(forms));
fs.writeFileSync(path.join(OUT, 'lexicon.json'), JSON.stringify(buildLexicon(entries.map(publicEntry))));
const strong = Object.fromEntries(Object.entries(verbTable).filter(([w, v]) => v.type !== 'schwach' && !v.sep));
fs.writeFileSync(path.join(OUT, 'verb-table.json'), JSON.stringify(strong));
const credits = sources.map(({ name, license, licenseUrl, home, usedFor, url, downloaded }) => ({ name, license, licenseUrl, home, usedFor, url, downloaded }));
fs.writeFileSync(path.join(OUT, 'credits.json'), JSON.stringify(credits, null, 1));
fs.writeFileSync(path.join(OUT, 'meta.json'), JSON.stringify({ version, entries: entries.length, built: new Date().toISOString(), checks: problems.counts }, null, 1));
log(`done: ${entries.length} entries, version ${version} → ${OUT}`);
