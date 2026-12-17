// NB-18/19: API tests against a database built from a small data sample, with a LanguageTool stand-in.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildDb } from '../src/build-db.js';
import { startServer } from '../src/server.js';

const from = new URL('./fixtures/mini-out/', import.meta.url).pathname;
const buildDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ww-test-'));
buildDb({ from, out: buildDir, log: () => {} });

let ltMode = 'ok';
const lt = async text => {
  if (ltMode === 'down') throw Object.assign(new Error('LanguageTool antwortet nicht.'), { code: 'lt_timeout' });
  const i = text.indexOf('meine Frau');
  return { matches: i < 0 ? [] : [{ message: 'Die Präposition ‚mit‘ erfordert in der Regel den Dativ.', offset: i, length: 5, replacements: [{ value: 'meiner' }], rule: { id: 'PRAEP_DAT', category: { id: 'GRAMMAR' } } }] };
};
const server = await startServer({ port: 0, buildDir, lt });
const base = `http://127.0.0.1:${server.address().port}`;
test.after(() => { server.close(); fs.rmSync(buildDir, { recursive: true, force: true }); });

const get = async (p, opts) => { const r = await fetch(base + p, opts); return { status: r.status, headers: r.headers, body: r.headers.get('content-type')?.includes('json') ? await r.json() : await r.text() }; };
const post = (p, body, raw) => get(p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: raw ?? JSON.stringify(body) });

test('health and config', async () => {
  const h = await get('/api/health');
  assert.equal(h.status, 200);
  assert.equal(h.body.ok, true);
  assert.equal(h.body.mode, 'server');
  assert.ok(h.body.entries > 10);
  assert.deepEqual((await get('/config.json')).body.mode, 'server');
});

test('search: headword, inflected form, English, typo, empty, too long', async () => {
  assert.equal((await get('/api/search?q=warten')).body.results[0].id, 'w-warten');
  assert.equal((await get('/api/search?q=bewirbst')).body.results[0].id, 'w-bewerben');
  assert.equal((await get('/api/search?q=ging')).body.results[0].id, 'w-gehen');
  assert.equal((await get('/api/search?q=to%20wait')).body.results[0].id, 'w-warten');
  assert.equal((await get('/api/search?q=wartn')).body.results[0].id, 'w-warten');
  assert.deepEqual((await get('/api/search?q=')).body.results, []);
  const long = await get('/api/search?q=' + 'a'.repeat(101));
  assert.equal(long.status, 400);
  assert.equal(long.body.error, 'too_long');
});

test('entry with forms, 404 for unknown ids', async () => {
  const r = await get('/api/entry/w-bewerben');
  assert.equal(r.status, 200);
  assert.equal(r.body.entry.headword, 'sich bewerben');
  assert.equal(r.body.forms.verb.stammformen, 'bewerben – bewirbt – bewarb – hat beworben');
  assert.ok(r.body.entry.exercises.length === 4 && r.body.entry.mistakes.length >= 2 && r.body.entry.tip);
  assert.ok(r.body.entry.usage.length >= 3, 'hand-written notes are applied');
  const n = await get('/api/entry/w-haus');
  assert.equal(n.body.forms.noun.genus, 'das');
  assert.equal((await get('/api/entry/w-gibts-nicht')).status, 404);
});

test('idioms: generator excludes seen items; bad theme is rejected', async () => {
  const a = await get('/api/idioms?theme=' + encodeURIComponent('Zeit und Stress') + '&kind=Redewendungen');
  assert.equal(a.body.items.length, 5);
  assert.ok(a.body.items.every(x => x.theme === 'Zeit und Stress' && x.kind === 'Redewendungen'));
  const b = await get('/api/idioms?theme=' + encodeURIComponent('Zeit und Stress') + '&kind=Redewendungen&exclude=' + encodeURIComponent(a.body.items.map(x => x.id).join('|')));
  assert.ok(b.body.items.every(x => !a.body.items.some(y => y.id === x.id)));
  assert.equal((await get('/api/idioms?theme=Quatsch')).status, 400);
  const all = await get('/api/idioms/all');
  assert.equal(all.body.daily.length, 70);
  assert.ok(all.body.generator.length >= 230);
});

test('analyse: LanguageTool and own rules combined; still works when LanguageTool is down', async () => {
  const r = await post('/api/analyse', { text: 'Ich freue mich über das Wochenende, weil ich fahre nach Berlin mit meine Frau.' });
  assert.equal(r.status, 200);
  assert.equal(r.body.corrected, 'Ich freue mich über das Wochenende, weil ich nach Berlin mit meiner Frau fahre.');
  assert.deepEqual(r.body.errors.map(e => e.category), ['Kasus', 'Wortstellung']);
  assert.equal(r.body.clauses.length, 2);
  ltMode = 'down';
  const d = await post('/api/analyse', { text: 'Ich warte für den Bus.' });
  ltMode = 'ok';
  assert.equal(d.body.corrected, 'Ich warte auf den Bus.');
  assert.match(d.body.warning, /nicht geprüft/);
  assert.equal((await post('/api/analyse', { text: '' })).status, 400);
  assert.equal((await post('/api/analyse', { text: 'x'.repeat(3001) })).status, 400);
  assert.equal((await post('/api/analyse', null, '{kaputt')).body.error, 'bad_json');
});

test('check: verdicts per item and target word', async () => {
  const r = await post('/api/check', { id: 'w-warten', items: [{ task: 'a', answer: 'Ich warte für den Bus.' }, { task: 'b', answer: 'Wir haben lange gewartet.' }, { task: 'c', answer: 'Ich gehe nach Hause.' }] });
  assert.deepEqual(r.body.results.map(x => x.verdict), ['falsch', 'richtig', 'fast richtig']);
  assert.equal(r.body.results[2].targetUsed, false);
  assert.ok(r.body.tip);
  assert.equal((await post('/api/check', { id: 'w-warten', items: [] })).status, 400);
});

test('static files, path traversal, methods, gzip', async () => {
  assert.equal((await get('/shared/backend/src/normalize.js')).status, 200);
  assert.equal((await get('/shared/backend/src/..%2F..%2F..%2Fpackage.json')).status, 404);
  assert.equal((await get('/api/search', { method: 'POST' })).status, 405);
  const r = await fetch(base + '/api/idioms/all', { headers: { 'accept-encoding': 'gzip' } });
  assert.equal(r.headers.get('content-encoding'), 'gzip');
});

test('speed: search under 5 ms, entry under 20 ms (average)', async () => {
  const qs = ['wart', 'bewirbst', 'haus', 'to go', 'kund', 'gut', 'schnel', 'anruf'];
  let t = performance.now();
  for (let i = 0; i < 40; i++) await get('/api/search?q=' + encodeURIComponent(qs[i % qs.length]));
  const search = (performance.now() - t) / 40;
  t = performance.now();
  for (let i = 0; i < 20; i++) await get('/api/entry/w-bewerben');
  const entry = (performance.now() - t) / 20;
  assert.ok(search < 5, `search ${search.toFixed(2)} ms`);
  assert.ok(entry < 20, `entry ${entry.toFixed(2)} ms`);
});
