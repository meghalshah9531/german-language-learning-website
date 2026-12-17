// NB-7..9, NB-14: the local server of the no-AI version. Built-in Node modules only.
//   node no-ai-version/backend/src/server.js        (PORT=8080, LT_URL=… for a local LanguageTool)
//
// Routes
//   GET  /api/health                         { ok, mode, version, entries, languagetool }
//   GET  /api/search?q=…&limit=…             { q, results: [{ id, headword, pos, gender, english, level, matched }] }
//   GET  /api/entry/:id                      { entry, forms }
//   GET  /api/idioms?theme=…&kind=…&exclude= { items, exact, left }     (the "5 neue Ausdrücke" generator)
//   GET  /api/idioms/all                     { daily: [...], generator: [...] }
//   POST /api/check   { id | target, items: [{ task, answer }] }  → { results, tip }
//   POST /api/analyse { text }                                     → Satz-Check result
//   /                → no-ai-version/frontend/index.html, /app/* → no-ai-version/frontend/app/*,
//   /shared/*        → shared/frontend/* and shared/backend/src/* (browser-safe modules)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { DatabaseSync } from 'node:sqlite';
import { createSearch } from '../../../shared/backend/src/search.js';
import { formsFor } from '../../../shared/backend/src/forms.js';
import { fold, plain } from '../../../shared/backend/src/normalize.js';
import { targetForms } from '../../../shared/backend/src/target-forms.js';
import { createLexicon } from '../../../shared/backend/src/grammar/lexicon.js';
import { checkText, checkAnswers } from '../../../shared/backend/src/grammar/checker.js';
import { createLanguageTool, LT_PUBLIC } from '../../../shared/backend/src/grammar/languagetool.js';
import { pickIdioms, THEMES, KINDS } from '../content/idioms.js';

const here = path.dirname(new URL(import.meta.url).pathname);
const ROOT = path.resolve(here, '../../..');
const LIMITS = { q: 100, body: 32 * 1024, text: 3000, answer: 1000, items: 6, exclude: 400 };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
const STATIC = [
  ['/app/', path.join(ROOT, 'no-ai-version/frontend/app')],
  ['/shared/frontend/', path.join(ROOT, 'shared/frontend')],
  ['/shared/backend/src/', path.join(ROOT, 'shared/backend/src')],
];

class HttpError extends Error { constructor(status, code, message) { super(message); this.status = status; this.code = code; } }

export function createApp({ buildDir = path.join(here, '../build'), lt = undefined, ltUrl = process.env.LT_URL || LT_PUBLIC } = {}) {
  const dbFile = path.join(buildDir, 'wortwerkstatt.sqlite');
  if (!fs.existsSync(dbFile)) throw new Error(`Database not found: ${dbFile}. Run "npm run build-data" first.`);
  const db = new DatabaseSync(dbFile, { readOnly: true });
  const readJson = f => JSON.parse(fs.readFileSync(path.join(buildDir, f), 'utf8'));
  const index = readJson('index.json');
  const search = createSearch(index, readJson('forms.json'));
  const lex = createLexicon(readJson('lexicon.json'));
  const credits = readJson('credits.json');
  const meta = Object.fromEntries(db.prepare('SELECT key, value FROM meta').all().map(r => [r.key, r.value]));
  const getEntry = db.prepare('SELECT json FROM entries WHERE id = ?');
  const allIdioms = db.prepare('SELECT json, daily FROM idioms').all().map(r => ({ ...JSON.parse(r.json), daily: !!r.daily }));

  // "known" for spelling suggestions: headwords (with their capitalisation) and lowercase word forms
  const headRank = new Map();
  index.w.forEach((row, i) => { const hw = plain(row[1]).replace(/^(der|die|das|sich)\s+/, ''); if (!headRank.has(hw)) headRank.set(hw, i); });
  const formKeys = new Set(readJson('forms.json').f.map(r => r[0]));
  const known = word => headRank.get(word) ?? (word[0] === word[0].toLowerCase() && formKeys.has(fold(word)) ? 20000 : null);
  const ltFn = lt === undefined ? createLanguageTool({ endpoint: ltUrl }) : lt;
  const ctx = { lt: ltFn, lex, known };

  const entryById = id => { const r = getEntry.get(id); return r ? JSON.parse(r.json) : null; };
  const resolveTarget = (id, target) => {
    if (id) return entryById(id);
    if (!target) return null;
    const hit = search.search(String(target).slice(0, LIMITS.q), 1)[0];
    return hit ? entryById(hit.id) : null;
  };

  const api = {
    'GET /api/health': () => ({ ok: true, mode: 'server', version: meta.version, entries: Number(meta.entries), built: meta.built, languagetool: ltFn ? ltUrl : null }),
    'GET /api/credits': () => credits,
    'GET /api/search': ({ query }) => {
      const q = String(query.get('q') || '').trim();
      if (q.length > LIMITS.q) throw new HttpError(400, 'too_long', `Die Suche darf höchstens ${LIMITS.q} Zeichen lang sein.`);
      const limit = Math.min(50, Math.max(1, Number(query.get('limit')) || 10));
      return { q, results: q ? search.search(q, limit) : [] };
    },
    'GET /api/idioms': ({ query }) => {
      const theme = query.get('theme') || THEMES[0], kind = query.get('kind') || KINDS.R;
      if (!THEMES.includes(theme)) throw new HttpError(400, 'bad_theme', 'Unbekanntes Thema.');
      if (!Object.values(KINDS).includes(kind)) throw new HttpError(400, 'bad_kind', 'Unbekannte Art.');
      const exclude = String(query.get('exclude') || '').split('|').filter(Boolean).slice(0, LIMITS.exclude);
      return pickIdioms(theme, kind, exclude, 5);
    },
    'GET /api/idioms/all': () => ({ daily: allIdioms.filter(x => x.daily), generator: allIdioms.filter(x => !x.daily) }),
    'POST /api/check': async ({ body }) => {
      const items = Array.isArray(body?.items) ? body.items : null;
      if (!items || !items.length) throw new HttpError(400, 'no_items', 'Schreib zuerst mindestens einen Satz.');
      if (items.length > LIMITS.items) throw new HttpError(400, 'too_many', `Höchstens ${LIMITS.items} Sätze auf einmal.`);
      const entry = resolveTarget(body.id, body.target);
      const target = entry ? plain(entry.headword) : String(body.target || '');
      const forms = entry ? targetForms(entry) : [];
      const list = items.map(it => {
        const answer = String(it?.answer || '');
        if (answer.length > LIMITS.answer) throw new HttpError(400, 'too_long', `Ein Satz darf höchstens ${LIMITS.answer} Zeichen lang sein.`);
        return { task: String(it?.task || '').slice(0, 300), answer, target, targetForms: forms };
      });
      return checkAnswers(list, ctx);
    },
    'POST /api/analyse': async ({ body }) => {
      const text = String(body?.text || '').trim();
      if (!text) throw new HttpError(400, 'empty', 'Schreib zuerst einen Satz.');
      if (text.length > LIMITS.text) throw new HttpError(400, 'too_long', `Der Text darf höchstens ${LIMITS.text} Zeichen lang sein.`);
      return checkText(text, ctx);
    },
  };

  async function readBody(req) {
    const chunks = []; let size = 0;
    for await (const c of req) { size += c.length; if (size > LIMITS.body) throw new HttpError(413, 'too_large', 'Die Anfrage ist zu groß.'); chunks.push(c); }
    if (!size) return {};
    try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { throw new HttpError(400, 'bad_json', 'Die Anfrage ist kein gültiges JSON.'); }
  }

  function send(req, res, status, body, type, cache = 'no-store') {
    let buf = Buffer.isBuffer(body) ? body : Buffer.from(body);
    const headers = { 'content-type': type, 'cache-control': cache, 'x-content-type-options': 'nosniff', vary: 'accept-encoding' };
    if (buf.length > 1024 && /\bgzip\b/.test(req.headers['accept-encoding'] || '') && !/^image\/(png|x-icon)|font\//.test(type)) {
      buf = zlib.gzipSync(buf, { level: 6 }); headers['content-encoding'] = 'gzip';
    }
    headers['content-length'] = buf.length;
    res.writeHead(status, headers);
    res.end(req.method === 'HEAD' ? undefined : buf);
  }
  const json = (req, res, status, obj, cache) => send(req, res, status, JSON.stringify(obj), TYPES['.json'], cache);

  function serveFile(req, res, file) {
    let st;
    try { st = fs.statSync(file); } catch { return false; }
    if (!st.isFile()) return false;
    const etag = `"${st.size.toString(16)}-${Math.floor(st.mtimeMs).toString(16)}"`;
    if (req.headers['if-none-match'] === etag) { res.writeHead(304, { etag }); res.end(); return true; }
    res.setHeader('etag', etag);
    send(req, res, 200, fs.readFileSync(file), TYPES[path.extname(file)] || 'application/octet-stream', 'no-cache');
    return true;
  }

  function staticRoute(req, res, pathname) {
    if (pathname === '/' || pathname === '/index.html') return serveFile(req, res, path.join(ROOT, 'no-ai-version/frontend/index.html'));
    if (pathname === '/config.json') { json(req, res, 200, { mode: 'server', version: meta.version }); return true; }
    for (const [prefix, dir] of STATIC) {
      if (!pathname.startsWith(prefix)) continue;
      const file = path.resolve(dir, '.' + pathname.slice(prefix.length - 1));
      if (!file.startsWith(dir + path.sep)) return false; // no "../"
      return serveFile(req, res, file);
    }
    return false;
  }

  async function handle(req, res) {
    const url = new URL(req.url, 'http://localhost');
    let pathname;
    try { pathname = decodeURIComponent(url.pathname); } catch { return json(req, res, 400, { error: 'bad_url', message: 'Ungültige Adresse.' }); }
    try {
      if (pathname.startsWith('/api/')) {
        const method = req.method === 'HEAD' ? 'GET' : req.method;
        let key = `${method} ${pathname}`, params = {};
        const m = /^\/api\/entry\/([^/]+)$/.exec(pathname);
        if (m && method === 'GET') {
          const entry = entryById(m[1]);
          if (!entry) throw new HttpError(404, 'not_found', 'Diesen Eintrag gibt es nicht.');
          return json(req, res, 200, { entry, forms: formsFor(entry) }, `public, max-age=86400`);
        }
        const fn = api[key];
        if (!fn) {
          const other = Object.keys(api).some(k => k.endsWith(' ' + pathname));
          throw new HttpError(other ? 405 : 404, other ? 'method' : 'not_found', other ? 'Diese Methode ist hier nicht erlaubt.' : 'Unbekannte Adresse.');
        }
        params = { query: url.searchParams, body: method === 'POST' ? await readBody(req) : null };
        const out = await fn(params);
        const cache = method === 'GET' && /search|credits|idioms\/all/.test(pathname) ? 'public, max-age=300' : 'no-store';
        return json(req, res, 200, out, cache);
      }
      if ((req.method === 'GET' || req.method === 'HEAD') && staticRoute(req, res, pathname)) return;
      json(req, res, 404, { error: 'not_found', message: 'Nicht gefunden.' });
    } catch (e) {
      if (e instanceof HttpError) return json(req, res, e.status, { error: e.code, message: e.message });
      console.error(e);
      json(req, res, 500, { error: 'server', message: 'Interner Fehler im Server.' });
    }
  }
  return { handle, close: () => db.close(), search, ctx };
}

export function startServer({ port = Number(process.env.PORT) || 8080, host = process.env.HOST || '127.0.0.1', ...opts } = {}) {
  const app = createApp(opts);
  const server = http.createServer((req, res) => { app.handle(req, res); });
  server.on('close', () => app.close());
  return new Promise(resolve => server.listen(port, host, () => resolve(server)));
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const server = await startServer();
  const { address, port } = server.address();
  console.log(`Wortwerkstatt Deutsch (ohne KI) läuft auf http://${address === '127.0.0.1' ? 'localhost' : address}:${port}`);
}
