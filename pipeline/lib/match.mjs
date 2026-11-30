// Matching a highlight video to a game: find exactly two teams of the league in the title,
// read a date from the title if there is one, and pick the game between those teams that
// started before the video was published (within four days).
import { norm, dayDiff } from './util.mjs';
// common English-language names for clubs whose ESPN names differ from how broadcasters write them
const SOCCER = { 'Tottenham Hotspur': ['Tottenham'], 'Manchester United': ['Man United', 'Manchester Utd'], 'Manchester City': ['Man City'],
  'Aston Villa': ['Villa'], 'Wolverhampton Wanderers': ['Wolves'], 'Nottingham Forest': ["Nott'm Forest", 'Forest'], 'West Ham United': ['West Ham'],
  'Brighton & Hove Albion': ['Brighton'], 'Newcastle United': ['Newcastle'], 'Paris Saint-Germain': ['PSG', 'Paris SG'], 'Bayern Munich': ['Bayern München', 'FC Bayern', 'Bayern'],
  'Internazionale': ['Inter', 'Inter Milan'], 'AC Milan': ['Milan'], 'Atlético Madrid': ['Atletico', 'Atleti'], 'Barcelona': ['Barça', 'FC Barcelona'],
  'Borussia Dortmund': ['BVB', 'Dortmund'], 'Bayer Leverkusen': ['Leverkusen'], 'Sporting CP': ['Sporting', 'Sporting Lisbon'], 'Club Brugge': ['Brugge'],
  'PSV Eindhoven': ['PSV'], 'Juventus': ['Juve'], 'RB Leipzig': ['Leipzig'], 'Eintracht Frankfurt': ['Frankfurt'], 'VfB Stuttgart': ['Stuttgart'],
  'Borussia Mönchengladbach': ['Gladbach', 'Mönchengladbach'], 'Olympique Lyonnais': ['Lyon'], 'Olympique de Marseille': ['Marseille'], 'Real Betis': ['Betis'],
  'Athletic Club': ['Athletic Bilbao'], 'Hamburg SV': ['Hamburger SV', 'HSV'], 'FC Cologne': ['1. FC Köln', 'Köln'], 'Celta Vigo': ['Celta'], 'Inter Miami CF': ['Inter Miami'] };
const CLUB = /^(FC|AFC|CF|SC|AC|AS|SS|SSC|US|RC|RCD|CD|UD|SD|CA|SV|VfB|VfL|TSG|FK|NK|SK|1\. ?FC)\s+|\s+(FC|AFC|CF|SC|FK|SK|CFC)$/gi;
export function aliasIndex(teams, extra = {}, soccer = false) {
  const map = new Map();
  const add = (alias, id) => { const k = norm(alias); if (k.length < 3) return; if (!map.has(k)) map.set(k, new Set()); map.get(k).add(id); };
  const locs = {}; for (const t of teams) locs[norm(t.loc)] = (locs[norm(t.loc)] || 0) + 1;
  for (const t of teams) {
    add(t.n, t.id); add(t.nm, t.id); add(t.s, t.id);
    if (locs[norm(t.loc)] === 1) add(t.loc, t.id);
    for (const x of extra[t.a] || []) add(x, t.id);
    if (soccer) { for (const x of SOCCER[t.n] || []) add(x, t.id); for (const x of [t.n, t.nm]) if (x) add(x.replace(CLUB, ''), t.id); }
  }
  // drop anything ambiguous within the league, longest first so "golden knights" wins over "knights"
  return [...map].filter(([, s]) => s.size === 1).map(([k, s]) => [k, [...s][0]]).sort((a, b) => b[0].length - a[0].length);
}
export function findTeams(title, idx) {
  let s = ' ' + norm(title) + ' '; const hits = [];
  for (const [k, id] of idx) {
    const needle = ' ' + k + ' '; let i;
    while ((i = s.indexOf(needle)) >= 0) { hits.push([i, id]); s = s.slice(0, i) + ' ' + '#'.repeat(k.length) + ' ' + s.slice(i + needle.length); }
  }
  const ids = []; for (const [, id] of hits.sort((a, b) => a[0] - b[0])) if (!ids.includes(id)) ids.push(id);
  return ids;
}
const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12 };
const iso = (y, m, d) => (m >= 1 && m <= 12 && d >= 1 && d <= 31) ? `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}` : null;
export function titleDate(title, fmt = 'mdy') {
  let m = /\b(jan|feb|mar|apr|may|jun|jul|aug|sept?|oct|nov|dec)[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})/i.exec(title);
  if (m) return iso(+m[3], MON[m[1].toLowerCase()], +m[2]);
  m = /(?<![\d/])(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})(?![\d/])/.exec(title);
  if (m) { let y = +m[3]; if (y < 100) y += 2000; return fmt === 'dmy' ? iso(y, +m[2], +m[1]) : iso(y, +m[1], +m[2]); }
  return null;
}
export function pickEvent(events, ids, date, pub) {
  if (ids.length !== 2) return null;
  const [x, y] = ids, byT = (a, b) => (a.t < b.t ? -1 : 1);
  const c = events.filter(e => ((e.a === x && e.h === y) || (e.a === y && e.h === x)))
    .filter(e => { const h = (new Date(pub) - new Date(e.t)) / 3.6e6; return h > -1 && h < 96; });
  if (!c.length) return null;
  if (date) {
    const exact = c.filter(e => e.day === date); if (exact.length) return exact.sort(byT).at(-1);
    const near = c.filter(e => Math.abs(dayDiff(e.day, date)) <= 1); return near.length ? near.sort(byT).at(-1) : null;
  }
  return c.sort(byT).at(-1);
}
