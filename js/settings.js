// Settings: which leagues and teams to show (All / Some / None, in your own order), spoiler
// options, country and language. Saved on the device as soon as anything changes.
import { S, save, modeOf } from './store.js?v=d984056033';
import { D, logo } from './data.js?v=d984056033';
import { t, lang, region, detected, countryName, LANGS, REGIONS } from './i18n.js?v=d984056033';
import { h, esc, norm } from './util.js?v=d984056033';

let done = null, sel = null, query = '';
// what "Some" picks from: teams in most leagues, session types in F1 (which has no teams)
const SESSIONS = ['race', 'quali', 'sprint', 'sq'];
const choices = lg => (D.index.leagues[lg]?.sp === 'motorsport'
  ? SESSIONS.map(k => [k, { n: t('f1_' + k), l: D.index.leagues[lg].logo }])
  : Object.entries(D.teams[lg] || {}).sort((a, b) => a[1].n.localeCompare(b[1].n)));
const P = () => document.getElementById('settings');
const lgName = lg => D.index.leagues[lg].n[lang()] || D.index.leagues[lg].n.en;
export function openSettings(onDone) {
  done = onDone; sel = S.order.find(lg => modeOf(lg) === 'some') || S.order[0]; query = '';
  P().hidden = false; document.body.style.overflow = 'hidden'; draw();
  P().onclick = ev => { if (ev.target === P()) close(); };
  document.addEventListener('keydown', onKey);
}
function onKey(ev) { if (ev.key === 'Escape') close(); }
function close() { P().hidden = true; P().innerHTML = ''; document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); done?.(); }

function draw() {
  const p = h('div', { class: 'panel', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('settings') });
  p.innerHTML = `<header><h2>${esc(t('settings'))}</h2><button class="icon" aria-label="${esc(t('close'))}">✕</button></header>
    <h3>${esc(t('set_leagues_h'))}</h3><p class="hint">${esc(t('set_leagues_p'))}</p>
    <div class="cols"><div id="rows"></div><div id="pick"></div></div>
    <h3>${esc(t('set_spoilers_h'))}</h3><p class="hint">${esc(t('set_spoilers_p'))}</p><div id="spo"></div>
    <div class="cols"><div><h3>${esc(t('set_country_h'))}</h3><p class="hint">${esc(t('set_country_p', { detected: countryName(detected()) }))}</p><div class="opts" id="cty"></div></div>
    <div><h3>${esc(t('set_lang_h'))}</h3><p class="hint">${esc(t('set_lang_p'))}</p><div class="opts" id="lng"></div></div></div>`;
  p.querySelector('header .icon').onclick = close;
  P().innerHTML = ''; P().append(p);
  rows(p.querySelector('#rows')); picker(p.querySelector('#pick')); spoilers(p.querySelector('#spo'));
  const cty = p.querySelector('#cty');
  for (const c of REGIONS) cty.append(h('button', { class: 'opt' + (region() === c ? ' on' : ''), on: { click: () => { S.region = c === detected() ? null : c; save(); location.reload(); } } }, esc(t('c_' + c))));
  const lng = p.querySelector('#lng');
  for (const [c, name] of Object.entries(LANGS)) lng.append(h('button', { class: 'opt' + (lang() === c ? ' on' : ''), lang: c, on: { click: () => { S.lang = c; save(); location.reload(); } } }, esc(name)));
}

function rows(box) {
  for (const lg of S.order) {
    const m = modeOf(lg), L = D.index.leagues[lg];
    const r = h('div', { class: 'lgrow' + (lg === sel ? ' sel' : ''), 'data-lg': lg, 'data-m': m });
    r.innerHTML = `<span class="grip" title="${esc(t('drag'))}" aria-hidden="true">⋮⋮</span><img src="${logo(L.logo, 52)}" alt=""><span>${esc(lgName(lg))}</span>`;
    const s = h('select', { class: 'mode ' + m, 'aria-label': lgName(lg) });
    for (const v of ['all', 'some', 'none']) s.append(h('option', { value: v, selected: v === m }, esc(t('m_' + v))));
    s.onchange = () => { S.show[lg] = s.value; if (s.value === 'some') { sel = lg; query = ''; } save(); draw(); };
    r.append(s, !choices(lg).length ? h('span') : h('button', { class: 'chev', 'aria-label': t('teams'), title: t('teams'), on: { click: () => { sel = lg; query = ''; draw(); } } }, '›'));
    drag(r.querySelector('.grip'), r);
    box.append(r);
  }
}

function drag(grip, row) {
  grip.addEventListener('pointerdown', ev => {
    ev.preventDefault(); grip.setPointerCapture(ev.pointerId); row.classList.add('drag');
    const move = m => {
      const over = document.elementFromPoint(m.clientX, m.clientY)?.closest('.lgrow');
      if (!over || over === row || over.parentNode !== row.parentNode) return;
      const b = over.getBoundingClientRect(); over.parentNode.insertBefore(row, m.clientY < b.top + b.height / 2 ? over : over.nextSibling);
    };
    const up = () => {
      row.classList.remove('drag'); grip.removeEventListener('pointermove', move); grip.removeEventListener('pointerup', up);
      S.order = [...row.parentNode.children].map(n => n.dataset.lg); save();
    };
    grip.addEventListener('pointermove', move); grip.addEventListener('pointerup', up);
  });
}

function picker(box) {
  if (!sel || !D.index.leagues[sel]) return;
  const teams = choices(sel), byId = Object.fromEntries(teams);
  const chosen = S.teams[sel] || [];
  const wrap = h('div', { class: 'picker' }), tc = h('div', { class: 'tc' });
  tc.append(h('strong', {}, esc(D.index.leagues[sel].s[lang()] || D.index.leagues[sel].s.en)));
  for (const id of chosen) {
    const T = byId[id]; if (!T) continue;
    const c = h('span', { class: 'tchip' }, `<img src="${logo(T.l, 44)}" alt="">${esc(T.n)}`);
    c.append(h('button', { 'aria-label': `${t('remove')} ${T.n}`, on: { click: () => toggle(id) } }, '✕'));
    tc.append(c);
  }
  const input = h('input', { type: 'search', placeholder: t('add_team'), value: query, 'aria-label': t('add_team') });
  tc.append(input); wrap.append(tc);
  const tl = h('div', { class: 'tl' }); wrap.append(tl);
  const list = () => {
    tl.innerHTML = ''; const q = norm(query.trim());
    for (const [id, T] of teams) {
      if (q && !norm(T.n).includes(q)) continue;
      const on = chosen.includes(id);
      tl.append(h('button', { class: on ? 'on' : '', 'aria-pressed': on ? 'true' : 'false', on: { click: () => toggle(id) } }, `<img src="${logo(T.l, 44)}" alt=""><span>${esc(T.n)}</span>${on ? '✓' : '+'}`));
    }
  };
  input.addEventListener('input', () => { query = input.value; list(); });
  list(); box.append(wrap);
  if (query) { input.focus(); input.setSelectionRange(query.length, query.length); }
}
function toggle(id) {
  const ts = S.teams[sel] ||= [];
  const k = ts.indexOf(id);
  if (k >= 0) ts.splice(k, 1); else { ts.push(id); if (modeOf(sel) !== 'some') S.show[sel] = 'some'; }
  save(); draw();
}

function spoilers(box) {
  const hm = h('div', { class: 'srow' }, `<label>${esc(t('hide_matchups'))}</label>`);
  const sw0 = h('label', { class: 'switch' }, `<input type="checkbox"${S.hideMatchups ? ' checked' : ''}><span>${esc(t('hide_matchups_p'))}</span>`);
  sw0.querySelector('input').onchange = ev => { S.hideMatchups = ev.target.checked; save(); };
  hm.append(sw0); box.append(hm);
  for (const lg of S.order) {
    const L = D.index.leagues[lg], r = h('div', { class: 'srow' });
    r.innerHTML = `<label><img src="${logo(L.logo, 44)}" alt="">${esc(lgName(lg))}</label>`;
    const sw = h('label', { class: 'switch' }, `<input type="checkbox"${S.scores[lg] ? ' checked' : ''}><span>${esc(t('results_auto'))}</span>`);
    sw.querySelector('input').onchange = ev => { if (ev.target.checked) S.scores[lg] = true; else delete S.scores[lg]; save(); };
    r.append(sw); box.append(r);
  }
  const p = h('p');
  p.append(h('button', { class: 'opt', on: { click: () => { if (confirm(t('reset_confirm'))) { S.revealed = {}; S.unlocked = {}; save(); } } } }, esc(t('reset_reveals'))));
  box.append(p);
}
