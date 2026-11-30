// Details for the game view, tailored to the sport, from ESPN's summary of each finished game:
// line score for every sport, plus a box score (basketball), goals, shots and goalies (hockey),
// scoring plays and leaders (football), or R/H/E, starting lineups and pitchers (baseball).
// One small JSON file per game in data/games/, fetched by the page only when it is needed.
import { LEAGUES } from '../config/leagues.mjs';
import { getJSON, norm } from './util.mjs';
import { legacyPlayers } from './photos.mjs';
const BASE = 'https://site.api.espn.com/apis/site/v2/sports/';
const num = x => (x == null || x === '' || x === '--' ? null : Number.isNaN(+x) ? x : +x);
// "Pavel Zacha Goal (7) Snap Shot, assists: Morgan Geekie (16), Mason Lohrei (8)" -> scorer, assists
function goal(text = '') {
  const m = /^(.+?) Goal \(\d+\)[^,]*(?:, assists?: (.+))?$/.exec(text);
  if (!m) return { w: text, a: [] };
  return { w: m[1], a: (m[2] || '').split(/,\s*/).map(x => x.replace(/\s*\(\d+\)$/, '')).filter(Boolean) };
}
export async function detail(e) {
  const L = LEAGUES[e.lg];
  const s = await getJSON(`${BASE}${L.espn}/summary?event=${e.id.split('-')[1]}`);
  const comp = s.header.competitions[0];
  const sides = ['away', 'home'].map(h => comp.competitors.find(c => c.homeAway === h));
  const ids = sides.map(c => c.team.id), side = id => ids.indexOf(id);
  const out = { ls: sides.map(c => (c.linescores || []).map(x => num(x.displayValue))), fin: comp.status?.type?.shortDetail || '' };
  const players = [...(s.boxscore?.players || [])].sort((a, b) => side(a.team.id) - side(b.team.id));
  const group = (p, name) => p.statistics.find(g => (g.name || g.type) === name) || null;
  const col = (g, a, k) => a.stats[g.labels.indexOf(k)];
  if (L.sport === 'basketball') {
    out.box = players.map(p => { const g = p.statistics[0];
      return g.athletes.filter(a => !a.didNotPlay && a.stats?.length).map(a => ({ id: a.athlete.id, n: a.athlete.shortName, s: a.starter ? 1 : 0,
        min: col(g, a, 'MIN'), pts: num(col(g, a, 'PTS')), reb: num(col(g, a, 'REB')), ast: num(col(g, a, 'AST')), fg: col(g, a, 'FG'), tp: col(g, a, '3PT') })); });
  } else if (L.sport === 'hockey') {
    out.goals = (s.plays || []).filter(p => p.scoringPlay).map(p => ({ p: p.period?.number, c: p.clock?.displayValue, s: side(p.team?.id), ...goal(p.text),
      st: { 'power-play': 'PP', 'short-handed': 'SH' }[p.strength?.abbreviation] || '' }));
    out.sog = [...(s.boxscore?.teams || [])].sort((a, b) => side(a.team.id) - side(b.team.id)).map(t => num(t.statistics.find(x => x.name === 'shotsTotal')?.displayValue));
    out.gk = players.map(p => { const g = group(p, 'goalies'); return g ? g.athletes.map(a => ({ id: a.athlete.id, n: a.athlete.shortName, sa: num(col(g, a, 'SA')), sv: num(col(g, a, 'SV')), pct: col(g, a, 'SV%') })) : []; });
  } else if (L.sport === 'football') {
    out.scoring = (s.scoringPlays || []).map(p => ({ q: p.period?.number, c: p.clock?.displayValue, s: side(p.team?.id), t: p.text, ty: p.scoringType?.abbreviation || p.type?.abbreviation || '', sc: [p.awayScore, p.homeScore] }));
    out.lead = players.map(p => Object.fromEntries(['passing', 'rushing', 'receiving'].map(k => { const g = group(p, k), a = g?.athletes?.[0];
      return [k, a ? { id: a.athlete.id, n: a.athlete.shortName, l: g.labels.slice(0, 4), v: a.stats.slice(0, 4) } : null]; })));
  } else if (L.sport === 'baseball') {
    out.rhe = sides.map(c => [num(c.score), num(c.hits), num(c.errors)]);
    out.lineup = players.map(p => { const g = group(p, 'batting') || p.statistics[0];
      return g.athletes.filter(a => a.starter && a.batOrder).sort((a, b) => a.batOrder - b.batOrder).map(a => ({ id: a.athlete.id, o: a.batOrder, n: a.athlete.shortName, pos: a.position?.abbreviation || a.athlete.position?.abbreviation || '' })); });
    out.pit = players.map(p => { const g = group(p, 'pitching'); return g ? g.athletes.map(a => ({ id: a.athlete.id, n: a.athlete.shortName, ip: col(g, a, 'IP'), h: num(col(g, a, 'H')), er: num(col(g, a, 'ER')),
      bb: num(col(g, a, 'BB')), k: num(col(g, a, 'K')), d: (a.notes || []).find(x => x.type === 'pitchingDecision')?.text || '' })) : []; });
  } else if (L.sport === 'soccer') {
    // starting XIs with formations (shown before the reveal), then goals, cards, substitutions and team stats
    const rost = [...(s.rosters || [])].sort((a, b) => side(a.team?.id) - side(b.team?.id));
    out.fm = rost.map(r => r.formation || '');
    out.xi = rost.map(r => (r.roster || []).filter(p => p.starter).map(p => ({ id: p.athlete?.id, n: p.athlete?.displayName || '', j: p.jersey || '', pos: p.position?.abbreviation || '', ph: legacyPlayers().byName.get(norm(p.athlete?.displayName))?.ph || undefined })));
    const kinds = { goal: 'goal', 'own-goal': 'og', 'red-card': 'red', 'yellow-red-card': 'red', 'yellow-card': 'yel', substitution: 'sub' };
    out.ev = (s.keyEvents || []).map(k => {
      const ty = k.type?.type || '', kind = /penalty/.test(ty) ? (k.scoringPlay ? 'pen' : 'pmiss') : kinds[ty];
      return kind ? { m: k.clock?.displayValue || '', s: side(k.team?.id), k: kind, p: (k.participants || []).map(x => x.athlete?.displayName).filter(Boolean), pi: (k.participants || []).map(x => x.athlete?.id) } : null;
    }).filter(Boolean);
    const want = ['possessionPct', 'totalShots', 'shotsOnTarget', 'wonCorners', 'foulsCommitted', 'yellowCards', 'redCards', 'offsides', 'saves'];
    const ts = [...(s.boxscore?.teams || [])].sort((a, b) => side(a.team.id) - side(b.team.id)).map(t => Object.fromEntries((t.statistics || []).map(x => [x.name, x.displayValue])));
    out.st = ts.length === 2 ? want.filter(k => ts[0][k] != null).map(k => [k, ts[0][k], ts[1][k]]) : [];
  }
  const TS = { basketball: ['fieldGoalsMade-fieldGoalsAttempted', 'fieldGoalPct', 'threePointFieldGoalsMade-threePointFieldGoalsAttempted', 'threePointFieldGoalPct',
      'freeThrowsMade-freeThrowsAttempted', 'totalRebounds', 'assists', 'steals', 'blocks', 'totalTurnovers', 'fastBreakPoints', 'pointsInPaint', 'largestLead'],
    hockey: ['shotsTotal', 'powerPlayGoals', 'powerPlayOpportunities', 'faceoffPercent', 'hits', 'blockedShots', 'giveaways', 'takeaways', 'penaltyMinutes'],
    football: ['firstDowns', 'totalYards', 'netPassingYards', 'rushingYards', 'thirdDownEff', 'fourthDownEff', 'redZoneAttempts', 'turnovers', 'sacksYardsLost', 'totalPenaltiesYards', 'possessionTime'] }[L.sport];
  if (TS) {
    const tm = [...(s.boxscore?.teams || [])].sort((a, b) => side(a.team.id) - side(b.team.id)).map(t => Object.fromEntries((t.statistics || []).map(x => [x.name, [x.label, x.displayValue]])));
    if (tm.length === 2) out.ts = TS.filter(k => tm[0][k] && tm[1][k]).map(k => [k, tm[0][k][0], tm[0][k][1], tm[1][k][1]]);
  }
  return out;
}
