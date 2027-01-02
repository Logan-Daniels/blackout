import { S, save, isLocked, showsEvent, modeOf, isRevealed } from './store.js?v=d984056033';
import { D, day, team, logo, pairColours, css, logoFor } from './data.js?v=d984056033';
import { t, fmtDay, relDay, lang, locale, roundOf } from './i18n.js?v=d984056033';
import { status } from './pick.js?v=d984056033';
import { openGame } from './player.js?v=d984056033';
import { h, esc, norm } from './util.js?v=d984056033';
import { tournamentEvents, renderGroups, renderBracket } from './tournament.js?v=d984056033';

export const F = { lg: null, sport: null, team: null, view: 'matches' }; // the filter bar's temporary narrowing
let want = 3;                                            // day sections to show
const ORDER = { play: 0, link: 0, none: 1, pending: 2 }; // link-outs are still watchable, so they rank by views too
// a team filter follows a soccer club across competitions (ESPN uses the same club id in all of them)
const teamLeague = lg => F.team.lg === lg || (D.index.leagues[lg]?.sp === 'soccer' && D.index.leagues[F.team.lg]?.sp === 'soccer');
const leagueOn = lg => D.index.leagues[lg] && modeOf(lg) !== 'none' && (!F.lg || F.lg === lg)
  && (!F.sport || D.index.leagues[lg].sp === F.sport) && (!F.team || teamLeague(lg));
const passes = e => showsEvent(e) && leagueOn(e.lg) && (!F.team || e.a === F.team.id || e.h === F.team.id);
const lgName = lg => D.index.leagues[lg].s[lang()] || D.index.leagues[lg].s.en;
export const refresh = () => { renderFilters(); renderFeed(); };

// World Cup knockout places already clinched from the revealed results (see wc-clinch.js), for the locked cards
let CLINCH = null;
export async function renderFeed() {
  const root = document.getElementById('feed');
  CLINCH = null;
  let extra = null;
  // a tournament (the World Cup) can also be seen as group tables or as its bracket
  if (F.lg && D.index.leagues[F.lg]?.arch) {
    const bar = h('div', { class: 'views' });
    // tournaments get the World Cup edition's day slider: results, stats and matchups through a day
    if (D.index.leagues[F.lg].tour) bar.append(slider(F.lg));
    for (const v of ['matches', 'groups', 'bracket']) bar.append(h('button', { class: 'opt' + (F.view === v ? ' on' : ''), on: { click: () => { F.view = v; renderFeed(); } } }, esc(t('view_' + v))));
    if (F.view !== 'matches') {
      const evs = await tournamentEvents(F.lg);
      root.innerHTML = ''; root.setAttribute('aria-busy', 'false'); root.append(bar);
      await (F.view === 'groups' ? renderGroups : renderBracket)(root, evs, renderFeed);
      return;
    }
    if (F.lg === 'wc') CLINCH = (await import('./wc-clinch.js')).clinchedSides(await tournamentEvents('wc'), id => team('wc', id).n, isRevealed);
    extra = bar;
  }
  const days = D.index.days.filter(d => Object.keys(d.n).some(leagueOn));
  const out = []; let i = 0;
  while (out.length < want && i < days.length) {
    const batch = days.slice(i, i + 3); i += 3;
    const lists = await Promise.all(batch.map(d => day(d.d).catch(() => [])));
    batch.forEach((d, k) => { const evs = lists[k].filter(passes); if (evs.length) out.push([d.d, evs]); });
  }
  root.innerHTML = ''; root.setAttribute('aria-busy', 'false');
  if (extra) root.append(extra);
  for (const [d, evs] of out.slice(0, want)) root.append(daySection(d, evs));
  if (!out.length) root.append(h('p', { class: 'empty' }, esc(t('empty'))));
  if (out.length > want || i < days.length) root.append(h('button', { class: 'more', on: { click: () => { want += 3; renderFeed(); } } }, esc(t('show_earlier'))));
}

function slider(lg) {
  const days = D.index.days.filter(d => d.n[lg]).map(d => d.d).sort(), cur = S.through[lg];
  const at = cur ? Math.max(0, days.filter(d => d <= cur).length) : 0;
  const label = i => (i === 0 ? t('nothing_revealed') : new Intl.DateTimeFormat(locale(), { weekday: 'short', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(days[i - 1] + 'T12:00:00Z')));
  const wrap = h('div', { class: 'thru' }, `<span>${esc(t('through'))}</span>`);
  const input = h('input', { type: 'range', min: 0, max: days.length, step: 1, value: at, 'aria-label': t('through') });
  const out = h('b', {}, esc(label(at)));
  let timer = null;
  input.addEventListener('input', () => {
    const i = +input.value; out.textContent = label(i);
    if (i === 0) delete S.through[lg]; else S.through[lg] = days[i - 1];
    save(); clearTimeout(timer); timer = setTimeout(renderFeed, 150);
  });
  wrap.append(input, out); return wrap;
}

function daySection(d, evs) {
  evs.sort((a, b) => ORDER[status(a)] - ORDER[status(b)] || b.rk - a.rk || (a.t < b.t ? -1 : 1));
  const sec = h('section', { class: 'day' });
  const rel = relDay(d);
  const head = h('div', { class: 'dayhead' }, `<h2>${esc(fmtDay(d))}</h2>${rel ? `<span class="rel">${esc(rel)}</span>` : ''}`);
  const grid = h('div', { class: 'grid' });
  for (const e of evs) grid.append(card(e, evs));
  sec.append(head, grid);
  return sec;
}

const f1Label = e => `${e.gp} · ${t('f1_' + e.kind)}`;
const img = (side, x) => `<img class="lo ${side}${x.outline ? ' ol' : ''}" src="${logo(x.src)}" alt="" loading="lazy">`;
const flag = e => (e.cc ? ` style="background-image:linear-gradient(rgba(0,0,0,.3),rgba(0,0,0,.3)),url(https://flagcdn.com/${e.cc}.svg)"` : '');
function card(e, list) {
  const st = status(e), locked = isLocked(e), solo = !e.a;
  const A = solo ? null : team(e.lg, e.a), H = solo ? null : team(e.lg, e.h), [ca, ch] = solo ? [] : pairColours(A, H);
  const soc = D.index.leagues[e.lg].sp === 'soccer'; // soccer reads home team first, on the left
  const [L, R, cl, cr] = soc ? [H, A, ch, ca] : [A, H, ca, ch];
  const lockName = D.index.leagues[e.lg].tour && e.note ? roundOf(e.note) : t('locked_title');
  // a locked World Cup game whose places are partly or fully clinched shows those teams, in their own first colour
  // (the matchup's colour choice would depend on the hidden opponent), and a question mark for the rest
  const clin = locked && !solo ? CLINCH?.get(e.id) : null, part = !!clin?.size;
  const [Lid, Rid] = soc ? [e.h, e.a] : [e.a, e.h], own = T => T.p?.[0] || T.c || '8a93a3', NEU = '2a2f38';
  const [pl, pr] = part ? [clin.has(Lid) ? own(L) : NEU, clin.has(Rid) ? own(R) : NEU] : [];
  const label = solo ? f1Label(e) : part ? `${clin.has(Lid) ? L.n : '?'} ${t('vs')} ${clin.has(Rid) ? R.n : '?'} · ${lockName}` : locked ? `${lgName(e.lg)} · ${lockName}` : soc ? `${H.n} ${t('vs')} ${A.n}` : `${A.n} @ ${H.n}`;
  const b = h('button', { class: `card ${st}${locked && !part ? ' locked' : ''}${solo ? ' solo' : ''}`, style: solo ? '' : part ? `--ca:${css(pl)};--ch:${css(pr)}` : `--ca:${css(cl)};--ch:${css(cr)}`, title: label, 'aria-label': `${label}. ${t('st_' + st)}` });
  const lg = logo(D.index.leagues[e.lg].logo, 200);
  let x = solo ? `<span class="half a"></span><span class="half h"${flag(e)}></span><img class="lo a" src="${lg}" alt=""><span class="gp"><b>${esc(e.gp)}</b><small>${esc(t('f1_' + e.kind))}</small></span>`
    : part ? `<span class="half a"></span><span class="half h"></span>${clin.has(Lid) ? img('a', logoFor(L, pl)) : '<span class="lo a q">?</span>'}${clin.has(Rid) ? img('h', logoFor(R, pr)) : '<span class="lo h q">?</span>'}`
    : locked ? `<img class="lgmark" src="${lg}" alt=""><span class="locknote">${esc(lockName)}</span>`
    : `<span class="half a"></span><span class="half h"></span>${img('a', logoFor(L, cl))}${img('h', logoFor(R, cr))}`;
  // no watched tick or YouTube arrow on the cards (clutter); only 'no highlights' and 'highlights coming' get a mark
  if (st === 'none' || st === 'pending') x += `<span class="badge s" aria-hidden="true">${{ none: '⊘', pending: '…' }[st]}</span>`;
  b.innerHTML = x;
  b.addEventListener('click', () => openGame(e, list, renderFeed));
  return b;
}

export function renderFilters() {
  const bar = document.getElementById('filters'); bar.innerHTML = '';
  const chip = (label, on, fn, img) => h('button', { class: 'chip' + (on ? ' on' : ''), on: { click: fn } }, (img ? `<img src="${img}" alt="">` : '') + esc(label));
  bar.append(chip(t('all'), !F.lg && !F.sport && !F.team, () => { F.lg = F.sport = F.team = null; refresh(); }));
  const recent = new Set(D.index.days.slice(0, 14).flatMap(d => Object.keys(d.n))); // hide leagues in their off-season
  const lgs = S.order.filter(lg => D.index.leagues[lg] && modeOf(lg) !== 'none' && (recent.has(lg) || D.index.leagues[lg].pin)), sports = {};
  for (const lg of lgs) (sports[D.index.leagues[lg].sp] ||= []).push(lg);
  for (const [sp, ls] of Object.entries(sports)) {
    if (ls.length > 1) bar.append(chip(t('sport_' + sp), F.sport === sp, () => { F.sport = sp; F.lg = F.team = null; refresh(); }));
    for (const lg of ls) bar.append(chip(lgName(lg), F.lg === lg, () => { F.lg = lg; F.sport = F.team = null; F.view = 'matches'; refresh(); }, logo(D.index.leagues[lg].logo, 40)));
  }
  if (F.team) {
    const T = team(F.team.lg, F.team.id);
    bar.append(h('button', { class: 'chip on', title: t('clear'), on: { click: () => { F.team = null; refresh(); } } }, `<img src="${logo(T.l, 40)}" alt="">${esc(T.n)}<span class="x">✕</span>`));
  } else bar.append(teamSearch(lgs));
}

function teamSearch(lgs) {
  const wrap = h('div', { class: 'tsearch' }), input = h('input', { type: 'search', placeholder: t('find_team'), 'aria-label': t('find_team') });
  let drop = null, hits = [], hi = 0;
  const close = () => { drop?.remove(); drop = null; };
  const pick = x => { close(); F.team = x; F.lg = F.sport = null; refresh(); };
  const draw = () => {
    close(); const q = norm(input.value.trim()); if (!q) return;
    hits = [];
    const seen = new Set(); // a soccer club is listed once, though it plays in several competitions
    for (const lg of lgs) for (const [id, T] of Object.entries(D.teams[lg] || {})) { // F1 has no teams
      const key = D.index.leagues[lg].sp === 'soccer' ? 's:' + id : lg + ':' + id;
      if (!seen.has(key) && (norm(T.n).includes(q) || norm(T.a) === q)) { seen.add(key); hits.push({ lg, id, T }); }
    }
    hits = hits.slice(0, 12); hi = 0; if (!hits.length) return;
    const r = input.getBoundingClientRect();
    drop = h('div', { class: 'drop', style: `top:${r.bottom + 6}px;left:${Math.min(r.left, innerWidth - 260)}px` });
    hits.forEach((x, k) => drop.append(h('button', { class: k === hi ? 'hi' : '', on: { mousedown: ev => { ev.preventDefault(); pick(x); } } }, `<img src="${logo(x.T.l, 44)}" alt="">${esc(x.T.n)}<small>${esc(lgName(x.lg))}</small>`)));
    document.body.append(drop);
  };
  input.addEventListener('input', draw);
  input.addEventListener('blur', () => setTimeout(close, 100));
  input.addEventListener('keydown', ev => {
    if (!drop) return;
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); hi = (hi + (ev.key === 'ArrowDown' ? 1 : hits.length - 1)) % hits.length; [...drop.children].forEach((n, k) => n.classList.toggle('hi', k === hi)); }
    if (ev.key === 'Enter') { ev.preventDefault(); pick(hits[hi]); }
    if (ev.key === 'Escape') close();
  });
  wrap.append(input); return wrap;
}
