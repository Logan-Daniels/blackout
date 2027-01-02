// Tournament views (the World Cup): group tables built only from the results you've revealed, and
// the knockout bracket, laid out from the final outwards, with scores only where revealed.
import { isRevealed, isLocked } from './store.js?v=d984056033';
import { D, day, team, logo } from './data.js?v=d984056033';
import { t, roundOf } from './i18n.js?v=d984056033';
import { h, esc } from './util.js?v=d984056033';
import { openGame } from './player.js?v=d984056033';

export async function tournamentEvents(lg) {
  const days = D.index.days.filter(d => d.n[lg]);
  return (await Promise.all(days.map(d => day(d.d)))).flat().filter(e => e.lg === lg).sort((a, b) => (a.t < b.t ? -1 : 1));
}
const flag = (lg, id, w = 40) => `<img src="${logo(team(lg, id).l, w)}" alt="">`;

export function renderGroups(root, evs, done) {
  const groups = {};
  for (const e of evs) { const g = /^Group ([A-L])$/.exec(e.note || ''); if (g) (groups[g[1]] ||= []).push(e); }
  const wrap = h('div', { class: 'groups' });
  for (const [g, ms] of Object.entries(groups).sort()) {
    const tab = {}; let shown = 0;
    const row = id => (tab[id] ||= { id, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 });
    for (const e of ms) {
      row(e.h); row(e.a);
      if (!isRevealed(e) || !Number.isFinite(e.sc?.[0])) continue;
      shown++;
      const [x, y] = e.sc, A = row(e.a), H = row(e.h);
      A.p++; H.p++; A.gf += x; A.ga += y; H.gf += y; H.ga += x;
      if (x > y) { A.w++; A.pts += 3; H.l++; } else if (y > x) { H.w++; H.pts += 3; A.l++; } else { A.d++; H.d++; A.pts++; H.pts++; }
    }
    const lg = ms[0].lg, rows = Object.values(tab).sort((a, b) => b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf || team(lg, a.id).n.localeCompare(team(lg, b.id).n));
    const card = h('div', { class: 'gcard' });
    card.innerHTML = `<h3>${esc(roundOf(`Group ${g}`))}</h3><table class="gt"><tr><th></th><th>${t('gp_p')}</th><th>${t('gp_w')}</th><th>${t('gp_d')}</th><th>${t('gp_l')}</th><th>${t('gp_gd')}</th><th>${t('gp_pts')}</th></tr>
      ${rows.map(r => `<tr><td>${flag(lg, r.id)}${esc(team(lg, r.id).s)}</td><td>${r.p}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td>${r.gf - r.ga > 0 ? '+' : ''}${r.gf - r.ga}</td><td><b>${r.pts}</b></td></tr>`).join('')}</table>
      <p class="gnote">${esc(t('revealed_of', { n: shown, m: ms.length }))}</p>`;
    const list = h('div', { class: 'gms' });
    for (const e of ms) list.append(h('button', { class: 'gm', title: `${team(lg, e.h).n} ${t('vs')} ${team(lg, e.a).n}`, on: { click: () => openGame(e, ms, done) } },
      `${flag(lg, e.h)}<span>${isRevealed(e) && Number.isFinite(e.sc?.[0]) ? `${e.sc[1]}-${e.sc[0]}` : t('vs')}</span>${flag(lg, e.a)}`));
    card.append(list); wrap.append(card);
  }
  root.append(wrap);
}

const ORDER = ['r32', 'r16', 'qf', 'sf', 'final'];
const rnd = e => { const n = e.note || ''; return /round of 32/i.test(n) ? 'r32' : /round of 16/i.test(n) ? 'r16' : /quarter/i.test(n) ? 'qf' : /semi/i.test(n) ? 'sf' : /3rd|third/i.test(n) ? 'third' : /final/i.test(n) ? 'final' : null; };
export async function renderBracket(root, evs, done) {
  // as in the World Cup edition, a team shows in its place once it has clinched it, even if the slider hasn't reached the game
  const clin = evs[0]?.lg === 'wc' ? (await import('./wc-clinch.js')).clinchedSides(evs, id => team('wc', id).n, isRevealed) : null;
  const ko = evs.filter(rnd), of = r => ko.filter(e => rnd(e) === r), final = of('final')[0];
  if (!final) return;
  const prev = (m, id) => { const r = ORDER[ORDER.indexOf(rnd(m)) - 1]; return r ? of(r).find(x => x.a === id || x.h === id) : null; };
  const BH = 56, BW = 140, GAP = 18, TOP = 34, pos = []; const leaf = { L: 0, R: 0 };
  const place = (m, depth, side) => {
    const kids = [prev(m, m.h), prev(m, m.a)].filter(Boolean);
    const y = kids.length ? kids.map(k => place(k, depth + 1, side)).reduce((a, b) => a + b, 0) / kids.length : leaf[side]++ * (BH + 14);
    pos.push({ m, col: side === 'L' ? 4 - depth : 4 + depth, y, kids });
    return y;
  };
  const sfL = prev(final, final.h), sfR = prev(final, final.a);
  const yl = sfL ? place(sfL, 1, 'L') : 0, yr = sfR ? place(sfR, 1, 'R') : 0;
  const yf = (yl + yr) / 2; pos.push({ m: final, col: 4, y: yf, kids: [sfL, sfR].filter(Boolean) });
  const third = of('third')[0]; if (third) pos.push({ m: third, col: 4, y: yf + BH * 2.4, kids: [], third: 1 });
  const W = 9 * (BW + GAP), Hh = Math.max(leaf.L, leaf.R) * (BH + 14) + TOP + 20;
  const wrap = h('div', { class: 'bwrap' }), b = h('div', { class: 'bracket', style: `width:${W}px;height:${Hh}px` });
  const cols = ['r32', 'r16', 'qf', 'sf', 'final', 'sf', 'qf', 'r16', 'r32'];
  b.innerHTML = cols.map((r, i) => `<div class="blab" style="left:${i * (BW + GAP)}px;width:${BW}px">${esc(t('rd_' + r))}</div>`).join('');
  let lines = '';
  const at = new Map(pos.map(p => [p.m.id, p]));
  for (const p of pos) for (const k of p.kids) {
    const c = at.get(k.id), left = c.col < p.col, x1 = c.col * (BW + GAP) + (left ? BW : 0), x2 = p.col * (BW + GAP) + (left ? 0 : BW), xm = (x1 + x2) / 2;
    lines += `<path d="M${x1} ${c.y + TOP + BH / 2} H${xm} V${p.y + TOP + BH / 2} H${x2}"/>`;
  }
  b.insertAdjacentHTML('afterbegin', `<svg class="blines" width="${W}" height="${Hh}">${lines}</svg>`);
  const list = pos.map(p => p.m);
  for (const p of pos) {
    const e = p.m, lg = e.lg, hide = isLocked(e);
    const res = isRevealed(e) && Number.isFinite(e.sc?.[0]) ? { h: e.sc[1], a: e.sc[0], ph: e.so?.[1], pa: e.so?.[0] } : null;
    const win = res && (res.h !== res.a ? (res.h > res.a ? 'h' : 'a') : res.ph != null && res.ph !== res.pa ? (res.ph > res.pa ? 'h' : 'a') : null);
    const line = (id, side) => { const known = !hide || !!clin?.get(e.id)?.has(id); return `<span class="bt${win ? (win === side ? ' win' : ' lose') : ''}${hide && known ? ' clin' : ''}"${hide && known ? ` title="${esc(t('clinched'))}"` : ''}>${!known ? '<i></i>?' : `${flag(lg, id)}${esc(team(lg, id).s)}`}${res ? `<b>${res[side]}${e.so ? ` <small>(${side === 'h' ? res.ph : res.pa})</small>` : ''}</b>` : ''}</span>`; };
    const btn = h('button', { class: 'bm' + (p.third ? ' third' : ''), style: `left:${p.col * (BW + GAP)}px;top:${p.y + TOP}px;width:${BW}px;height:${BH}px`, title: roundOf(e.note) }, line(e.h, 'h') + line(e.a, 'a'));
    btn.addEventListener('click', () => openGame(e, list, done));
    b.append(btn);
  }
  wrap.append(b); root.append(wrap);
}
