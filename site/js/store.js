// Everything the visitor chooses lives in localStorage on their device. There is no account.
const KEY = 'blackout:v2';
const DEF = {
  lang: null, region: null,      // null = detect
  order: [],                     // league ids in the visitor's order
  show: {}, teams: {},           // league -> 'all' | 'some' | 'none', and the teams picked for 'some'
  scores: {},                    // league -> true: show results straight away in the game view
  revealed: {}, unlocked: {},    // game id -> 1: result revealed / playoff matchup revealed
  watched: {},                   // game id -> 1
  hideMatchups: false,           // opt-in: hide playoff and knockout matchups until revealed
  noembed: {},                   // source -> time it last refused to play here (rechecked after a week)
};
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { saved = {}; }
export const S = { ...structuredClone(DEF), ...saved };
export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode: settings last for this visit */ } }
// results only ever appear inside a game: revealed there, or shown straight away for a league
export const isRevealed = e => !!(S.scores[e.lg] || S.revealed[e.id]);
// a playoff or knockout matchup can give earlier results away, so visitors can choose (in Settings)
// to keep those matchups hidden until revealed; off by default
export const isLocked = e => !!S.hideMatchups && !!e.lock && !isRevealed(e) && !S.unlocked[e.id];
export const modeOf = lg => S.show[lg] || 'all';
export function showsEvent(e) {
  const m = modeOf(e.lg);
  if (m === 'none') return false;
  if (m === 'some') { const ts = S.teams[e.lg] || []; return e.a ? ts.includes(e.a) || ts.includes(e.h) : ts.includes(e.kind); } // F1: session types
  return true;
}
