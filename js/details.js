// The results part of the game view, tailored to the sport. Starting lineups (baseball) and the
// starting grid (F1) appear before the reveal because they don't give the result away; scores,
// box scores, goals, scoring plays, pitching lines and classifications wait for it.
import { D, team, logo, pairColours } from './data.js?v=d984056033';
import { t, spell } from './i18n.js?v=d984056033';
import { finNote } from './pick.js?v=d984056033';
import { esc } from './util.js?v=d984056033';
import { openCard } from './card.js?v=d984056033';
const cache = new Map();
let LINES = new Map(), CUR = null;
const SLUG = { basketball: 'nba', hockey: 'nhl', football: 'nfl', baseball: 'mlb' };
const faceUrl = (e, id) => { const sp = D.index.leagues[e.lg]?.sp, slug = e.lg === 'wnba' ? 'wnba' : SLUG[sp];
  return slug && id ? `https://a.espncdn.com/combiner/i?img=/i/headshots/${slug}/players/full/${encodeURIComponent(id)}.png&w=120&h=88&scale=crop` : null; };
const face = (id, ph) => { const u = ph || (CUR && faceUrl(CUR, id)); return u ? `<img class="hs" src="${esc(u)}" alt="" loading="lazy" onerror="this.remove()">` : ''; };
const pl = (id, name, side, line = [], ph) => { if (!id) return esc(name); const had = LINES.get(String(id)); LINES.set(String(id), { name, line: line.length ? line : had?.line || [], ph: ph || had?.ph }); return `${face(id, ph || had?.ph)}<button class="pl" data-p="${esc(id)}" data-s="${side}">${esc(name)}</button>`; };
const load = id => { if (!cache.has(id)) cache.set(id, fetch(`./data/games/${id}.json`).then(r => (r.ok ? r.json() : null)).catch(() => null)); return cache.get(id); };
const box = (title, html) => `<div class="dbox">${title ? `<h3>${esc(title)}</h3>` : ''}${html}</div>`;
const sur = n => String(n || '').replace(/^([A-Z]\.\s*)+/, '');
const sportOf = e => D.index.leagues[e.lg].sp;
function perLabel(e, i) {
  const sp = sportOf(e), reg = sp === 'basketball' ? 4 : sp === 'football' ? 4 : sp === 'hockey' ? 3 : 99;
  if (i < reg) return String(i + 1);
  if (sp === 'hockey' && !e.lock && i === 4) return 'SO';
  return i === reg ? 'OT' : `${i - reg + 1}OT`;
}
const table = (head, rows, cls = '') => `<table class="dt ${cls}"><tr>${head.map(x => `<th>${esc(x)}</th>`).join('')}</tr>${rows.join('')}</table>`;
const tr = (cells, cls = '') => `<tr class="${cls}">${cells.map(c => `<td>${c}</td>`).join('')}</tr>`;
const tlogo = (e, side, w = 40) => { const T = team(e.lg, side ? e.h : e.a); return `<img src="${logo(T.l, w)}" alt="">`; };

export async function renderDetails(e, revealed, el) {
  el.dataset.for = e.id; el.innerHTML = ''; LINES = new Map(); CUR = e;
  const d = await load(e.id);
  if (el.dataset.for !== e.id) return; // the visitor moved to another game while this loaded
  const sp = sportOf(e), parts = [];
  if (sp === 'motorsport') parts.push(...f1(e, d, revealed));
  else if (sp === 'soccer') {
    if (revealed && Number.isFinite(e.sc?.[0])) parts.push(scoreline(e, null));
    parts.push(...soccer(e, d, revealed, ...pairColours(team(e.lg, e.a), team(e.lg, e.h))));
  } else {
    if (revealed && Number.isFinite(e.sc?.[0])) parts.push(scoreline(e, d));
    if (sp === 'baseball' && d?.lineup?.some(x => x.length)) parts.push(lineups(e, d));
    if (sp === 'football' && d?.st?.some(x => x.length)) parts.push(nflLineup(e, d));
    if (revealed && d) parts.push(...({ basketball, hockey, football, baseball }[sp]?.(e, d) || []), ...boxes(e, d));
  }
  if (revealed && d?.ts?.length) parts.push(box(t('team_stats'), table(['', team(e.lg, e.a).s, team(e.lg, e.h).s], d.ts.map(([k, label, x, y]) => tr([esc(t('ts_' + k) === 'ts_' + k ? spell(label) : t('ts_' + k)), esc(x), esc(y)])))));
  el.innerHTML = parts.length ? `<div class="det">${parts.join('')}</div>` : '';
  el.onclick = ev => { const b = ev.target.closest('[data-p]'); if (b) openCard(e, b.dataset.p, +b.dataset.s, LINES.get(b.dataset.p)); };
}

function scoreline(e, d) {
  const A = team(e.lg, e.a), H = team(e.lg, e.h), [p, q] = e.sc;
  const note = sportOf(e) === 'soccer' ? [/AET/i.test(e.fin) ? t('aet') : '', e.so ? `${t('pens')} ${e.so[0]}-${e.so[1]}` : ''].filter(Boolean).join(' · ') : finNote(e);
  const one = (T, me, them) => `<span class="${me < them ? 'lose' : ''}"><img src="${logo(T.l, 76)}" alt="">${esc(T.s)} ${me}</span>`;
  let x = `<div class="score">${sportOf(e) === 'soccer' ? one(H, q, p) + one(A, p, q) : one(A, p, q) + one(H, q, p)}<span class="note">${esc([sportOf(e) === 'soccer' ? t('ft') : t('final'), note].filter(Boolean).join(' · '))}</span></div>`;
  const n = Math.max(d?.ls?.[0]?.length || 0, d?.ls?.[1]?.length || 0);
  if (n) {
    const bb = sportOf(e) === 'baseball' && d.rhe;
    const head = ['', ...Array.from({ length: n }, (_, i) => perLabel(e, i)), ...(bb ? ['R', 'H', 'E'] : ['T'])];
    x += table(head, [0, 1].map(s => tr([tlogo(e, s) + esc(team(e.lg, s ? e.h : e.a).a), ...Array.from({ length: n }, (_, k) => d.ls[s][k] ?? ''),
      ...(bb ? d.rhe[s].map((v, k) => (k === 0 ? `<b>${v ?? ''}</b>` : v ?? '')) : [`<b>${e.sc[s]}</b>`])])));
  }
  return box('', x);
}

function basketball(e, d) {
  return [box(t('box_score'), `<div class="two">${[0, 1].map(s => table([team(e.lg, s ? e.h : e.a).s, 'MIN', 'PTS', 'REB', 'AST', 'FG', '3PT'],
    (d.box?.[s] || []).map(p => tr([pl(p.id, p.n, s, [['MIN', p.min], ['PTS', p.pts], ['REB', p.reb], ['AST', p.ast], ['FG', p.fg], ['3PT', p.tp]]), p.min, `<b>${p.pts ?? ''}</b>`, p.reb, p.ast, p.fg, p.tp], p.s ? '' : 'bench')))).join('')}</div>`)];
}

function hockey(e, d) {
  const goals = (d.goals || []).map(g => `<div class="ev"><span class="tm">${perLabel(e, g.p - 1)} · ${esc(g.c)}</span>${tlogo(e, g.s)}<span>${esc(g.w)}${g.a?.length ? ` <small>(${esc(g.a.join(', '))})</small>` : ''}</span>${g.st ? `<span class="tag">${g.st}</span>` : ''}</div>`);
  const gk = table([t('goalies'), 'SA', 'SV', 'SV%'], [0, 1].flatMap(s => (d.gk?.[s] || []).map(g => tr([tlogo(e, s) + pl(g.id, g.n, s, [['SA', g.sa], ['SV', g.sv], ['SV%', g.pct]]), g.sa, g.sv, g.pct]))));
  return [box(t('goals'), goals.join('') || '–'), box('', `<p style="margin:0 0 10px">${esc(t('shots'))}: ${d.sog?.[0] ?? '?'} · ${d.sog?.[1] ?? '?'}</p>${gk}`)];
}

function football(e, d) {
  const plays = (d.scoring || []).map(p => `<div class="ev"><span class="tm">${perLabel(e, p.q - 1)} · ${esc(p.c)}</span>${tlogo(e, p.s)}<span class="tag">${esc(p.ty)}</span><span>${esc(p.t)}</span><span class="run">${p.sc?.[0] ?? ''}-${p.sc?.[1] ?? ''}</span></div>`);
  const lead = `<div class="two">${[0, 1].map(s => table([team(e.lg, s ? e.h : e.a).s, ''], ['passing', 'rushing', 'receiving'].map(k => {
    const L = d.lead?.[s]?.[k]; return L ? tr([`${esc(t(k))}<br><b>${pl(L.id, L.n, s, L.l.map((x, i) => [x, L.v[i]]))}</b>`, L.l.map((h, i) => `${esc(L.v[i])} ${esc(h)}`).join(' · ')]) : '';
  }))).join('')}</div>`;
  return [box(t('scoring'), plays.join('') || '–'), box(t('leaders'), lead)];
}

const POS = { P: [150, 150], C: [150, 228], '1B': [212, 156], '2B': [184, 108], SS: [116, 108], '3B': [88, 156], LF: [62, 62], CF: [150, 32], RF: [238, 62] };
function diamond(list, starter, colour) {
  const at = Object.fromEntries(list.map(x => [x.pos, x]));
  if (!at.P && starter) at.P = { n: starter };
  let s = `<svg class="diamond" viewBox="0 0 300 252" role="img" aria-label="${esc(t('lineups'))}"><defs><clipPath id="face" clipPathUnits="objectBoundingBox"><circle cx=".5" cy=".5" r=".5"/></clipPath></defs><path d="M150 240 L24 114 A178 178 0 0 1 276 114 Z" fill="rgba(56,142,60,.38)"/>
    <path d="M150 232 L210 172 L150 112 L90 172 Z" fill="rgba(170,120,70,.45)" stroke="rgba(255,255,255,.55)"/>`;
  for (const [pos, [x, y]] of Object.entries(POS)) {
    const p = at[pos]; if (!p) continue;
    const face = p.id ? `https://a.espncdn.com/combiner/i?img=/i/headshots/mlb/players/full/${encodeURIComponent(p.id)}.png&w=80&h=58&scale=crop` : '';
    s += `<circle cx="${x}" cy="${y - 7}" r="${face ? 13 : 10}" fill="${colour}" stroke="#fff" stroke-width="1.5"/><text x="${x}" y="${y - 3.5}" class="pos">${pos}</text>${face ? `<image href="${face}" x="${x - 12}" y="${y - 19}" width="24" height="24" clip-path="url(#face)" preserveAspectRatio="xMidYMin slice" onerror="this.remove()"/>` : ''}<text x="${x}" y="${y + 18}">${esc(sur(p.n))}</text>${face ? `<text x="${x + 13}" y="${y - 15}" class="pos tagpos">${pos}</text>` : ''}`;
  }
  if (at.DH) s += `<text x="262" y="226" class="pos">DH</text><text x="262" y="241">${esc(sur(at.DH.n))}</text>`;
  return s + '</svg>';
}
function lineups(e, d) {
  return box(t('lineups'), `<div class="two">${[0, 1].map(s => { const T = team(e.lg, s ? e.h : e.a), list = d.lineup[s] || [];
    return `<div><div style="font-weight:650;margin-bottom:6px">${tlogo(e, s, 44)} ${esc(T.n)}</div>${diamond(list, d.pit?.[s]?.[0]?.n, '#' + (T.c || '555'))}
      <ol class="order">${list.map(x => `<li>${pl(x.id, x.n, s)} <small>${esc(x.pos)}</small></li>`).join('')}</ol></div>`; }).join('')}</div>`);
}
function baseball(e, d) {
  return [box(t('pitchers'), `<div class="two">${[0, 1].map(s => table([team(e.lg, s ? e.h : e.a).s, 'IP', 'H', 'ER', 'BB', 'K'],
    (d.pit?.[s] || []).map(p => tr([`${pl(p.id, p.n, s, [['IP', p.ip], ['H', p.h], ['ER', p.er], ['BB', p.bb], ['K', p.k]])}${p.d ? ` <span class="tag">${esc(p.d)}</span>` : ''}`, p.ip, p.h, p.er, p.bb, p.k])))).join('')}</div>`)];
}

// F1: the grid before the reveal (unless a source covers the whole weekend), the classification after
function f1(e, d, revealed) {
  if (!d) return [];
  const drv = r => `<span class="drv" style="background:#${r[4]}"></span>${esc(r[2])}`;
  const out = [];
  if ((e.kind === 'race' || e.kind === 'sprint') && d.grid && !revealed) out.push(box(t('grid'), table([t('pos'), t('driver'), t('team_col')], d.grid.map(r => tr([r[0], drv(r), esc(r[3])])))));
  if (revealed && d.res) {
    if (e.kind === 'quali') {
      const cols = [5, 6, 7].filter(i => d.res.some(r => r[i]));
      out.push(box(t('classification'), table([t('pos'), t('driver'), t('team_col'), ...cols.map(i => `Q${i - 4}`)], d.res.map(r => tr([r[0] ?? '', drv(r), esc(r[3]), ...cols.map(i => r[i])])))));
    } else {
      const start = Object.fromEntries((d.grid || []).map(r => [r[1], r[0]]));
      out.push(box(t('classification'), table([t('pos'), t('driver'), t('team_col'), t('time'), t('pts'), t('start')],
        d.res.map(r => tr([/^\d+$/.test(r[7]) ? r[7] : esc(r[7]), drv(r), esc(r[3]), esc(r[5]), r[6] || '', start[r[1]] ?? ''])))));
    }
  }
  return out;
}

// Soccer: a pitch with both starting XIs in their formations (announced before kickoff, so shown
// before the reveal), then goals, red cards, substitutions and team stats after it.
const DEPTH = p => (/^G/.test(p) ? 0 : /^(LB|RB|CD|CB|LWB|RWB|SW|D)/.test(p) ? 1 : /^DM/.test(p) ? 2 : /^(LM|RM|CM|M)/.test(p) ? 3 : /^(AM|LW|RW)/.test(p) ? 4 : 5);
const SIDE = p => (/^L/.test(p) ? -1 : /^R/.test(p) ? 1 : /-L$/.test(p) ? -0.5 : /-R$/.test(p) ? 0.5 : 0);
function lines(xi, fm) {
  const gk = xi.filter(p => DEPTH(p.pos) === 0).slice(0, 1), rest = xi.filter(p => DEPTH(p.pos) !== 0).sort((a, b) => DEPTH(a.pos) - DEPTH(b.pos) || SIDE(a.pos) - SIDE(b.pos));
  let counts = String(fm || '').split('-').map(Number).filter(Boolean);
  if (counts.reduce((a, b) => a + b, 0) !== rest.length) { counts = []; for (const p of rest) { const d = DEPTH(p.pos); if (!counts.length || DEPTH(rest[counts.reduce((a, b) => a + b, 0) - 1].pos) !== d) counts.push(1); else counts[counts.length - 1]++; } }
  const out = [gk]; let i = 0;
  for (const c of counts) { out.push(rest.slice(i, i + c).sort((a, b) => SIDE(a.pos) - SIDE(b.pos))); i += c; }
  return out;
}
function pitch(e, d, ca, ch) {
  const W = 320, H = 470, dot = (x, y, p, fill, sd) => { pl(p.id, p.n, sd, [], p.ph); return `<g class="pp" data-p="${esc(p.id || '')}" data-s="${sd}"><circle cx="${x}" cy="${y}" r="${p.ph ? 17 : 11}" fill="${fill}" stroke="#fff" stroke-width="1.5"/><text x="${x}" y="${y + 3.5}" class="pos">${esc(p.j)}</text>${p.ph ? `<image href="${esc(p.ph)}" x="${x - 16}" y="${y - 16}" width="32" height="32" clip-path="url(#face)" preserveAspectRatio="xMidYMin slice" onerror="this.nextElementSibling?.remove();this.remove()"/><g><circle cx="${x + 14}" cy="${y + 12}" r="7" fill="${fill}" stroke="#fff" stroke-width="1"/><text x="${x + 14}" y="${y + 14.8}" class="num">${esc(p.j)}</text></g>` : ''}<text x="${x}" y="${y + (p.ph ? 28 : 23)}">${esc(sur(p.n.split(' ').length > 1 ? p.n.replace(/^\S+\s/, '') : p.n))}</text></g>`; };
  let s = `<svg class="pitch" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t('lineups'))}"><defs><clipPath id="face" clipPathUnits="objectBoundingBox"><circle cx=".5" cy=".5" r=".5"/></clipPath></defs><rect width="${W}" height="${H}" rx="10" fill="#2f7d3b"/>`;
  for (let k = 0; k < 10; k++) if (k % 2) s += `<rect y="${k * H / 10}" width="${W}" height="${H / 10}" fill="rgba(255,255,255,.04)"/>`;
  s += `<g fill="none" stroke="rgba(255,255,255,.6)" stroke-width="1.5"><rect x="10" y="10" width="${W - 20}" height="${H - 20}"/><line x1="10" y1="${H / 2}" x2="${W - 10}" y2="${H / 2}"/><circle cx="${W / 2}" cy="${H / 2}" r="38"/>
    <rect x="${W / 2 - 80}" y="10" width="160" height="62"/><rect x="${W / 2 - 80}" y="${H - 72}" width="160" height="62"/></g>`;
  [0, 1].forEach(sd => { // home attacks down from the top, away attacks up from the bottom
    const ls = lines(d.xi?.[sd] || [], d.fm?.[sd]), n = ls.length, fill = '#' + (sd ? ch : ca);
    ls.forEach((row, r) => row.forEach((p, k) => {
      const frac = n > 1 ? r / (n - 1) : 0, y = sd ? 34 + frac * (H / 2 - 62) : H - 34 - frac * (H / 2 - 62);
      const x0 = W * (k + 1) / (row.length + 1), x = sd ? W - x0 : x0;
      s += dot(Math.round(x), Math.round(y), p, fill, sd);
    }));
  });
  return s + '</svg>';
}
const ICON = { goal: '⚽', pen: '⚽', og: '⚽', red: '🟥', yel: '🟨', pmiss: '✕', sub: '⇄' };
export function soccer(e, d, revealed, ca, ch) {
  const out = [];
  if (d?.xi?.some(x => x.length)) {
    const A = team(e.lg, e.a), H = team(e.lg, e.h);
    out.push(box(t('lineups'), `<div class="fmrow"><span>${tlogo(e, 1)}${esc(H.s)} · ${esc(d.fm?.[1] || '')}</span><span>${esc(d.fm?.[0] || '')} · ${esc(A.s)}${tlogo(e, 0)}</span></div>${pitch(e, d, ca, ch)}`));
  }
  for (const x of d?.ev || []) { const id = x.pi?.[0]; if (id && x.k !== 'sub') { const r = LINES.get(String(id)) || { name: x.p[0], line: [] }; r.line.push([ICON[x.k], x.m]); LINES.set(String(id), r); } }
  if (!revealed || !d) return out;
  const evs = (d.ev || []).filter(x => x.k !== 'sub' && x.k !== 'yel');
  out.push(box(t('goals_cards'), evs.map(x => `<div class="ev"><span class="tm">${esc(x.m)}</span>${tlogo(e, x.s)}<span>${ICON[x.k]} ${pl(x.pi?.[0], x.p[0] || '', x.s)}${x.k === 'goal' && x.p[1] ? ` <small>(${esc(x.p[1])})</small>` : ''}${x.k === 'og' ? ` <span class="tag">${esc(t('og'))}</span>` : x.k === 'pen' ? ' <span class="tag">P</span>' : x.k === 'pmiss' ? ` <span class="tag">${esc(t('pen_missed'))}</span>` : ''}</span></div>`).join('') || '–'));
  const subs = (d.ev || []).filter(x => x.k === 'sub' || x.k === 'yel');
  if (subs.length) out.push(box(t('subs_cards'), subs.map(x => `<div class="ev"><span class="tm">${esc(x.m)}</span>${tlogo(e, x.s)}<span>${ICON[x.k]} ${esc(x.p[0] || '')}${x.k === 'sub' && x.p[1] ? ` <small>${esc(t('for'))} ${esc(x.p[1])}</small>` : ''}</span></div>`).join('')));
  if (d.st?.length) out.push(box(t('match_stats'), table(['', team(e.lg, e.h).s, team(e.lg, e.a).s], d.st.map(([k, a, b]) => tr([esc(t('st_' + k)), k === 'possessionPct' ? `${b}%` : b, k === 'possessionPct' ? `${a}%` : a])))));
  return out;
}

// a full box score for football, hockey and baseball: each team's groups (passing, rushing, receiving,
// defence... / forwards and defence / batting), every player with a face and a card
function boxes(e, d) {
  if (!d.bx?.some(x => x.length)) return [];
  return [box(t('box_score'), [0, 1].map(s => { const T = team(e.lg, s ? e.h : e.a);
    return `<h4 class="bxh">${tlogo(e, s, 44)}${esc(T.n)}</h4>` + (d.bx[s] || []).map(g => table([t('bx_' + g.k) === 'bx_' + g.k ? g.k : t('bx_' + g.k), ...g.l],
      g.r.map(r => tr([pl(r.id, r.n, s, g.l.map((l, i) => [l, r.v[i]])), ...r.v.map(v => esc(v))])))).join(''); }).join(''))];
}

// Football starters: each team's offence lined up against the other team's defence at the snap.
const OFFENCE = /^(QB|RB|FB|HB|WR|TE|C|G|T|OT|OG|LT|LG|RG|RT|OL)$/;
function nflLineup(e, d) {
  const [ca, ch] = pairColours(team(e.lg, e.a), team(e.lg, e.h));
  return box(t('lineups'), `<div class="two">${[0, 1].map(s => field(e, d.st[s] || [], d.st[1 - s] || [], s, s ? ch : ca, s ? ca : ch)).join('')}</div>`);
}
function field(e, all, other, s, cOff, cDef) {
  const off = all.filter(p => OFFENCE.test(p.pos)), def = other.filter(p => !OFFENCE.test(p.pos));
  const W = 340, H = 256, LOS = 132, pts = [], put = (p, x, y, side, lo) => pts.push({ p, x, y, side, lo });
  const by = (list, re) => list.filter(p => re.test(p.pos));
  const spread = (list, x0, x1) => list.map((p, i) => [p, list.length === 1 ? (x0 + x1) / 2 : x0 + (x1 - x0) * i / (list.length - 1)]);
  // offensive line: tackles outside, guards inside, centre in the middle; generic "OL" fills what's left
  const slots = [null, null, null, null, null], T = by(off, /^(T|OT|LT|RT)$/), G = by(off, /^(G|OG|LG|RG)$/), C = by(off, /^C$/);
  [[T[0], 0], [T[1], 4], [G[0], 1], [G[1], 3], [C[0], 2]].forEach(([p, i]) => { if (p) slots[i] = p; });
  const rest = [...T.slice(2), ...G.slice(2), ...C.slice(1), ...by(off, /^OL$/)];
  for (const i of [2, 1, 3, 0, 4]) if (!slots[i] && rest.length) slots[i] = rest.shift();
  slots.forEach((p, i) => p && put(p, [102, 136, 170, 204, 238][i], LOS + 14, s, i % 2));
  by(off, /^TE$/).forEach((p, i) => put(p, i ? 70 : 272, LOS + 18, s, 1));
  by(off, /^WR$/).forEach((p, i) => put(p, [22, 318, 48, 292][i] ?? 170, i < 2 ? LOS + 14 : LOS + 34, s));
  by(off, /^QB$/).forEach(p => put(p, 170, LOS + 56, s));
  by(off, /^(RB|HB|FB)$/).forEach((p, i, a) => put(p, a.length > 1 ? (i ? 192 : 148) : 170, LOS + 92, s));
  // defence: line, linebackers, corners wide, safeties deep; generic "DB" fills corner then safety spots
  spread(by(def, /^(DE|DT|NT|DL|EDGE)$/), 106, 234).forEach(([p, x], i) => put(p, x, LOS - 16, 1 - s, i % 2));
  spread(by(def, /^(LB|OLB|ILB|MLB|LILB|RILB|WLB|SLB)$/), 110, 230).forEach(([p, x], i) => put(p, x, LOS - 54, 1 - s, i % 2));
  const cbs = by(def, /^(CB|LCB|RCB|NB)$/), saf = by(def, /^(S|FS|SS|SAF)$/), dbs = by(def, /^DB$/);
  while (dbs.length && cbs.length < 2) cbs.push(dbs.shift());
  saf.push(...dbs);
  cbs.forEach((p, i) => put(p, [22, 318, 60, 280][i] ?? 170, LOS - 26, 1 - s));
  spread(saf, 128, 212).forEach(([p, x]) => put(p, x, LOS - 100, 1 - s));
  const placed = new Set(pts.map(x => x.p)); // anything unexpected goes in a spare row so no starter is lost
  [...off, ...def].filter(p => !placed.has(p)).forEach((p, i) => put(p, 26 + i * 48, off.includes(p) ? H - 16 : 16, off.includes(p) ? s : 1 - s));
  let g = `<svg class="field" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t('lineups'))}"><defs><clipPath id="face" clipPathUnits="objectBoundingBox"><circle cx=".5" cy=".5" r=".5"/></clipPath></defs>
    <rect width="${W}" height="${H}" rx="10" fill="#2f7d3b"/>${[1, 2, 3, 4, 5].map(k => `<line x1="0" x2="${W}" y1="${k * H / 6}" y2="${k * H / 6}" stroke="rgba(255,255,255,.18)"/>`).join('')}
    <line x1="0" x2="${W}" y1="${LOS}" y2="${LOS}" stroke="rgba(255,255,255,.7)" stroke-dasharray="4 3"/>`;
  for (const { p, x, y, side, lo } of pts) {
    pl(p.id, p.n, side);
    const u = faceUrl(e, p.id), fill = '#' + (side === s ? cOff : cDef);
    g += `<g class="pp" data-p="${esc(p.id)}" data-s="${side}"><circle cx="${x}" cy="${y}" r="12" fill="${fill}" stroke="#fff" stroke-width="1.5"/><text x="${x}" y="${y + 3.5}" class="pos">${esc(p.j)}</text>
      ${u ? `<image href="${esc(u)}" x="${x - 11}" y="${y - 11}" width="22" height="22" clip-path="url(#face)" preserveAspectRatio="xMidYMin slice" onerror="this.remove()"/>` : ''}
      <text x="${x}" y="${y + (lo ? (side === s ? 31 : -15) : 21)}">${esc(sur(p.n).slice(0, 11))}</text><text x="${x + 13}" y="${y - 9}" class="pos tagpos">${esc(p.pos)}</text></g>`;
  }
  const A = team(e.lg, s ? e.h : e.a), B = team(e.lg, s ? e.a : e.h);
  return `<div><div class="fmrow"><span>${esc(A.s)} · ${esc(t('offence'))}</span><span>${esc(B.s)} · ${esc(t('defence'))}</span></div>${g}</svg></div>`;
}
