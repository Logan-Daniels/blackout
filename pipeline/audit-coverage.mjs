// Coverage audit: for each YouTube channel handle, read its latest uploads (2 pages, ~100 videos),
// keep highlight-like videos of 2+ minutes, and report embeddability and availability in CA, GB, US,
// how often titles give the score away, typical views, and example titles.
// Usage: node pipeline/audit-coverage.mjs [--json out.json] HANDLE[:filter-regex] ...
// Read-only. About 4 API units per channel. The key comes from keys/youtube.txt or YT_API_KEY.
import fs from 'node:fs';
const KEY = (process.env.YT_API_KEY || fs.readFileSync(new URL('../keys/youtube.txt', import.meta.url), 'utf8')).trim();
const API = 'https://www.googleapis.com/youtube/v3/';
const REG = ['CA', 'GB', 'US'];
const args = process.argv.slice(2);
let jsonOut = null;
if (args[0] === '--json') { jsonOut = args[1]; args.splice(0, 2); }
async function api(path, params) {
  const u = new URL(API + path);
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  u.searchParams.set('key', KEY);
  const d = await (await fetch(u)).json();
  if (d.error) throw new Error(d.error.message);
  return d;
}
const isoSecs = s => { const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(s || '') || []; return (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0); };
const avail = (v, cc) => { const rr = v.contentDetails.regionRestriction; if (!rr) return true; if (rr.allowed) return rr.allowed.includes(cc); if (rr.blocked) return !rr.blocked.includes(cc); return true; };
const HL = /highlight|faits saillants|temps forts|r[ée]sum[ée]|resumen|recap|lo mejor/i;
const SCORE = /(?<![\d\/.:-])\b\d{1,3}\s?[-–]\s?\d{1,3}\b(?![-\/.:]\d)/;
const med = a => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const pct = (n, d) => d ? Math.round(100 * n / d) + '%' : '-';
const out = [];
for (const spec of args) {
  const [handle, filt] = spec.split(':');
  const extra = filt ? new RegExp(filt, 'i') : null;
  try {
    const ch = await api('channels', { part: 'snippet,contentDetails', forHandle: handle });
    if (!ch.items || !ch.items.length) { console.log(`${handle}\tNOT FOUND`); out.push({ handle, found: false }); continue; }
    const c = ch.items[0];
    let items = [], token = '';
    for (let p = 0; p < 2; p++) {
      const pl = await api('playlistItems', { part: 'snippet,contentDetails', playlistId: c.contentDetails.relatedPlaylists.uploads, maxResults: 50, ...(token ? { pageToken: token } : {}) });
      items = items.concat(pl.items); token = pl.nextPageToken; if (!token) break;
    }
    const ids = items.filter(i => HL.test(i.snippet.title) && (!extra || extra.test(i.snippet.title))).map(i => i.contentDetails.videoId);
    let vids = [];
    for (let i = 0; i < ids.length; i += 50) vids = vids.concat((await api('videos', { part: 'status,contentDetails,statistics,snippet', id: ids.slice(i, i + 50).join(',') })).items);
    vids = vids.filter(v => isoSecs(v.contentDetails.duration) >= 120);
    const emb = vids.filter(v => v.status.embeddable);
    const row = {
      handle, channelId: c.id, title: c.snippet.title, scanned: items.length, n: vids.length,
      embeddable: pct(emb.length, vids.length),
      ...Object.fromEntries(REG.map(cc => [cc, pct(emb.filter(v => avail(v, cc)).length, vids.length)])),
      scoreInTitle: pct(vids.filter(v => SCORE.test(v.snippet.title)).length, vids.length),
      medViews: med(vids.map(v => +v.statistics.viewCount || 0)),
      medMins: Math.round(med(vids.map(v => isoSecs(v.contentDetails.duration))) / 60),
      lang: [...new Set(vids.map(v => v.snippet.defaultAudioLanguage || '?'))].slice(0, 3).join(','),
      newest: vids[0] ? vids[0].snippet.publishedAt.slice(0, 10) : '',
      examples: vids.slice(0, 3).map(v => v.snippet.title.slice(0, 95)),
    };
    out.push(row);
    console.log([handle, row.title, `n ${row.n}/${row.scanned}`, `emb ${row.embeddable}`, `CA ${row.CA} GB ${row.GB} US ${row.US}`, `score ${row.scoreInTitle}`, `views ${row.medViews}`, `${row.medMins}m`, row.lang, row.newest].join(' | '));
    for (const e of row.examples) console.log('      ' + e);
  } catch (e) { console.log(`${handle}\tERROR ${e.message}`); out.push({ handle, error: e.message }); }
}
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(out, null, 1));
