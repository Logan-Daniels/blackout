// Formula 1 from Jolpica (the open successor to the Ergast API, no key): the season calendar
// gives each session's time; results give the starting grid and classification. Each qualifying,
// sprint and race becomes one event on the site. Practice sessions are left out.
import { getJSON, norm } from './util.mjs';
const API = 'https://api.jolpi.ca/ergast/f1/';
export const TEAM_COLOURS = { mclaren: 'ff8000', ferrari: 'e8002d', mercedes: '27f4d2', red_bull: '3671c6', aston_martin: '229971', alpine: '0093cc',
  williams: '64c4ff', rb: '6692ff', haas: 'b6babd', sauber: '52e252', audi: 'bb0a30', cadillac: '9ea3a8' };
// host country -> ISO code, for the flag on F1 cards
const CC = { Australia: 'au', China: 'cn', Japan: 'jp', Bahrain: 'bh', 'Saudi Arabia': 'sa', USA: 'us', 'United States': 'us', Italy: 'it', Monaco: 'mc', Spain: 'es',
  Canada: 'ca', Austria: 'at', UK: 'gb', 'United Kingdom': 'gb', Belgium: 'be', Hungary: 'hu', Netherlands: 'nl', Azerbaijan: 'az', Singapore: 'sg', Mexico: 'mx',
  Brazil: 'br', UAE: 'ae', 'United Arab Emirates': 'ae', Qatar: 'qa', Portugal: 'pt', France: 'fr', Germany: 'de', Turkey: 'tr', Argentina: 'ar',
  'South Africa': 'za', Thailand: 'th', Korea: 'kr', 'South Korea': 'kr', Malaysia: 'my', Vietnam: 'vn', India: 'in', Russia: 'ru' };
const KINDS = [['sq', 'SprintQualifying'], ['sq', 'SprintShootout'], ['sprint', 'Sprint'], ['quali', 'Qualifying'], ['race', null]];
const LEN = { sq: 1, sprint: 1, quali: 1.25, race: 2.5 }; // hours until a session is safely over
let calendar = null;
export async function sessions(season) {
  calendar ||= (await getJSON(`${API}${season}.json?limit=100`)).MRData.RaceTable.Races;
  const out = [];
  for (const r of calendar) {
    const name = r.raceName.replace(/ Grand Prix$/, '');
    for (const [kind, key] of KINDS) {
      const s = key ? r[key] : { date: r.date, time: r.time };
      if (!s?.date) continue;
      if (out.some(x => x.id === `f1-${season}-${r.round}-${kind}`)) continue;
      const t = `${s.date}T${s.time || '12:00:00Z'}`;
      out.push({ id: `f1-${season}-${r.round}-${kind}`, lg: 'f1', day: s.date, t, kind, gp: name, round: +r.round, ven: r.Circuit.circuitName,
        city: r.Circuit.Location.locality, country: r.Circuit.Location.country, cc: CC[r.Circuit.Location.country] || null, done: Date.now() > new Date(t).getTime() + LEN[kind] * 3.6e6 });
    }
  }
  return out;
}
// "Race Highlights | 2026 Qatar Grand Prix", "Qatar Grand Prix Extended Race Highlights",
// "Formula 1: Qatar Grand Prix | FULL HIGHLIGHTS" -> the session it belongs to
export function match(title, pub, events) {
  const t = ' ' + norm(title) + ' ';
  if (/ (fp[123]|practice) /.test(t)) return null;
  const kind = / sprint (qualifying|shootout) /.test(t) ? 'sq' : / sprint /.test(t) ? 'sprint' : / qualifying /.test(t) ? 'quali' : 'race';
  const keys = e => [e.gp, e.city, e.country].map(norm).filter(k => k.length > 2);
  const c = events.filter(e => e.kind === kind && keys(e).some(k => t.includes(' ' + k + ' ')))
    .filter(e => { const h = (new Date(pub) - new Date(e.t)) / 3.6e6; return h > 0 && h < 96; });
  return c.sort((a, b) => (a.t < b.t ? 1 : -1))[0] || null;
}
const driver = (x, extra) => [Number(x.position) || null, x.Driver.code || x.Driver.familyName.slice(0, 3).toUpperCase(), `${x.Driver.givenName} ${x.Driver.familyName}`,
  x.Constructor.name, TEAM_COLOURS[x.Constructor.constructorId] || '8a93a3', ...extra];
export async function detail(e) {
  const [, season, round] = e.id.split('-');
  if (e.kind === 'race' || e.kind === 'sprint') {
    const path = e.kind === 'race' ? 'results' : 'sprint';
    const r = (await getJSON(`${API}${season}/${round}/${path}.json`)).MRData.RaceTable.Races[0];
    const rows = r?.[e.kind === 'race' ? 'Results' : 'SprintResults'] || [];
    if (!rows.length) return null;
    return {
      grid: rows.filter(x => +x.grid > 0).sort((a, b) => a.grid - b.grid).map(x => { const d = driver(x, []); d[0] = +x.grid; return d; })
        .concat(rows.filter(x => +x.grid === 0).map(x => { const d = driver(x, []); d[0] = 'PL'; return d; })), // pit lane starts
      res: rows.map(x => driver(x, [x.Time?.time || x.status, Number(x.points) || 0, x.positionText])),
    };
  }
  if (e.kind === 'quali') {
    const r = (await getJSON(`${API}${season}/${round}/qualifying.json`)).MRData.RaceTable.Races[0];
    return r ? { res: r.QualifyingResults.map(x => driver(x, [x.Q1 || '', x.Q2 || '', x.Q3 || ''])) } : null;
  }
  return null;
}
