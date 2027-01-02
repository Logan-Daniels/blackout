// The game view: plays the best highlight for the visitor's country and language through the
// YouTube player, falls back to the next source if one refuses to play, and covers YouTube's
// pause and end screens, whose suggested videos can show other results.
import { S, save, isRevealed, isLocked } from './store.js?v=d984056033';
import { renderDetails } from './details.js?v=d984056033';
import { D, team, logo, pairColours } from './data.js?v=d984056033';
import { t, fmtDay, lang, roundOf } from './i18n.js?v=d984056033';
import { options } from './pick.js?v=d984056033';
import { h, esc } from './util.js?v=d984056033';

let ytReady = null, player = null, list = [], i = 0, cur = null, opts = [], oi = 0, onClose = null;
const M = () => document.getElementById('modal');
const loadYT = () => ytReady ||= new Promise((res, rej) => {
  if (window.YT?.Player) return res();
  window.onYouTubeIframeAPIReady = () => res();
  const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = rej; document.head.append(s);
});
const lgName = lg => D.index.leagues[lg].s[lang()] || D.index.leagues[lg].s.en;

export function openGame(e, l, done) { list = l; i = l.indexOf(e); onClose = done; show(e); document.addEventListener('keydown', keys); }
function close() {
  destroy(); const m = M(); m.hidden = true; m.innerHTML = ''; document.body.style.overflow = '';
  document.removeEventListener('keydown', keys); onClose?.();
}
function keys(ev) {
  if (ev.target.closest?.('input,select,textarea')) return;
  if (ev.key === 'Escape') close();
  if (ev.key === 'ArrowRight' && i < list.length - 1) show(list[++i]);
  if (ev.key === 'ArrowLeft' && i > 0) show(list[--i]);
}
const destroy = () => { if (player) { try { player.destroy(); } catch { /* already gone */ } player = null; } };

function show(e) {
  destroy(); cur = e;
  const solo = !e.a, m = M(), locked = isLocked(e);
  const A = solo ? { c: '1b1d24', n: '', l: null } : team(e.lg, e.a), H = solo ? { c: 'e10600', n: '', l: null } : team(e.lg, e.h);
  const soc = D.index.leagues[e.lg].sp === 'soccer';
  const title = solo ? `${e.gp} · ${t('f1_' + e.kind)}` : locked ? (D.index.leagues[e.lg].tour && e.note ? roundOf(e.note) : t('locked_title')) : soc ? `${H.n} ${t('vs')} ${A.n}` : `${A.n} @ ${H.n}`;
  m.hidden = false; document.body.style.overflow = 'hidden';
  const [ca, ch] = solo ? ['1b1d24', 'e10600'] : pairColours(A, H);
  const [L, R, cl, cr] = soc ? [H, A, ch, ca] : [A, H, ca, ch]; // left and right halves of the background
  m.style.setProperty('--ca', '#' + cl); m.style.setProperty('--ch', '#' + cr);
  const flagBg = solo && e.cc ? ` style="background:linear-gradient(rgba(5,7,11,.5),rgba(5,7,11,.5)),url(https://flagcdn.com/${e.cc}.svg) center/cover"` : '';
  const sub = [lgName(e.lg), fmtDay(e.day), locked ? '' : roundOf(e.note), [e.ven, e.city].filter(Boolean).join(', ')].filter(Boolean).join(' · ');
  m.innerHTML = `<div class="mbg"><div class="h1">${locked || solo ? '' : `<img src="${logo(L.l, 500)}" alt="">`}</div><div class="h2"${flagBg}>${locked || solo ? '' : `<img src="${logo(R.l, 500)}" alt="">`}</div></div>
    <button class="mclose" aria-label="${esc(t('close'))}">✕</button>
    ${i > 0 ? `<button class="mnav p" aria-label="${esc(t('prev'))}">‹</button>` : ''}${i < list.length - 1 ? `<button class="mnav n" aria-label="${esc(t('next'))}">›</button>` : ''}
    <div class="mbox" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="mhead"><img src="${logo(D.index.leagues[e.lg].logo, 88)}" alt=""><div><h1>${esc(title)}</h1><div class="sub">${esc(sub)}</div></div></div>
      <div class="player" id="pl"></div>
      <div class="mrow"><div class="srcs" id="srcs"></div>${locked ? '' : `<label class="switch"><input type="checkbox" id="rv"><span>${esc(t('reveal_result'))}</span></label>`}</div>
      <div id="res"></div>
    </div>`;
  m.querySelector('.mclose').onclick = close;
  m.querySelector('.mnav.p')?.addEventListener('click', () => show(list[--i]));
  m.querySelector('.mnav.n')?.addEventListener('click', () => show(list[++i]));
  m.onclick = ev => { if (ev.target === m || ev.target.closest('.mbg')) close(); };
  if (locked) return lockedView(e);
  const rv = m.querySelector('#rv');
  rv.checked = isRevealed(e); rv.disabled = !!S.scores[e.lg];
  rv.onchange = () => { if (rv.checked) S.revealed[e.id] = 1; else delete S.revealed[e.id]; save(); result(e); sources(e, true); };
  S.watched[e.id] = 1; save();
  result(e); sources(e);
  play(0);
}

function lockedView(e) {
  const box = document.getElementById('pl');
  box.append(h('div', { class: 'msg' }, `<div><h2>${esc(D.index.leagues[e.lg].tour && e.note ? roundOf(e.note) : t('locked_title'))}</h2><p>${esc(t('locked_p'))}</p><button class="btn" id="unlock">${esc(t('reveal_matchup'))}</button></div>`));
  box.querySelector('#unlock').onclick = () => { S.unlocked[e.id] = 1; save(); show(e); };
}

const result = e => renderDetails(e, isRevealed(e), document.getElementById('res'));

// source buttons; keep the current video when only the list changes (an extended cut appearing)
function sources(e, keep) {
  const playing = opts[oi];
  opts = options(e);
  if (keep && playing) oi = Math.max(0, opts.findIndex(o => o.v === playing.v && o.st === playing.st));
  const wrap = document.getElementById('srcs'); wrap.innerHTML = '';
  if (opts.length < 2) return;
  opts.forEach((o, k) => {
    const S2 = D.index.sources[o.s] || { n: o.s };
    const tags = [o.x ? t('extended') : '', S2.k === 'nightly' ? t('nightly') : '', o.l !== lang() ? o.l.toUpperCase() : '', o.e ? '' : '↗'].filter(Boolean).join(' · ');
    wrap.append(h('button', { class: 'src' + (k === oi ? ' on' : ''), on: { click: () => play(k) } },
      `${S2.av ? `<img src="${esc(S2.av)}" alt="">` : ''}${esc(S2.k === 'nightly' ? 'NBA' : S2.n)}${tags ? ` <small>${esc(tags)}</small>` : ''}`));
  });
}

async function play(k) {
  destroy(); oi = k;
  document.querySelectorAll('#srcs .src').forEach((n, j) => n.classList.toggle('on', j === k));
  const box = document.getElementById('pl'); box.innerHTML = '';
  const o = opts[k];
  if (!o) return note(box, cur.hl.length ? 'none' : 'pending');
  if (!o.e) return note(box, D.index.sources[o.s]?.si ? 'linksp' : 'link', o);
  const holder = h('div'); box.append(holder);
  if (D.index.sources[o.s]?.si) box.append(h('div', { class: 'mask' }));
  try { await loadYT(); } catch { box.dataset.err = "api"; return note(box, "cant", o); }
  if (cur !== null && opts[oi] !== o) return; // switched away while loading
  // YouTube's thumbnail and title show until playback starts, and some broadcasters put the score in
  // the thumbnail, so our own cover sits on top until the video is actually playing
  const start = h('div', { class: 'cover full start' }, `<div><button class="btn play">▶ ${esc(t('play'))}</button></div>`);
  start.querySelector('.play').onclick = () => player?.playVideo();
  box.append(start);
  player = new YT.Player(holder, {
    host: 'https://www.youtube-nocookie.com', videoId: o.v, width: '100%', height: '100%',
    playerVars: { autoplay: 1, rel: 0, playsinline: 1, iv_load_policy: 3, origin: location.origin, ...(o.st ? { start: o.st } : {}), ...(o.en ? { end: o.en } : {}) },
    events: {
      onError: ev => { box.dataset.err = ev.data; if (ev.data === 101 || ev.data === 150) { S.noembed[o.v] = Date.now(); save(); } const n = opts.findIndex((x, j) => j > oi && x.e); if (n >= 0) play(n); else { destroy(); note(box, 'cant', o); } },
      onStateChange: ev => cover(box, ev.data, o),
    },
  });
}

function cover(box, state, o) {
  if (state === 1) box.querySelector('.cover.start')?.remove();
  if (box.querySelector('.cover.start')) return; // still waiting for the first play
  box.querySelector('.cover')?.remove();
  if (state !== 0 && state !== 2) return;
  const end = state === 0, c = h('div', { class: 'cover' + (end ? ' full' : '') });
  c.innerHTML = `<div><div>${esc(t(end ? 'ended' : 'paused'))}</div><div class="btns"></div></div>`;
  const btns = c.querySelector('.btns');
  btns.append(h('button', { class: 'btn', on: { click: () => { if (end) player?.seekTo(o.st || 0, true); player?.playVideo(); } } }, esc(t(end ? 'replay' : 'resume'))));
  if (end && i < list.length - 1) btns.append(h('button', { class: 'btn ghost', on: { click: () => show(list[++i]) } }, esc(t('next'))));
  box.append(c);
}

function note(box, kind, o) {
  const yt = o ? `https://www.youtube.com/watch?v=${o.v}${o.st ? `&t=${o.st}s` : ''}` : null;
  const src = o ? (D.index.sources[o.s]?.n || '') : '';
  box.append(h('div', { class: 'msg' }, `<div><h2>${esc(t(kind + '_h'))}</h2><p>${esc(t(kind + '_p', { src }))}</p>
    ${yt && kind !== 'none' && kind !== 'pending' ? `<a class="btn" href="${yt}" target="_blank" rel="noopener">${esc(t('watch_on_yt'))} ↗</a>` : ''}</div>`));
}
