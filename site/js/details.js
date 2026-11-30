// The results part of the game view, tailored to the sport. Starting lineups (baseball) and the
// starting grid (F1) appear before the reveal because they don't give the result away; scores,
// box scores, goals, scoring plays, pitching lines and classifications wait for it.
import { D, team, logo } from './data.js';
import { t } from './i18n.js';
import { finNote } from './pick.js';
import { esc } from './util.js';
const cache = new Map();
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
  el.dataset.for = e.id; el.innerHTML = '';
  const d = await load(e.id);
  if (el.dataset.for !== e.id) return; // the visitor moved to another game while this loaded
  const sp = sportOf(e), parts = [];
  if (sp === 'motorsport') parts.push(...f1(e, d, revealed));
  else {
    if (revealed && Number.isFinite(e.sc?.[0])) parts.push(scoreline(e, d));
    if (sp === 'baseball' && d?.lineup?.some(x => x.length)) parts.push(lineups(e, d));
    if (revealed && d) parts.push(...({ basketball, hockey, football, baseball }[sp]?.(e, d) || []));
  }
  el.innerHTML = parts.length ? `<div class="det">${parts.join('')}</div>` : '';
}

function scoreline(e, d) {
  const A = team(e.lg, e.a), H = team(e.lg, e.h), [p, q] = e.sc, note = finNote(e);
  let x = `<div class="score"><span class="${p < q ? 'lose' : ''}"><img src="${logo(A.l, 76)}" alt="">${esc(A.s)} ${p}</span>
    <span class="${q < p ? 'lose' : ''}"><img src="${logo(H.l, 76)}" alt="">${esc(H.s)} ${q}</span><span class="note">${esc([t('final'), note].filter(Boolean).join(' · '))}</span></div>`;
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
    (d.box?.[s] || []).map(p => tr([esc(p.n), p.min, `<b>${p.pts ?? ''}</b>`, p.reb, p.ast, p.fg, p.tp], p.s ? '' : 'bench')))).join('')}</div>`)];
}

function hockey(e, d) {
  const goals = (d.goals || []).map(g => `<div class="ev"><span class="tm">${perLabel(e, g.p - 1)} · ${esc(g.c)}</span>${tlogo(e, g.s)}<span>${esc(g.w)}${g.a?.length ? ` <small>(${esc(g.a.join(', '))})</small>` : ''}</span>${g.st ? `<span class="tag">${g.st}</span>` : ''}</div>`);
  const gk = table([t('goalies'), 'SA', 'SV', 'SV%'], [0, 1].flatMap(s => (d.gk?.[s] || []).map(g => tr([tlogo(e, s) + esc(g.n), g.sa, g.sv, g.pct]))));
  return [box(t('goals'), goals.join('') || '–'), box('', `<p style="margin:0 0 10px">${esc(t('shots'))}: ${d.sog?.[0] ?? '?'} · ${d.sog?.[1] ?? '?'}</p>${gk}`)];
}

function football(e, d) {
  const plays = (d.scoring || []).map(p => `<div class="ev"><span class="tm">${perLabel(e, p.q - 1)} · ${esc(p.c)}</span>${tlogo(e, p.s)}<span class="tag">${esc(p.ty)}</span><span>${esc(p.t)}</span><span class="run">${p.sc?.[0] ?? ''}-${p.sc?.[1] ?? ''}</span></div>`);
  const lead = `<div class="two">${[0, 1].map(s => table([team(e.lg, s ? e.h : e.a).s, ''], ['passing', 'rushing', 'receiving'].map(k => {
    const L = d.lead?.[s]?.[k]; return L ? tr([`${esc(t(k))}<br><b>${esc(L.n)}</b>`, L.l.map((h, i) => `${esc(L.v[i])} ${esc(h)}`).join(' · ')]) : '';
  }))).join('')}</div>`;
  return [box(t('scoring'), plays.join('') || '–'), box(t('leaders'), lead)];
}

const POS = { P: [150, 150], C: [150, 228], '1B': [212, 156], '2B': [184, 108], SS: [116, 108], '3B': [88, 156], LF: [62, 62], CF: [150, 32], RF: [238, 62] };
function diamond(list, starter, colour) {
  const at = Object.fromEntries(list.map(x => [x.pos, x]));
  if (!at.P && starter) at.P = { n: starter };
  let s = `<svg class="diamond" viewBox="0 0 300 252" role="img" aria-label="${esc(t('lineups'))}"><path d="M150 240 L24 114 A178 178 0 0 1 276 114 Z" fill="rgba(56,142,60,.38)"/>
    <path d="M150 232 L210 172 L150 112 L90 172 Z" fill="rgba(170,120,70,.45)" stroke="rgba(255,255,255,.55)"/>`;
  for (const [pos, [x, y]] of Object.entries(POS)) {
    const p = at[pos]; if (!p) continue;
    s += `<circle cx="${x}" cy="${y - 7}" r="10" fill="${colour}" stroke="#fff" stroke-width="1.5"/><text x="${x}" y="${y - 3.5}" class="pos">${pos}</text><text x="${x}" y="${y + 15}">${esc(sur(p.n))}</text>`;
  }
  if (at.DH) s += `<text x="262" y="226" class="pos">DH</text><text x="262" y="241">${esc(sur(at.DH.n))}</text>`;
  return s + '</svg>';
}
function lineups(e, d) {
  return box(t('lineups'), `<div class="two">${[0, 1].map(s => { const T = team(e.lg, s ? e.h : e.a), list = d.lineup[s] || [];
    return `<div><div style="font-weight:650;margin-bottom:6px">${tlogo(e, s, 44)} ${esc(T.n)}</div>${diamond(list, d.pit?.[s]?.[0]?.n, '#' + (T.c || '555'))}
      <ol class="order">${list.map(x => `<li>${esc(x.n)} <small>${esc(x.pos)}</small></li>`).join('')}</ol></div>`; }).join('')}</div>`);
}
function baseball(e, d) {
  return [box(t('pitchers'), `<div class="two">${[0, 1].map(s => table([team(e.lg, s ? e.h : e.a).s, 'IP', 'H', 'ER', 'BB', 'K'],
    (d.pit?.[s] || []).map(p => tr([`${esc(p.n)}${p.d ? ` <span class="tag">${esc(p.d)}</span>` : ''}`, p.ip, p.h, p.er, p.bb, p.k])))).join('')}</div>`)];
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
