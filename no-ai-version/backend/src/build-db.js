// NB-6: builds the no-AI database from the shared data build (shared/backend/out).
//   node no-ai-version/backend/src/build-db.js [--from shared/backend/out] [--out no-ai-version/backend/build]
// Writes build/wortwerkstatt.sqlite (entries, words, idioms, meta) plus the in-memory search files
// (index.json, forms.json, lexicon.json, credits.json) the server loads at start.
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { finishEntry } from './finish.js';
import { GEN_IDIOMS } from '../content/idioms.js';
import { IDIOMS } from '../../../shared/backend/src/page-data.js';
import { idiomId } from '../../../shared/backend/src/normalize.js';

const here = path.dirname(new URL(import.meta.url).pathname);
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const FROM = path.resolve(arg('from', path.join(here, '../../../shared/backend/out')));
const OUT = path.resolve(arg('out', path.join(here, '../build')));

export function loadEntries(dir = FROM) {
  return fs.readFileSync(path.join(dir, 'entries.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));
}

export function buildDb({ from = FROM, out = OUT, log = console.log } = {}) {
  if (!fs.existsSync(path.join(from, 'entries.jsonl'))) throw new Error(`No data build in ${from}. Run "npm run build-data" first.`);
  fs.mkdirSync(out, { recursive: true });
  const t0 = Date.now();
  const entries = loadEntries(from).map(finishEntry);
  const meta = JSON.parse(fs.readFileSync(path.join(from, 'meta.json'), 'utf8'));
  const file = path.join(out, 'wortwerkstatt.sqlite');
  const tmp = file + '.tmp';
  fs.rmSync(tmp, { force: true });
  const db = new DatabaseSync(tmp);
  db.exec(`
    PRAGMA journal_mode = OFF; PRAGMA synchronous = OFF;
    CREATE TABLE words (id TEXT PRIMARY KEY, headword TEXT NOT NULL, pos TEXT, gender TEXT, level TEXT, rank INTEGER);
    CREATE TABLE entries (id TEXT PRIMARY KEY, json TEXT NOT NULL);
    CREATE TABLE idioms (id TEXT PRIMARY KEY, de TEXT NOT NULL, theme TEXT, kind TEXT, daily INTEGER NOT NULL, json TEXT NOT NULL);
    CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE INDEX idioms_theme_kind ON idioms (theme, kind);
  `);
  db.exec('BEGIN');
  const w = db.prepare('INSERT INTO words VALUES (?, ?, ?, ?, ?, ?)');
  const en = db.prepare('INSERT INTO entries VALUES (?, ?)');
  for (const e of entries) {
    w.run(e.id, e.headword, e.pos, e.gender, e.level, e.rank ?? null);
    en.run(e.id, JSON.stringify(e));
  }
  const id = db.prepare('INSERT OR IGNORE INTO idioms VALUES (?, ?, ?, ?, ?, ?)');
  for (const x of IDIOMS) id.run(idiomId(x.de), x.de, x.theme, null, 1, JSON.stringify({ id: idiomId(x.de), ...x }));
  for (const x of GEN_IDIOMS) id.run(x.id, x.de, x.theme, x.kind, 0, JSON.stringify(x));
  const mt = db.prepare('INSERT INTO meta VALUES (?, ?)');
  mt.run('version', String(meta.version));
  mt.run('built', new Date().toISOString());
  mt.run('entries', String(entries.length));
  db.exec('COMMIT');
  db.close();
  fs.renameSync(tmp, file);
  for (const f of ['index.json', 'forms.json', 'lexicon.json', 'credits.json', 'meta.json']) fs.copyFileSync(path.join(from, f), path.join(out, f));
  log(`Database: ${entries.length} entries, ${IDIOMS.length + GEN_IDIOMS.length} idioms → ${path.relative(process.cwd(), file)} (${(fs.statSync(file).size / 1e6).toFixed(1)} MB, ${Date.now() - t0} ms)`);
  return file;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) buildDb();
