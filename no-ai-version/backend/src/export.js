// NB-15: static export for free static hosting (GitHub Pages, Netlify, any web server).
//   node no-ai-version/backend/src/export.js [--from shared/backend/out] [--out no-ai-version/dist]
//
// The URL layout is the same as the local server's, so the frontend code runs unchanged:
//   index.html, app/*                 the no-AI frontend
//   shared/frontend/*, shared/backend/src/*   browser-safe shared modules
//   config.json                       { mode: "static", version }
//   data/index.json, forms.json, lexicon.json, credits.json, meta.json, idioms.json
//   data/entries/NNN.json             finished entries in 256 hashed buckets (shared/backend/src/buckets.js)
// Search, forms, the field-model analyser and the grammar rules run in the browser; LanguageTool is
// called from the browser (its public API allows that).
import fs from 'node:fs';
import path from 'node:path';
import { finishEntry } from './finish.js';
import { GEN_IDIOMS } from '../content/idioms.js';
import { IDIOMS } from '../../../shared/backend/src/page-data.js';
import { idiomId } from '../../../shared/backend/src/normalize.js';
import { BUCKETS, bucketOf } from '../../../shared/backend/src/buckets.js';

const here = path.dirname(new URL(import.meta.url).pathname);
const ROOT = path.resolve(here, '../../..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };

function copyDir(src, dst, skip = () => false) {
  if (!fs.existsSync(src)) return 0;
  let n = 0;
  for (const d of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, d.name), t = path.join(dst, d.name);
    if (skip(s, d)) continue;
    if (d.isDirectory()) n += copyDir(s, t, skip);
    else { fs.mkdirSync(dst, { recursive: true }); fs.copyFileSync(s, t); n++; }
  }
  return n;
}

export function exportStatic({ from = path.join(ROOT, 'shared/backend/out'), out = path.join(ROOT, 'no-ai-version/dist'), log = console.log } = {}) {
  if (!fs.existsSync(path.join(from, 'entries.jsonl'))) throw new Error(`No data build in ${from}. Run "npm run build-data" first.`);
  const t0 = Date.now();
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(path.join(out, 'data/entries'), { recursive: true });

  // frontend and shared modules
  const fe = path.join(ROOT, 'no-ai-version/frontend');
  if (fs.existsSync(path.join(fe, 'index.html'))) fs.copyFileSync(path.join(fe, 'index.html'), path.join(out, 'index.html'));
  let files = copyDir(path.join(fe, 'app'), path.join(out, 'app'));
  files += copyDir(path.join(ROOT, 'shared/frontend'), path.join(out, 'shared/frontend'), s => /\.md$/.test(s));
  files += copyDir(path.join(ROOT, 'shared/backend/src'), path.join(out, 'shared/backend/src'), (s, d) => d.isDirectory() && d.name === 'pipeline');
  for (const f of ['manifest.webmanifest', 'sw.js', 'icon.svg']) if (fs.existsSync(path.join(fe, f))) fs.copyFileSync(path.join(fe, f), path.join(out, f));

  // data
  const meta = JSON.parse(fs.readFileSync(path.join(from, 'meta.json'), 'utf8'));
  for (const f of ['index.json', 'forms.json', 'lexicon.json', 'credits.json', 'meta.json']) fs.copyFileSync(path.join(from, f), path.join(out, 'data', f));
  const buckets = Array.from({ length: BUCKETS }, () => ({}));
  const entries = fs.readFileSync(path.join(from, 'entries.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));
  for (const e of entries) buckets[bucketOf(e.id)][e.id] = finishEntry(e);
  let biggest = 0;
  buckets.forEach((b, i) => {
    const s = JSON.stringify(b);
    biggest = Math.max(biggest, s.length);
    fs.writeFileSync(path.join(out, 'data/entries', String(i).padStart(3, '0') + '.json'), s);
  });
  fs.writeFileSync(path.join(out, 'data/idioms.json'), JSON.stringify({ daily: IDIOMS.map(x => ({ id: idiomId(x.de), ...x })), generator: GEN_IDIOMS }));
  fs.writeFileSync(path.join(out, 'config.json'), JSON.stringify({ mode: 'static', version: meta.version, languagetool: 'https://api.languagetool.org/v2/check' }));
  fs.writeFileSync(path.join(out, '.nojekyll'), ''); // GitHub Pages: serve files as they are
  log(`Static export: ${entries.length} entries in ${BUCKETS} files (largest ${(biggest / 1024).toFixed(0)} KB), ${files} code files → ${path.relative(process.cwd(), out)} (${Date.now() - t0} ms)`);
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  exportStatic({ from: path.resolve(arg('from', path.join(ROOT, 'shared/backend/out'))), out: path.resolve(arg('out', path.join(ROOT, 'no-ai-version/dist'))) });
}
