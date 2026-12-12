// Loads the files the pipeline publishes: index.json, teams.json and one file per day.
const cache = new Map();
export const D = { index: null, teams: null };
async function get(path, fresh) {
  if (!fresh && cache.has(path)) return cache.get(path);
  const r = await fetch('./data/' + path, { cache: fresh ? 'no-cache' : 'default' });
  if (!r.ok) throw new Error(`${r.status} ${path}`);
  const j = await r.json(); cache.set(path, j); return j;
}
export async function boot() { [D.index, D.teams] = await Promise.all([get('index.json', true), get('teams.json', true)]); }
export async function day(d) {
  const recent = D.index.days.slice(0, 4).some(x => x.d === d);
  const j = await get(`days/${d}.json`, recent);
  for (const e of j.events) e.day = d;
  return j.events;
}
export const team = (lg, id) => D.teams[lg]?.[id] || { n: '?', s: '?', a: '?', c: '8a93a3', l: null };
export const logo = (path, w = 160) => path ? `https://a.espncdn.com/combiner/i?img=${encodeURIComponent(path)}&w=${w}&h=${w}` : '';
// Card colours. Each team has a few colour options (main colour first, greys last); for a matchup
// the page picks the pair that contrasts best, preferring each team's main colour when it already
// does. Colours are softened towards white, except near-black, which stays dark so it reads as
// black rather than grey. Dark halves get the logo version ESPN makes for dark backgrounds.
const rgb = h => [0, 2, 4].map(i => parseInt(String(h).slice(i, i + 2), 16) || 0);
const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const lum = c => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
export const tinted = h => { const c = rgb(h), k = lum(c) < 0.03 ? 0.86 : 0.7; return c.map(v => Math.round(v * k + 255 * (1 - k))); };
function lab(c) {
  const [r, g, b] = c.map(lin), f = t => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505), y = f(0.2126 * r + 0.7152 * g + 0.0722 * b), z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const dE = (a, b) => { const p = lab(a), q = lab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
const greyish = h => { const c = rgb(h); return Math.max(...c) - Math.min(...c) < 34; };
// how much of a logo would blend into a background: its outer edge counts most, since an edge that
// stands out keeps the logo readable (the Texans' white outline) even when its insides match
function blend(pr, bg) {
  if (!pr) return 0.35;
  // a colour blends in when it is close in brightness (WCAG contrast ratio) and not far in colour;
  // red on a lighter red is distinct in colour terms but still hard to see
  const bl = lum(bg), close = c => { const l = lum(c), r = (Math.max(l, bl) + 0.05) / (Math.min(l, bl) + 0.05); return r < 1.9 && dE(c, bg) < 55; };
  const sim = list => list.reduce((t, [h, f]) => t + (close(rgb(h)) ? f : 0), 0);
  return 0.7 * sim(pr.e?.length ? pr.e : pr.a) + 0.3 * sim(pr.a);
}
// the better of the team's two logo versions on this background (the standard one unless the other
// is clearly better, as with Liverpool's white crest on red), plus an added white outline if neither works
export function logoFor(T, bgHex) {
  const bg = tinted(bgHex), opts = [[T.l, T.lp?.d, 0], [T.ld, T.lp?.k, 0.08]].filter(o => o[0]);
  let best = null;
  for (const [src, pr, bias] of opts) { const b = blend(pr, bg); if (!best || b + bias < best.b + best.bias) best = { src, b, bias }; }
  return best ? { src: best.src, b: best.b, outline: best.b > 0.5 } : { src: null, b: 0, outline: false };
}
export function pairColours(A, B) {
  const pa = A.p?.length ? A.p : [A.c || '8a93a3'], pb = B.p?.length ? B.p : [B.c || '8a93a3'];
  let best = null;
  pa.forEach((a, i) => pb.forEach((b, j) => {
    const s = Math.min(dE(tinted(a), tinted(b)), 38) - 8 * (i + j) - 12 * (greyish(a) + greyish(b)) - 28 * (logoFor(A, a).b + logoFor(B, b).b);
    if (!best || s > best[0]) best = [s, a, b];
  }));
  return [best[1], best[2]];
}
export const css = h => '#' + tinted(h).map(v => v.toString(16).padStart(2, '0')).join('');
export const teamLogo = (T, bg, w = 200) => logo(logoFor(T, bg).src, w);
