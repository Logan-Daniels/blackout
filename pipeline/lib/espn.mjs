// ESPN's public (undocumented) site API: schedules, final scores and team colours/logos for the
// North American leagues. Only what the site needs is kept. Headlines, records and series
// summaries are left out on purpose because they give results away.
import { LEAGUES } from '../config/leagues.mjs';
import { getJSON } from './util.mjs';
const BASE = 'https://site.api.espn.com/apis/site/v2/sports/';
const logoPath = (logos, rel) => { const l = (logos || []).find(x => x.rel?.includes(rel) && x.rel?.includes('full')); return l ? l.href.replace(/^https?:\/\/a\.espncdn\.com/, '') : null; };
export async function teams(lg) {
  const d = await getJSON(`${BASE}${LEAGUES[lg].espn}/teams?limit=200`);
  return d.sports[0].leagues[0].teams.map(({ team: t }) => ({
    id: t.id, n: t.displayName, s: t.shortDisplayName, nm: t.name, loc: t.location, a: t.abbreviation,
    c: t.color || null, c2: t.alternateColor || null, l: logoPath(t.logos, 'default'), ld: logoPath(t.logos, 'dark'),
  }));
}
const KNOCKOUT = /quarterfinal|semifinal|\bfinal\b|championship|play-in|wild card|divisional|super bowl|world series/i;
export async function scoreboard(lg, day) {
  const d = await getJSON(`${BASE}${LEAGUES[lg].espn}/scoreboard?dates=${day.replace(/-/g, '')}&limit=300`);
  return (d.events || []).map(e => {
    const c = e.competitions[0], st = c.status?.type || e.status?.type || {};
    const home = c.competitors.find(x => x.homeAway === 'home'), away = c.competitors.find(x => x.homeAway === 'away');
    const note = (c.notes || []).map(n => n.headline).filter(Boolean).join(' · ');
    const stype = e.season?.type;
    return {
      id: `${lg}-${e.id}`, lg, day, t: e.date, st: st.name, done: !!st.completed && !/POSTPONED|CANCELED|CANCELLED|SUSPENDED/.test(st.name || ''),
      fin: st.shortDetail || '', a: away?.team?.id, h: home?.team?.id, sc: [Number(away?.score), Number(home?.score)],
      stype, wk: e.week?.number ?? null, note: stype === 3 || KNOCKOUT.test(note) ? note : '', lock: stype === 3 || KNOCKOUT.test(note) ? 1 : 0,
      ven: c.venue?.fullName || '', city: c.venue?.address?.city || '',
    };
  }).filter(e => e.a && e.h && (e.stype === 2 || e.stype === 3));
}
