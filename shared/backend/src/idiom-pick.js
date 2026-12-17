// "5 neue Ausdrücke" without AI: picks unseen idioms from a list. Shared by server and static mode.
// Order: same theme and kind, then the same kind from other themes, then other kinds of the theme.
export function pickFrom(list, theme, kind, exclude = [], n = 5, rnd = Math.random) {
  const seen = new Set(exclude.map(x => String(x).toLowerCase()));
  const fresh = list.filter(x => !seen.has(x.id) && !seen.has(x.de.toLowerCase()));
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const tiers = [
    fresh.filter(x => x.theme === theme && x.kind === kind),
    fresh.filter(x => x.theme !== theme && x.kind === kind),
    fresh.filter(x => x.theme === theme && x.kind !== kind),
  ];
  const out = [];
  for (const t of tiers) for (const x of shuffle(t)) { if (out.length >= n) break; out.push(x); }
  return { items: out, exact: Math.min(n, tiers[0].length), left: fresh.length - out.length };
}
