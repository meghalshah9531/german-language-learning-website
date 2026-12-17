// Small LanguageTool client. Works in Node 22 and in the browser (the public API sends
// "Access-Control-Allow-Origin: *"). The free public API allows about 20 requests and 75 KB per
// minute per IP address, so results are cached in memory and texts are capped at 3000 characters.
export const LT_PUBLIC = 'https://api.languagetool.org/v2/check';

export function createLanguageTool({ endpoint = LT_PUBLIC, fetchImpl = globalThis.fetch, timeoutMs = 8000, cacheSize = 200 } = {}) {
  const cache = new Map();
  return async function lt(text) {
    const key = text.slice(0, 3000);
    if (cache.has(key)) return cache.get(key);
    const body = new URLSearchParams({ text: key, language: 'de-DE', motherTongue: 'en', level: 'default' });
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetchImpl(endpoint, { method: 'POST', body, signal: ctrl.signal, headers: { accept: 'application/json' } });
      if (res.status === 429) throw Object.assign(new Error('LanguageTool: zu viele Anfragen – bitte kurz warten.'), { code: 'rate_limited' });
      if (!res.ok) throw Object.assign(new Error(`LanguageTool antwortet mit ${res.status}.`), { code: 'lt_error' });
      const json = await res.json();
      cache.set(key, json);
      if (cache.size > cacheSize) cache.delete(cache.keys().next().value);
      return json;
    } catch (e) {
      if (e.name === 'AbortError') throw Object.assign(new Error('LanguageTool antwortet nicht.'), { code: 'lt_timeout' });
      if (!e.code) e.code = 'lt_offline';
      throw e;
    } finally { clearTimeout(timer); }
  };
}
