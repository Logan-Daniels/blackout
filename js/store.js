// Everything the visitor chooses lives in localStorage on their device. There is no account.
import { D } from './data.js?v=d984056033';
const KEY = 'blackout:v2';
const DEF = {
  lang: null, region: null,      // null = detect
  order: [],                     // league ids in the visitor's order
  show: {}, teams: {},           // league -> 'all' | 'some' | 'none', and the teams picked for 'some'
  scores: {},                    // league -> true: show results straight away in the game view
  revealed: {}, unlocked: {},    // game id -> 1: result revealed / playoff matchup revealed
  watched: {},                   // game id -> 1
  through: {},                   // tournament -> 'YYYY-MM-DD': its day slider (results revealed through that day)
  hideMatchups: false,           // opt-in: hide playoff and knockout matchups until revealed
  noembed: {},                   // source -> time it last refused to play here (rechecked after a week)
};
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { saved = {}; }
export const S = { ...structuredClone(DEF), ...saved };
export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode: settings last for this visit */ } }
// results only ever appear inside a game: revealed there, or shown straight away for a league
const dayBefore = d => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() - 1); return x.toISOString().slice(0, 10); };
export const isRevealed = e => !!(S.scores[e.lg] || S.revealed[e.id] || (S.through[e.lg] && S.through[e.lg] >= e.day));
// a playoff or knockout matchup can give earlier results away, so visitors can choose (in Settings)
// to keep those matchups hidden until revealed; off by default
// tournaments (the World Cup) hide them by default, as the World Cup edition did, until the day slider passes them
export const isLocked = e => !!(S.hideMatchups || D.index?.leagues?.[e.lg]?.tour) && !!e.lock && !isRevealed(e) && !S.unlocked[e.id] && !(S.through[e.lg] && S.through[e.lg] >= dayBefore(e.day));
export const modeOf = lg => S.show[lg] || 'all';
export function showsEvent(e) {
  const m = modeOf(e.lg);
  if (m === 'none') return false;
  if (m === 'some') { const ts = S.teams[e.lg] || []; return e.a ? ts.includes(e.a) || ts.includes(e.h) : ts.includes(e.kind); } // F1: session types
  return true;
}
