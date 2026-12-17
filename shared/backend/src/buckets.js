// Static mode stores entries in hashed bucket files (data/entries/NNN.json) so the browser loads
// only the small file that holds the word it needs. Shared by the export and the frontend.
export const BUCKETS = 256;

// FNV-1a 32-bit hash of the entry id
export function bucketOf(id, n = BUCKETS) {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0) % n;
}
export const bucketFile = id => `data/entries/${String(bucketOf(id)).padStart(3, '0')}.json`;
