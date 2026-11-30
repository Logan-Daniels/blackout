// Player cards: photo and bio from ESPN (fetched only when a card is opened), this game's numbers once
// the result is revealed, and season and career numbers only when nothing the team has played since
// is still hidden, so a card can never give away a later result.
import { S, isRevealed } from './store.js';
import { D, day, team } from './data.js';
import { t, region } from './i18n.js';
import { h, esc } from './util.js';
const W = 'https://site.web.api.espn.com/apis/common/v3/sports/';
const get = u => fetch(u).then(r => (r.ok ? r.json() : null)).catch(() => null);
const people = new Map(); // a finished tournament's player photos and clubs, loaded once per league
const peopleFor = lg => { if (!people.has(lg)) people.set(lg, get(`./data/people/${lg}.json`)); return people.get(lg); };
async function nothingLaterHidden(e, teamId) {
  if (S.scores[e.lg]) return true;
  for (const d of D.index.days.filter(x => x.d > e.day && x.n[e.lg])) {
    for (const x of await day(d.d)) if (x.lg === e.lg && (x.a === teamId || x.h === teamId) && !isRevealed(x)) return false;
  }
  return true;
}
const tab = (head, rows) => `<div class="ptw"><table class="ptab"><tr>${head.map(x => `<th>${esc(x)}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${esc(c ?? '')}</td>`).join('')}</tr>`).join('')}</table></div>`;
export async function openCard(e, id, side, info = {}) {
  const L = D.index.leagues[e.lg], T = team(e.lg, side ? e.h : e.a), teamId = side ? e.h : e.a;
  const shade = h('div', { class: 'pshade' }), box = h('div', { class: 'pcard', role: 'dialog', 'aria-modal': 'true', 'aria-label': info.name || '' });
  shade.append(box); document.body.append(shade);
  const close = () => { shade.remove(); document.removeEventListener('keydown', key, true); };
  const key = ev => { if (ev.key === 'Escape') { ev.stopPropagation(); close(); } }; // ahead of the game view's own Esc
  document.addEventListener('keydown', key, true);
  shade.onclick = ev => { if (ev.target === shade) close(); };
  const slug = L.sp === 'soccer' ? 'soccer' : L.espn.split('/')[1];
  box.innerHTML = `<button class="icon pclose" aria-label="${esc(t('close'))}">✕</button>
    <div class="phead"><img class="pphoto" alt="">
    <div><h2>${esc(info.name || '')}</h2><div class="pbio">${esc(T.n)}</div></div></div><div class="pbody"><p class="hint">${esc(t('loading'))}</p></div>`;
  box.querySelector('.pclose').onclick = close;
  const [bio, ov, ppl] = await Promise.all([get(`${W}${L.espn}/athletes/${id}`), L.sp === 'soccer' ? null : get(`${W}${L.espn}/athletes/${id}/overview`), L.ppl ? peopleFor(e.lg) : null]);
  const a = bio?.athlete || bio || {}, metric = !['CA', 'US'].includes(region()), rec = ppl?.[id];
  if (a.displayName) box.querySelector('h2').textContent = a.displayName;
  // photo: ESPN's headshot, then the World Cup edition's photo, then ESPN's usual address; hidden if none load
  const img = box.querySelector('.pphoto'), tries = [a.headshot?.href, info.ph, rec?.ph, `https://a.espncdn.com/i/headshots/${slug}/players/full/${encodeURIComponent(id)}.png`].filter(Boolean);
  img.onerror = () => { const n = tries.shift(); if (n) img.src = n; else img.style.visibility = 'hidden'; };
  img.src = tries.shift();
  // ESPN gives height and weight in feet, inches and pounds; outside Canada and the US they read in metric
  const inch = a.height || ((m => (m ? +m[1] * 12 + +m[2] : 0))(/(\d+)'\s*(\d+)/.exec(a.displayHeight || ''))), lb = a.weight || parseFloat(a.displayWeight) || 0;
  const size = metric ? [inch && `${Math.round(inch * 2.54)} cm`, lb && `${Math.round(lb * 0.4536)} kg`] : [a.displayHeight, a.displayWeight];
  box.querySelector('.pbio').textContent = [a.displayJersey, a.position?.displayName, T.n, a.age && t('age', { n: a.age }), ...size, L.sp === 'soccer' ? null : a.citizenship].filter(Boolean).join(' · '); // soccer shows nationality as a flag below
  const body = box.querySelector('.pbody'), parts = [];
  // soccer: country flag and club crest (the club at the time for a finished tournament, else the current one;
  // left out when it is the team in this game)
  if (L.sp === 'soccer') {
    const club = rec?.cl ? { n: rec.cl, l: rec.cr } : a.team?.displayName ? { n: a.team.displayName, l: a.team.logos?.[0]?.href } : null;
    const flag = a.flag?.href ? { n: a.flag.alt || a.citizenship || '', l: a.flag.href } : null;
    const bits = [flag, club && club.n !== T.n ? club : null].filter(Boolean);
    if (bits.length) parts.push(`<div class="pmeta">${bits.map(b => `<span>${b.l ? `<img src="${esc(b.l)}" alt="">` : ''}${esc(b.n)}</span>`).join('')}</div>`);
  }
  if (info.line?.length) parts.push(isRevealed(e) ? `<h3>${esc(t('this_game'))}</h3>${tab(info.line.map(x => x[0]), [info.line.map(x => x[1])])}` : `<p class="hint">${esc(t('stats_reveal'))}</p>`);
  const st = ov?.statistics;
  if (st?.splits?.length && st.labels?.length) {
    if (!isRevealed(e)) { if (!info.line?.length) parts.push(`<p class="hint">${esc(t('stats_reveal'))}</p>`); }
    else if (await nothingLaterHidden(e, teamId)) parts.push(`<h3>${esc(t('season_stats'))}</h3>${tab(['', ...st.labels], st.splits.map(s => [s.displayName, ...s.stats]))}`);
    else parts.push(`<p class="hint">${esc(t('stats_later'))}</p>`);
  }
  body.innerHTML = parts.join('') || '';
}
