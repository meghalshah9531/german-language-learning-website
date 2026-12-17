// Text normalisation shared by every part of Wortwerkstatt.
// slug/normHW/wordId/idiomId reproduce the original Claude page exactly, so saved-word IDs stay the same.

export const plain = s => String(s ?? '').replace(/\*\*/g, '');

export const slug = s => plain(s).toLowerCase()
  .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 100) || 'x';

export const normHW = s => plain(s).toLowerCase().trim().replace(/\s+/g, ' ')
  .replace(/^(der|die|das)\s+/, '').replace(/^sich\s+/, '').replace(/[.!?]$/, '');

export const wordId = hw => 'w-' + slug(normHW(hw));
export const idiomId = de => 'r-' + slug(de);

// Search key: lower case, umlauts folded to ae/oe/ue, ß to ss, other accents removed,
// leading article / "sich" / English "to " dropped, punctuation collapsed to single spaces.
export function fold(s) {
  return plain(s).toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}

export function searchKey(s) {
  return fold(s).replace(/^(der|die|das|ein|eine|sich|to)\s+/, '').trim();
}

// Edit distance with an early exit once it exceeds max (used for typo matching on short candidate lists).
export function editDistance(a, b, max = 2) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      const v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      cur.push(v);
      if (v < best) best = v;
    }
    if (best > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}
