// One-off import of the 2026 World Cup into the new site, as a fixed archive that every build adds.
//   node pipeline/tools/import-world-cup.mjs
// Fixtures, results, lineups and match details come from ESPN (soccer/fifa.world); the highlight
// videos come from the World Cup edition's data (legacy/world-cup-2026/data/data.json), re-checked
// through the YouTube API so removed or blocked videos drop out. Writes pipeline/archive/wc2026/.
import fs from 'node:fs';
import path from 'node:path';
import * as espn from '../lib/espn.mjs';
import { detail } from '../lib/detail.mjs';
import { palette, profile } from '../lib/palette.mjs';
import * as yt from '../lib/youtube.mjs';
import { addDays, writeJSON, norm } from '../lib/util.mjs';
import { legacyPlayers } from '../lib/photos.mjs';

const OUT = path.resolve('pipeline/archive/wc2026');
const legacy = JSON.parse(fs.readFileSync('legacy/world-cup-2026/data/data.json', 'utf8'));
// the broadcasters that matter for Canada, the UK and the US (others can be added with more countries)
const SRC = {
  tsn: { id: 'wc_tsn', n: 'TSN', l: 'en', p: 1 }, fox: { id: 'wc_fox', n: 'FOX Sports', l: 'en', p: 1 }, itv: { id: 'wc_itv', n: 'ITV Sport', l: 'en', p: 1 },
  telemundo: { id: 'wc_telemundo', n: 'Telemundo Deportes', l: 'es', p: 2 }, rds: { id: 'wc_rds', n: 'RDS', l: 'fr', p: 2, noembed: 1 },
  fifa: { id: 'wc_fifa', n: 'FIFA', l: 'en', p: 3, noembed: 1, si: 1 },
};
const byEspn = Object.fromEntries(Object.entries(legacy.espnMap).map(([k, id]) => [String(id), k]));

// 1. matches, day by day
const events = [];
for (let day = '2026-06-11'; day <= '2026-07-20'; day = addDays(day, 1)) {
  for (const e of await espn.scoreboard('wc', day)) if (e.done && !events.some(x => x.id === e.id)) events.push(e);
}
console.log('matches', events.length);

// 2. highlight videos from the legacy data, re-checked through the API
const want = [];
for (const e of events) {
  const key = byEspn[e.id.slice(3)], vids = legacy.videos[key] || {};
  e.key = key;
  if (/^[A-L]\d+$/.test(key || '')) e.note = `Group ${key[0]}`;
  e.vids = [];
  for (const [src, kinds] of Object.entries(vids)) {
    if (!SRC[src]) continue;
    const main = kinds.r || kinds.recap || kinds.x || kinds.minirec || kinds.short;
    if (main) e.vids.push({ v: main, s: SRC[src].id, x: 0 });
    if (kinds.x && kinds.x !== main) e.vids.push({ v: kinds.x, s: SRC[src].id, x: 1 });
  }
  want.push(...e.vids.map(x => x.v));
}
const det = Object.fromEntries((await yt.details([...new Set(want)], 'status,contentDetails,statistics')).map(v => [v.id, v]));
let kept = 0, dropped = 0;
for (const e of events) {
  e.hl = e.vids.filter(x => { const v = det[x.v]; const ok = v && yt.playable(v); ok ? kept++ : dropped++; return ok; }).map(x => {
    const v = det[x.v], meta = Object.values(SRC).find(m => m.id === x.s);
    return { v: x.v, s: x.s, e: meta.noembed ? 0 : (v.status.embeddable ? 1 : 0), l: meta.l, d: yt.secs(v.contentDetails.duration), ...(x.x ? { x: 1 } : {}), ...yt.regions(v), views: +v.statistics?.viewCount || 0 };
  }).sort((a, b) => SRC[Object.keys(SRC).find(k => SRC[k].id === a.s)].p - SRC[Object.keys(SRC).find(k => SRC[k].id === b.s)].p || (a.x || 0) - (b.x || 0));
  // interest within the day: the most-watched standard highlight from a main broadcaster (views not stored)
  const best = Math.max(0, ...e.hl.filter(x => !x.x).map(x => x.views));
  e.rk = best > 0 ? Math.round(Math.log10(best) * 1000) : -1;
  for (const x of e.hl) delete x.views;
}
console.log('videos kept', kept, 'dropped (removed or private)', dropped);

const espnTeams = Object.fromEntries((await espn.teams('wc')).map(t => [t.id, t]));
// 3. match details for the game view
// ... with photos, clubs and crests from the World Cup edition: by team and jersey number for the
// starting XIs, by name for anyone else named in the match's events
let nd = 0; const people = {}, LP = legacyPlayers();
const ALIAS = { 'united states': 'usa', 'south korea': 'korea republic', 'ivory coast': "cote d'ivoire", iran: 'ir iran', 'bosnia and herzegovina': 'bosnia-herzegovina', czechia: 'czech republic' };
const teamKey = n => { const k = norm(n); return [k, norm(ALIAS[k] || ''), k.replace(/ /g, '')]; };
for (const e of events) {
  try {
    const d = await detail(e), tms = [e.a, e.h];
    d.xi?.forEach((xi, sd) => xi.forEach(p => {
      const tn = (espnTeams[tms[sd]] || {}).n || '';
      const rec = teamKey(tn).map(k => LP.byTeam.get(`${k}#${p.j}`)).find(Boolean) || LP.byName.get(norm(p.n));
      if (rec?.ph) p.ph = rec.ph;
      if (p.id && rec) people[p.id] = rec;
    }));
    for (const x of d.ev || []) x.pi?.forEach((id, i) => { const rec = LP.byName.get(norm(x.p[i])); if (id && rec && !people[id]) people[id] = rec; });
    writeJSON(path.join(OUT, 'games', e.id + '.json'), d); nd++;
  } catch (err) { console.log('! detail', e.id, err.message); }
}
writeJSON(path.join(OUT, 'players.json'), people);
console.log('players with photo or club', Object.keys(people).length, '| with photo', Object.values(people).filter(r => r.ph).length);
// 4. teams with colour options and logo profiles, as the live build makes them
const teams = {};
for (const t of await espn.teams('wc')) teams[t.id] = { n: t.n, s: t.s, a: t.a, c: t.c, c2: t.c2, p: await palette(t), lp: { d: await profile(t.l), k: await profile(t.ld) }, l: t.l, ld: t.ld };
// 5. day files and the archive's own index
const days = {};
for (const e of events) {
  const { done, st, stype, vids, key, day, ...out } = e;
  (days[day] ||= []).push(out);
}
for (const [day, evs] of Object.entries(days)) writeJSON(path.join(OUT, 'days', day + '.json'), { day, events: evs.sort((a, b) => b.rk - a.rk) });
const channels = {};
for (const [src, up] of Object.entries(legacy.channelUploads)) if (SRC[src]) channels[src] = 'UC' + up.slice(2);
const avatars = {};
for (const c of (await yt.yt('channels', { part: 'snippet', id: Object.values(channels).join(','), maxResults: 50 })).items) avatars[c.id] = c.snippet.thumbnails?.default?.url;
const sources = Object.fromEntries(Object.entries(SRC).map(([k, m]) => [m.id, { n: m.n, l: m.l, p: m.p, k: 'game', ...(m.si ? { si: 1 } : {}), av: avatars[channels[k]] || null }]));
writeJSON(path.join(OUT, 'archive.json'), { league: 'wc', teams, sources, days: Object.entries(days).map(([d, evs]) => ({ d, n: { wc: evs.length } })).sort((a, b) => (a.d < b.d ? 1 : -1)) });
console.log(`wrote ${Object.keys(days).length} days, ${nd} match details, ${Object.keys(teams).length} teams; YouTube units ${yt.usage.units}`);
