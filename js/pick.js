// Which highlight a visitor gets: only ones viewable in their country, their language first, then
// ones that play here over ones that open on YouTube, then the source's priority (the league's
// own channel before broadcasters). Extended cuts only appear once the result is revealed,
// because only big games get one.
import { D } from './data.js?v=d984056033';
import { region, lang, t } from './i18n.js?v=d984056033';
import { S, isRevealed } from './store.js?v=d984056033';
const WEEK = 7 * 864e5;
// a video that refused to play here (YouTube error 150) is treated as link-only for a week; per video,
// because some channels (the Premier League's own) block some videos and not others
const learned = x => (S.noembed[x.v] && Date.now() - S.noembed[x.v] < WEEK && x.e ? { ...x, e: 0 } : x);
export function inRegion(x) {
  const R = region();
  if (R === 'XX') return !x.r && !x.b;
  return x.r ? x.r.includes(R) : x.b ? !x.b.includes(R) : true;
}
export function options(e) {
  const L = lang(), P = s => D.index.sources[s]?.p ?? 9;
  return e.hl.filter(x => inRegion(x) && (!x.x || isRevealed(e))).map(learned)
    .sort((a, b) => ((b.l === L) - (a.l === L)) || (b.e - a.e) || (P(a.s) - P(b.s)) || ((a.x || 0) - (b.x || 0)));
}
export function status(e) {
  if (!e.hl.length) return 'pending';
  const o = options(e);
  return !o.length ? 'none' : o[0].e ? 'play' : 'link';
}
// "Final/OT" -> "OT"; baseball extra innings "Final/10" -> "10 inn."
export function finNote(e) {
  const m = /\/(.+)$/.exec(e.fin || ''); if (!m) return '';
  return /^\d+$/.test(m[1]) ? `${m[1]} ${t('innings')}` : m[1];
}
