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
// card tint: the team's main colour, or its second colour when the main one is close to white
export function tint(t) {
  const lum = h => { const n = parseInt(h || '888888', 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
  const c = t.c && lum(t.c) < 0.9 ? t.c : (t.c2 && lum(t.c2) < 0.9 ? t.c2 : '8a93a3');
  return '#' + c;
}
