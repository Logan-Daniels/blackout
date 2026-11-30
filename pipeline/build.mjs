// BLACKOUT data build. One run: refresh teams, fetch recent final games, find new official
// highlight uploads, match them to games, refresh views, rank, and write the files the site reads.
//   node pipeline/build.mjs [--out site/data] [--prev <dir with last run's files>] [--days 3] [--backfill 7]
// State (matched videos, view snapshots, channel ids) lives in <out>/state.json and is carried
// forward from --prev, which in CI is the currently deployed site.
import fs from 'node:fs';
import path from 'node:path';
import { LEAGUES, ACTIVE } from './config/leagues.mjs';
import { SOURCES } from './config/sources.mjs';
import * as yt from './lib/youtube.mjs';
import * as espn from './lib/espn.mjs';
import * as f1 from './lib/f1.mjs';
import { detail } from './lib/detail.mjs';
import { palette, profile } from './lib/palette.mjs';
import { aliasIndex, findTeams, titleDate, pickEvent } from './lib/match.mjs';
import { fitTau, estimate24, DEFAULT_TAU } from './lib/rank.mjs';
import { readJSON, writeJSON, dateInTZ, addDays, hoursBetween } from './lib/util.mjs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('out', 'site/data')), PREV = path.resolve(arg('prev', OUT));
const NOW = new Date(), nowIso = NOW.toISOString();
const state = readJSON(path.join(PREV, 'state.json')) || { v: 1, channels: {}, videos: {}, seen: {}, teamsAt: null, curve: {} };
const fresh = !Object.keys(state.videos).length;
const RESCAN = fresh || process.argv.includes('--rescan'); // re-read every feed in full (use with a longer --days to backfill)
const SPAN = fresh ? +arg('backfill', 7) : +arg('days', 3);
const prevIndex = readJSON(path.join(PREV, 'index.json')) || { days: [] };
const log = (...a) => console.log(...a);
const t0 = Date.now();
const ESPN = ACTIVE.filter(l => LEAGUES[l].espn); // leagues whose schedules and teams come from ESPN

// 1. teams, refreshed daily
const teams = state.teams ||= {}; // full ESPN team records (the published teams.json is a slimmed copy)
if (!state.teamsAt || hoursBetween(state.teamsAt, nowIso) > 24 || ESPN.some(l => !teams[l])) {
  for (const lg of ESPN) {
    try { teams[lg] = Object.fromEntries((await espn.teams(lg)).map(t => [t.id, t])); } catch (e) { log('! teams', lg, e.message); }
  }
  state.teamsAt = nowIso;
}
// colour options per team, worked out again only when a team's logo changes
state.pal ||= {};
for (const lg of ESPN) for (const [id, t] of Object.entries(teams[lg] || {})) {
  const k = `${lg}:${id}`;
  const c = state.pal[k];
  if (c?.l !== t.l || !c?.p) state.pal[k] = { l: t.l, p: await palette(t) };
  // what each logo version is made of, so the page can keep logos from blending into their half
  if (!state.pal[k].lp || state.pal[k].ld !== t.ld) Object.assign(state.pal[k], { ld: t.ld, lp: { d: await profile(t.l), k: await profile(t.ld) } });
}
const idx = Object.fromEntries(ESPN.map(lg => [lg, aliasIndex(Object.values(teams[lg] || {}), LEAGUES[lg].aliases, LEAGUES[lg].sport === 'soccer')]));

// 2. final games for the window, starting from the previous files so a failed fetch loses nothing
const days = {}, byLeague = {};
const windowDays = new Set();
for (const lg of ACTIVE) {
  const today = dateInTZ(NOW, LEAGUES[lg].tz);
  for (let k = SPAN; k >= 0; k--) windowDays.add(addDays(today, -k));
}
for (const day of windowDays) {
  days[day] = {};
  for (const e of readJSON(path.join(PREV, 'days', day + '.json'))?.events || []) { const { hl, rk, ...ev } = e; ev.day = day; days[day][ev.id] = ev; }
}
for (const lg of ESPN) {
  for (const day of windowDays) {
    try { for (const e of await espn.scoreboard(lg, day)) if (e.done) days[day][e.id] = e; }
    catch (err) { log('! scoreboard', lg, day, err.message); }
  }
}
if (ACTIVE.includes('f1')) {
  try { for (const e of await f1.sessions(NOW.getUTCFullYear())) if (e.done && windowDays.has(e.day)) days[e.day][e.id] = e; }
  catch (err) { log('! f1 calendar', err.message); }
}
for (const day of windowDays) for (const e of Object.values(days[day])) (byLeague[e.lg] ||= []).push(e);

// 3. new uploads from each official channel, matched to games
const since = new Date(NOW - (SPAN + 1) * 864e5).toISOString();
// a feed is a channel's uploads (by handle) or one playlist; playlists are re-read only when their
// item count changes, which one cheap call checks for all of them at once
const feeds = {};
for (const s of SOURCES) if (s.leagues.some(l => ACTIVE.includes(l))) (feeds[s.playlist ? 'p:' + s.playlist : s.handle] ||= []).push(s);
const plIds = Object.keys(feeds).filter(k => k.startsWith('p:')).map(k => k.slice(2));
const plCount = plIds.length ? await yt.playlistCounts(plIds).catch(e => (log('! playlists', e.message), {})) : {};
state.plc ||= {};
const srcFor = (srcs, title) => srcs.find(s => s.include.test(title) && !(s.exclude && s.exclude.test(title)));
const found = {};
for (const [feed, srcs] of Object.entries(feeds)) {
  try {
    let ups;
    if (feed.startsWith('p:')) {
      const id = feed.slice(2);
      if (!RESCAN && plCount[id] != null && state.plc[id] === plCount[id]) continue;
      ups = (await yt.playlistAll(id)).filter(u => u.pub >= since);
      state.plc[id] = plCount[id];
    } else {
      const handle = feed, ch = state.channels[handle] ||= await yt.resolveChannel(handle);
      const from = !RESCAN && state.seen[handle] ? new Date(Math.max(new Date(since), new Date(state.seen[handle]) - 6 * 3.6e6)).toISOString() : since;
      ups = await yt.listUploads(ch.uploads, from, RESCAN ? 12 : 4);
      if (ups[0]) state.seen[handle] = ups[0].pub;
    }
    const cand = ups.filter(u => !state.videos[u.id] && srcFor(srcs, u.title));
    for (const v of await yt.details(cand.map(c => c.id))) {
      const title = v.snippet.title, src = srcFor(srcs, title);
      const lg = src.league ? src.league(title) : src.leagues[0];
      if (!ACTIVE.includes(lg) || (LEAGUES[lg].espn && !teams[lg])) continue;
      const base = { s: src.id, lg, pub: v.snippet.publishedAt, dur: yt.secs(v.contentDetails.duration), emb: v.status.embeddable ? 1 : 0,
        ...yt.regions(v), l: src.lang, ok: yt.playable(v), views: +v.statistics?.viewCount || 0, title };
      if (src.kind === 'nightly') {
        const date = titleDate(title, src.date), chs = yt.chapters(v.snippet.description), map = {};
        chs.forEach((c, i) => {
          const ev = pickEvent(byLeague[lg] || [], findTeams(c.label, idx[lg]), date, base.pub);
          if (ev) map[ev.id] = [c.t, chs[i + 1] ? chs[i + 1].t : base.dur];
        });
        if (Object.keys(map).length) { state.videos[v.id] = { ...base, day: date, ch: map }; found[src.id] = (found[src.id] || 0) + 1; }
        continue;
      }
      const ev = lg === 'f1' ? f1.match(title, base.pub, byLeague.f1 || []) : pickEvent(byLeague[lg] || [], findTeams(title, idx[lg]), titleDate(title, src.date), base.pub);
      if (!ev) continue;
      state.videos[v.id] = { ...base, ev: ev.id, day: ev.day, ext: src.ext && src.ext.test(title) ? 1 : 0 };
      found[src.id] = (found[src.id] || 0) + 1;
    }
  } catch (e) { log('! feed', feed, e.message); }
}

// 4. refresh views and availability for recent videos, and record view snapshots for ranking
const oldest = [...windowDays].sort()[0];
const recent = Object.keys(state.videos).filter(id => state.videos[id].day >= addDays(oldest, -1));
const seenNow = new Set();
for (const d of await yt.details(recent, 'status,contentDetails,statistics').catch(e => (log('! refresh', e.message), []))) {
  const v = state.videos[d.id]; seenNow.add(d.id);
  v.views = +d.statistics?.viewCount || 0; v.emb = d.status.embeddable ? 1 : 0; v.ok = yt.playable(d);
  delete v.r; delete v.b; Object.assign(v, yt.regions(d));
  const age = hoursBetween(v.pub, nowIso), snaps = v.snaps ||= [];
  if (age < 36 && (!snaps.length || age - snaps.at(-1)[0] >= 0.75)) snaps.push([+age.toFixed(2), v.views]);
}
for (const id of recent) if (!seenNow.has(id)) state.videos[id].ok = false; // deleted or made private
for (const s of SOURCES) { const tau = fitTau(Object.values(state.videos).filter(v => v.s === s.id)); if (tau) state.curve[s.id] = tau; }

// 4b. details for the game view: fetched once a game is final, and once more after it settles
state.det ||= {};
const DETAIL_VERSION = 5; // bump when the detail format changes, to fetch the window's games again
if ((state.detv || 1) < DETAIL_VERSION) { state.det = {}; state.detv = DETAIL_VERSION; }
if (OUT !== PREV && fs.existsSync(path.join(PREV, 'games'))) {
  fs.mkdirSync(path.join(OUT, 'games'), { recursive: true });
  for (const f of fs.readdirSync(path.join(PREV, 'games'))) fs.copyFileSync(path.join(PREV, 'games', f), path.join(OUT, 'games', f));
}
let nDet = 0;
for (const day of windowDays) for (const e of Object.values(days[day])) {
  const had = state.det[e.id], settled = hoursBetween(e.t, nowIso) > 8;
  if (had && (!settled || hoursBetween(e.t, had) > 8)) continue;
  try {
    const d = e.lg === 'f1' ? await f1.detail(e) : await detail(e);
    if (d) { writeJSON(path.join(OUT, 'games', e.id + '.json'), d); state.det[e.id] = nowIso; nDet++; }
  } catch (err) { log('! detail', e.id, err.message); }
}

// 5. write day files, teams, index and state
const prio = Object.fromEntries(SOURCES.map(s => [s.id, s.prio]));
const blocksEmbed = new Set(SOURCES.filter(s => s.embed === false).map(s => s.id));
const byEvent = {};
for (const [id, v] of Object.entries(state.videos)) {
  if (v.ok === false) continue;
  if (v.ev) (byEvent[v.ev] ||= []).push([id, v, null]);
  else for (const [ev, seg] of Object.entries(v.ch || {})) (byEvent[ev] ||= []).push([id, v, seg]);
}
const counts = {};
for (const day of windowDays) {
  const evs = Object.values(days[day]).map(e => {
    const vids = (byEvent[e.id] || []).sort((x, y) => prio[x[1].s] - prio[y[1].s] || x[1].ext - y[1].ext);
    const hl = vids.map(([id, v, seg]) => ({ v: id, s: v.s, e: blocksEmbed.has(v.s) ? 0 : v.emb, l: v.l, d: seg ? seg[1] - seg[0] : v.dur, ...(v.ext ? { x: 1 } : {}),
      ...(v.r ? { r: v.r } : {}), ...(v.b ? { b: v.b } : {}), ...(seg ? { st: seg[0], en: seg[1] } : {}) }));
    const rankable = vids.filter(([, v, seg]) => !seg && !v.ext);
    const primary = rankable.filter(([, v]) => prio[v.s] === 1);
    const pool = primary.length ? primary : rankable;
    const best = Math.max(0, ...pool.map(([, v]) => estimate24(v, nowIso, state.curve[v.s] || DEFAULT_TAU)));
    const { day: _d, done, st, stype, ...out } = e;
    return { ...out, hl, rk: best > 0 ? Math.round(Math.log10(best) * 1000) : -1 };
  }).sort((a, b) => b.rk - a.rk || (a.t < b.t ? -1 : 1));
  if (!evs.length) continue;
  writeJSON(path.join(OUT, 'days', day + '.json'), { day, events: evs });
  counts[day] = {}; for (const e of evs) counts[day][e.lg] = (counts[day][e.lg] || 0) + 1;
}
if (OUT !== PREV && fs.existsSync(path.join(PREV, 'days'))) {
  for (const f of fs.readdirSync(path.join(PREV, 'days'))) if (!windowDays.has(f.slice(0, 10))) fs.copyFileSync(path.join(PREV, 'days', f), path.join(OUT, 'days', f));
}
const allDays = new Map(prevIndex.days.map(d => [d.d, d.n]));
for (const [d, n] of Object.entries(counts)) allDays.set(d, n);
// 5b. finished tournaments are fixed archives in pipeline/archive/ that join the published data on
// every run; a live day on the same date gets the archive's games merged in
const archTeams = {}, archSources = {}, archPeople = new Set();
for (const [lg, L] of Object.entries(LEAGUES)) {
  const dir = L.archive && path.join('pipeline', 'archive', L.archive), meta = dir && readJSON(path.join(dir, 'archive.json'));
  if (!meta) continue;
  for (const sub of ['days', 'games']) {
    fs.mkdirSync(path.join(OUT, sub), { recursive: true });
    for (const f of fs.readdirSync(path.join(dir, sub))) {
      const src = path.join(dir, sub, f), dst = path.join(OUT, sub, f), live = sub === 'days' && readJSON(dst);
      if (!live) { fs.copyFileSync(src, dst); continue; }
      const arch = readJSON(src), ids = new Set(arch.events.map(e => e.id));
      writeJSON(dst, { day: live.day, events: [...live.events.filter(e => !ids.has(e.id)), ...arch.events].sort((x, y) => y.rk - x.rk) });
    }
  }
  archTeams[lg] = meta.teams; Object.assign(archSources, meta.sources);
  // the archive's player photos and clubs (from the World Cup edition), for player cards
  if (fs.existsSync(path.join(dir, 'players.json'))) { fs.mkdirSync(path.join(OUT, 'people'), { recursive: true }); fs.copyFileSync(path.join(dir, 'players.json'), path.join(OUT, 'people', lg + '.json')); archPeople.add(lg); }
  if (fs.existsSync(path.join(dir, 'players.json'))) { fs.mkdirSync(path.join(OUT, 'players'), { recursive: true }); fs.copyFileSync(path.join(dir, 'players.json'), path.join(OUT, 'players', lg + '.json')); }
  for (const d of meta.days) allDays.set(d.d, { ...(allDays.get(d.d) || {}), ...d.n });
}
for (const vid of Object.values(state.videos)) {
  if (vid.day < addDays(oldest, -4)) delete vid.snaps;
  if (vid.day < addDays(oldest, -30)) delete vid.views; // YouTube API data is not kept beyond 30 days
}
const leagues = Object.fromEntries([...ACTIVE, ...Object.keys(archTeams)].map(k => { const L = LEAGUES[k]; return [k, { sp: L.sport, espn: L.espn, n: L.names, s: L.short, c: L.color, logo: L.logo || `/i/teamlogos/leagues/500/${k}.png`, ...(L.pin ? { pin: 1 } : {}), ...(L.archive ? { arch: 1, tour: 1 } : {}), ...(archPeople.has(k) ? { ppl: 1 } : {}) }]; }));
const sources = Object.fromEntries(Object.entries(archSources).concat(SOURCES.map(s => [s.id, { n: s.name, l: s.lang, p: s.prio, k: s.kind, ...(s.si ? { si: 1 } : {}), av: state.channels[s.handle]?.avatar || null }])));
const slim = Object.fromEntries(Object.entries(teams).filter(([k]) => ACTIVE.includes(k)).map(([k, ts]) =>
  [k, Object.fromEntries(Object.entries(ts).map(([id, t]) => [id, { n: t.n, s: t.s, a: t.a, c: t.c, c2: t.c2, p: state.pal[`${k}:${id}`]?.p || [t.c || '8a93a3'], lp: state.pal[`${k}:${id}`]?.lp, l: t.l, ld: t.ld }]))]));
writeJSON(path.join(OUT, 'teams.json'), { ...slim, ...archTeams });
writeJSON(path.join(OUT, 'index.json'), { v: 1, generated: nowIso, leagues, sources,
  days: [...allDays].sort((a, b) => (a[0] < b[0] ? 1 : -1)).map(([d, n]) => ({ d, n })) });
writeJSON(path.join(OUT, 'state.json'), state);
log(`built ${Object.keys(counts).length} days, ${Object.values(counts).reduce((a, n) => a + Object.values(n).reduce((x, y) => x + y, 0), 0)} games; new videos ${JSON.stringify(found)}; details ${nDet}; YouTube units ${yt.usage.units}; ${((Date.now() - t0) / 1000).toFixed(1)}s`);
