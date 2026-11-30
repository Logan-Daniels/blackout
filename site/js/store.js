// Everything the visitor chooses lives in localStorage on their device. There is no account.
const KEY = 'blackout:v2';
const DEF = {
  lang: null, region: null,      // null = detect
  order: [],                     // league ids in the visitor's order
  show: {}, teams: {},           // league -> 'all' | 'some' | 'none', and the teams picked for 'some'
  scores: {},                    // league -> true: always show scores for that league
  revealed: {}, unlocked: {},    // game id -> 1: result revealed / playoff matchup revealed
  caught: {},                    // league -> 'YYYY-MM-DD': caught up through that day
  watched: {},                   // game id -> 1
  noembed: {},                   // source -> time it last refused to play here (rechecked after a week)
};
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { saved = {}; }
export const S = { ...structuredClone(DEF), ...saved };
export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode: settings last for this visit */ } }
const dayBefore = d => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() - 1); return x.toISOString().slice(0, 10); };
export const isRevealed = e => !!(S.scores[e.lg] || S.revealed[e.id] || (S.caught[e.lg] && S.caught[e.lg] >= e.day));
// a playoff or knockout matchup gives earlier results away, so it stays hidden until you have
// caught up to the day before it, revealed it, or chosen to always see that league's scores
export const isLocked = e => !!e.lock && !isRevealed(e) && !S.unlocked[e.id] && !(S.caught[e.lg] && S.caught[e.lg] >= dayBefore(e.day));
export const modeOf = lg => S.show[lg] || 'all';
export function showsEvent(e) {
  const m = modeOf(e.lg);
  if (m === 'none') return false;
  if (m === 'some') { const ts = S.teams[e.lg] || []; return ts.includes(e.a) || ts.includes(e.h); }
  return true;
}
export function hideDay(events) {
  for (const e of events) {
    delete S.revealed[e.id];
    if (S.caught[e.lg] && S.caught[e.lg] >= e.day) S.caught[e.lg] = dayBefore(e.day);
  }
}
