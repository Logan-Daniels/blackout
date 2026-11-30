import { S, save, isRevealed, isLocked, showsEvent, modeOf, hideDay } from './store.js';
import { D, day, team, logo, tint } from './data.js';
import { t, fmtDay, relDay, lang } from './i18n.js';
import { status, finNote } from './pick.js';
import { openGame } from './player.js';
import { h, esc, norm } from './util.js';

export const F = { lg: null, sport: null, team: null }; // the filter bar's temporary narrowing
let want = 3;                                            // day sections to show
const ORDER = { play: 0, link: 0, none: 1, pending: 2 }; // link-outs are still watchable, so they rank by views too
const leagueOn = lg => D.index.leagues[lg] && modeOf(lg) !== 'none' && (!F.lg || F.lg === lg)
  && (!F.sport || D.index.leagues[lg].sp === F.sport) && (!F.team || F.team.lg === lg);
const passes = e => showsEvent(e) && leagueOn(e.lg) && (!F.team || e.a === F.team.id || e.h === F.team.id);
const lgName = lg => D.index.leagues[lg].s[lang()] || D.index.leagues[lg].s.en;
export const refresh = () => { renderFilters(); renderFeed(); };

export async function renderFeed() {
  const root = document.getElementById('feed');
  const days = D.index.days.filter(d => Object.keys(d.n).some(leagueOn));
  const out = []; let i = 0;
  while (out.length < want && i < days.length) {
    const batch = days.slice(i, i + 3); i += 3;
    const lists = await Promise.all(batch.map(d => day(d.d).catch(() => [])));
    batch.forEach((d, k) => { const evs = lists[k].filter(passes); if (evs.length) out.push([d.d, evs]); });
  }
  root.innerHTML = ''; root.setAttribute('aria-busy', 'false');
  for (const [d, evs] of out.slice(0, want)) root.append(daySection(d, evs));
  if (!out.length) root.append(h('p', { class: 'empty' }, esc(t('empty'))));
  if (out.length > want || i < days.length) root.append(h('button', { class: 'more', on: { click: () => { want += 3; renderFeed(); } } }, esc(t('show_earlier'))));
}

function daySection(d, evs) {
  evs.sort((a, b) => ORDER[status(a)] - ORDER[status(b)] || b.rk - a.rk || (a.t < b.t ? -1 : 1));
  const sec = h('section', { class: 'day' });
  const rel = relDay(d);
  const head = h('div', { class: 'dayhead' }, `<h2>${esc(fmtDay(d))}</h2>${rel ? `<span class="rel">${esc(rel)}</span>` : ''}`);
  const acts = h('div', { class: 'acts' });
  const hideable = evs.filter(e => !S.scores[e.lg]);
  if (hideable.length) {
    const shown = hideable.every(isRevealed);
    acts.append(h('button', { class: 'linkbtn', on: { click: () => {
      if (shown) hideDay(hideable); else hideable.forEach(e => { S.revealed[e.id] = 1; });
      save(); renderFeed();
    } } }, esc(t(shown ? 'hide_day' : 'reveal_day'))));
    acts.append(h('button', { class: 'linkbtn', title: t('caught_up_hint'), on: { click: () => {
      for (const e of hideable) if (!S.caught[e.lg] || S.caught[e.lg] < d) S.caught[e.lg] = d;
      save(); renderFeed();
    } } }, esc(t('caught_up'))));
  }
  head.append(acts);
  const grid = h('div', { class: 'grid' });
  for (const e of evs) grid.append(card(e, evs));
  sec.append(head, grid);
  return sec;
}

function card(e, list) {
  const A = team(e.lg, e.a), H = team(e.lg, e.h), st = status(e), locked = isLocked(e);
  const label = locked ? `${lgName(e.lg)} · ${t('locked_title')}` : `${A.n} @ ${H.n}`;
  const b = h('button', { class: `card ${st}${locked ? ' locked' : ''}`, style: `--ca:${tint(A)};--ch:${tint(H)}`, title: label, 'aria-label': `${label}. ${t('st_' + st)}` });
  if (locked) {
    b.innerHTML = `<img class="lgmark" src="${logo(D.index.leagues[e.lg].logo, 200)}" alt=""><span class="locknote">${esc(t('locked_title'))}</span>`;
  } else {
    let x = `<span class="half a"></span><span class="half h"></span><img class="lo a" src="${logo(A.l)}" alt="" loading="lazy"><img class="lo h" src="${logo(H.l)}" alt="" loading="lazy">`;
    if (isRevealed(e) && Number.isFinite(e.sc[0])) {
      const [p, q] = e.sc, note = finNote(e);
      x += `<span class="sc a${p < q ? ' lose' : ''}">${p}</span><span class="sc h${q < p ? ' lose' : ''}">${q}</span>${note ? `<span class="fin">${esc(note)}</span>` : ''}`;
    }
    if (S.watched[e.id]) x += '<span class="badge w" aria-hidden="true">✓</span>';
    if (st !== 'play') x += `<span class="badge s" aria-hidden="true">${{ link: '↗', none: '⊘', pending: '…' }[st]}</span>`;
    b.innerHTML = x;
  }
  b.addEventListener('click', () => openGame(e, list, renderFeed));
  return b;
}

export function renderFilters() {
  const bar = document.getElementById('filters'); bar.innerHTML = '';
  const chip = (label, on, fn, img) => h('button', { class: 'chip' + (on ? ' on' : ''), on: { click: fn } }, (img ? `<img src="${img}" alt="">` : '') + esc(label));
  bar.append(chip(t('all'), !F.lg && !F.sport && !F.team, () => { F.lg = F.sport = F.team = null; refresh(); }));
  const recent = new Set(D.index.days.slice(0, 14).flatMap(d => Object.keys(d.n))); // hide leagues in their off-season
  const lgs = S.order.filter(lg => D.index.leagues[lg] && modeOf(lg) !== 'none' && recent.has(lg)), sports = {};
  for (const lg of lgs) (sports[D.index.leagues[lg].sp] ||= []).push(lg);
  for (const [sp, ls] of Object.entries(sports)) {
    if (ls.length > 1) bar.append(chip(t('sport_' + sp), F.sport === sp, () => { F.sport = sp; F.lg = F.team = null; refresh(); }));
    for (const lg of ls) bar.append(chip(lgName(lg), F.lg === lg, () => { F.lg = lg; F.sport = F.team = null; refresh(); }, logo(D.index.leagues[lg].logo, 40)));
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
    for (const lg of lgs) for (const [id, T] of Object.entries(D.teams[lg] || {})) if (norm(T.n).includes(q) || norm(T.a) === q) hits.push({ lg, id, T });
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
