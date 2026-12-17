import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { exportStatic } from '../src/export.js';
import { bucketFile, bucketOf } from '../../../shared/backend/src/buckets.js';

test('static export writes config, data files and findable entry buckets', () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'ww-dist-'));
  try {
    exportStatic({ from: new URL('./fixtures/mini-out/', import.meta.url).pathname, out, log: () => {} });
    assert.equal(JSON.parse(fs.readFileSync(path.join(out, 'config.json'))).mode, 'static');
    for (const f of ['index.json', 'forms.json', 'lexicon.json', 'credits.json', 'idioms.json']) assert.ok(fs.existsSync(path.join(out, 'data', f)), f);
    const bucket = JSON.parse(fs.readFileSync(path.join(out, bucketFile('w-bewerben'))));
    assert.equal(bucket['w-bewerben'].headword, 'sich bewerben');
    assert.equal(bucket['w-bewerben'].exercises.length, 4);
    assert.ok(fs.existsSync(path.join(out, 'shared/backend/src/grammar/checker.js')));
    assert.ok(!fs.existsSync(path.join(out, 'shared/backend/src/pipeline')));
    const idioms = JSON.parse(fs.readFileSync(path.join(out, 'data/idioms.json')));
    assert.equal(idioms.daily.length, 70);
  } finally { fs.rmSync(out, { recursive: true, force: true }); }
});

test('bucket hash is stable', () => {
  assert.equal(bucketOf('w-bewerben'), bucketOf('w-bewerben'));
  assert.match(bucketFile('w-haus'), /^data\/entries\/\d{3}\.json$/);
});
