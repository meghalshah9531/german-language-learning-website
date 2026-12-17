// The data sources, where they come from and their licences.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

export const SOURCES = [
  { key: 'enwikt', file: 'en-wikt-german.jsonl.gz', url: 'https://kaikki.org/dictionary/German/kaikki.org-dictionary-German.jsonl.gz',
    name: 'English Wiktionary (German entries), extracted by kaikki.org / Wiktextract', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', home: 'https://en.wiktionary.org/', usedFor: 'English meanings, grammar tables, IPA, examples, synonyms' },
  { key: 'dewikt', file: 'de-wikt.jsonl.gz', url: 'https://kaikki.org/dewiktionary/Deutsch/kaikki.org-dictionary-Deutsch.jsonl.gz',
    name: 'German Wiktionary (Deutsch), extracted by kaikki.org / Wiktextract', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', home: 'https://de.wiktionary.org/', usedFor: 'German definitions, word family, extra English translations' },
  { key: 'nouns', file: 'nouns.csv', url: 'https://raw.githubusercontent.com/gambolputty/german-nouns/main/german_nouns/nouns.csv',
    name: 'german-nouns by gambolputty (compiled from German Wiktionary)', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', home: 'https://github.com/gambolputty/german-nouns', usedFor: 'Noun gender and case tables (fallback)' },
  { key: 'freq', file: 'de_50k.txt', url: 'https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/de/de_50k.txt',
    name: 'FrequencyWords by Hermit Dave (OpenSubtitles 2018)', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', home: 'https://github.com/hermitdave/FrequencyWords', usedFor: 'Choosing headwords, estimated level' },
  { key: 'tatoebaDe', file: 'deu_sentences.tsv.bz2', url: 'https://downloads.tatoeba.org/exports/per_language/deu/deu_sentences.tsv.bz2',
    name: 'Tatoeba (German sentences)', license: 'CC BY 2.0 FR', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/fr/', home: 'https://tatoeba.org/', usedFor: 'Example sentences' },
  { key: 'tatoebaEn', file: 'eng_sentences.tsv.bz2', url: 'https://downloads.tatoeba.org/exports/per_language/eng/eng_sentences.tsv.bz2',
    name: 'Tatoeba (English sentences)', license: 'CC BY 2.0 FR', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/fr/', home: 'https://tatoeba.org/', usedFor: 'Translations of the example sentences' },
  { key: 'tatoebaLinks', file: 'deu-eng_links.tsv.bz2', url: 'https://downloads.tatoeba.org/exports/per_language/deu/deu-eng_links.tsv.bz2',
    name: 'Tatoeba (German–English links)', license: 'CC BY 2.0 FR', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/fr/', home: 'https://tatoeba.org/', usedFor: 'Pairing sentences with translations' },
];

export const CACHE_DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../.cache');

// Downloads missing files (curl handles proxies; Node's fetch is the fallback).
export async function ensureSources(log = console.log) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const info = [];
  for (const s of SOURCES) {
    const file = path.join(CACHE_DIR, s.file);
    if (!fs.existsSync(file) || fs.statSync(file).size === 0) {
      log(`  downloading ${s.file} …`);
      const r = spawnSync('curl', ['-fsSL', '--retry', '3', '-o', file + '.part', s.url], { stdio: 'inherit' });
      if (r.error || r.status !== 0) {
        const res = await fetch(s.url);
        if (!res.ok) throw new Error(`Download failed: ${s.url} (${res.status})`);
        fs.writeFileSync(file + '.part', Buffer.from(await res.arrayBuffer()));
      }
      fs.renameSync(file + '.part', file);
    }
    const st = fs.statSync(file);
    info.push({ ...s, path: file, bytes: st.size, downloaded: st.mtime.toISOString().slice(0, 10) });
  }
  return info;
}

export const sourcePath = key => path.join(CACHE_DIR, SOURCES.find(s => s.key === key).file);
