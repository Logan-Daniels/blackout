// Player cards: photo and bio from ESPN (fetched only when a card is opened), this game's numbers once
// the result is revealed, and season and career numbers only when nothing the team has played since
// is still hidden, so a card can never give away a later result.
import { S, isRevealed } from './store.js?v=d984056033';
import { D, day, team } from './data.js?v=d984056033';
import { t, region, spell } from './i18n.js?v=d984056033';
import { h, esc } from './util.js?v=d984056033';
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
// "Montreal, PQ" -> Canada, "Akron, OH" -> United States, "Santo Domingo, Dominican Republic" -> its flag
const PROV = new Set('AB BC MB NB NL NS NT NU ON PE PQ QC SK YT'.split(' '));
const ISO = { 'United States': 'us', USA: 'us', Canada: 'ca', 'Dominican Republic': 'do', Venezuela: 've', Cuba: 'cu', 'Puerto Rico': 'pr', Mexico: 'mx', Japan: 'jp',
  'South Korea': 'kr', Korea: 'kr', Taiwan: 'tw', Panama: 'pa', Colombia: 'co', Nicaragua: 'ni', Curacao: 'cw', 'Curaçao': 'cw', Aruba: 'aw', Bahamas: 'bs', Brazil: 'br',
  Australia: 'au', 'New Zealand': 'nz', Sweden: 'se', Finland: 'fi', Russia: 'ru', 'Czech Republic': 'cz', Czechia: 'cz', Slovakia: 'sk', Germany: 'de', Switzerland: 'ch',
  Latvia: 'lv', Denmark: 'dk', Norway: 'no', Austria: 'at', France: 'fr', Belarus: 'by', Ukraine: 'ua', Kazakhstan: 'kz', Slovenia: 'si', Italy: 'it', Spain: 'es',
  'United Kingdom': 'gb', England: 'gb-eng', Scotland: 'gb-sct', Wales: 'gb-wls', Ireland: 'ie', Netherlands: 'nl', Belgium: 'be', Serbia: 'rs', Croatia: 'hr',
  Greece: 'gr', Lithuania: 'lt', Turkey: 'tr', Israel: 'il', Nigeria: 'ng', Cameroon: 'cm', Senegal: 'sn', 'South Sudan': 'ss', Congo: 'cg', 'DR Congo': 'cd',
  Ghana: 'gh', Mali: 'ml', Argentina: 'ar', Uruguay: 'uy', Bosnia: 'ba', Montenegro: 'me', Georgia: 'ge', Poland: 'pl', Portugal: 'pt', Haiti: 'ht', Jamaica: 'jm' };
// ESPN writes foreign birthplaces with three-letter country codes ("Cologne, GER")
const IOC = { FIN: 'fi', SWE: 'se', RUS: 'ru', CZE: 'cz', SVK: 'sk', GER: 'de', SUI: 'ch', LAT: 'lv', DEN: 'dk', NOR: 'no', AUT: 'at', BLR: 'by', KAZ: 'kz',
  SLO: 'si', SVN: 'si', FRA: 'fr', GBR: 'gb', ENG: 'gb-eng', SCO: 'gb-sct', WAL: 'gb-wls', AUS: 'au', ITA: 'it', UKR: 'ua', NED: 'nl', BEL: 'be', POL: 'pl', HUN: 'hu',
  JPN: 'jp', KOR: 'kr', CHN: 'cn', TPE: 'tw', DOM: 'do', VEN: 've', CUB: 'cu', PUR: 'pr', MEX: 'mx', PAN: 'pa', COL: 'co', NCA: 'ni', CUW: 'cw', ARU: 'aw', BAH: 'bs',
  BRA: 'br', NZL: 'nz', ESP: 'es', POR: 'pt', SRB: 'rs', CRO: 'hr', GRE: 'gr', LTU: 'lt', EST: 'ee', TUR: 'tr', ISR: 'il', NGA: 'ng', CMR: 'cm', SEN: 'sn', GHA: 'gh',
  ARG: 'ar', URU: 'uy', IRL: 'ie', JAM: 'jm', HAI: 'ht', RSA: 'za', BIH: 'ba', MNE: 'me', GEO: 'ge', ISL: 'is', MLI: 'ml', SSD: 'ss', COD: 'cd', CGO: 'cg', EGY: 'eg',
  MAR: 'ma', ALG: 'dz', TUN: 'tn', CIV: 'ci', KEN: 'ke', USA: 'us', CAN: 'ca' };
const NAMES = typeof Intl.DisplayNames === 'function' ? (l => { try { return new Intl.DisplayNames([l], { type: 'region' }); } catch { return null; } }) : () => null;
function birthFlag(place) {
  const last = String(place || '').split(',').map(x => x.trim()).filter(Boolean).at(-1);
  if (!last) return null;
  const cc = /^[A-Z]{2}$/.test(last) ? (PROV.has(last) ? 'ca' : 'us') : IOC[last] || ISO[last];
  if (!cc) return null;
  const dn = NAMES(document.documentElement.lang)?.of(cc.slice(0, 2).toUpperCase()); // country name in the page's language
  return { n: cc === 'ca' ? t('c_CA') : cc === 'us' ? t('c_US') : (cc.startsWith('gb-') || !dn ? last : dn), l: `https://flagcdn.com/${cc}.svg` };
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
  box.querySelector('.pbio').textContent = [a.displayJersey, spell(a.position?.displayName), T.n, a.age && t('age', { n: a.age }), ...size, L.sp === 'soccer' ? null : a.citizenship].filter(Boolean).join(' · '); // soccer shows nationality as a flag below
  const body = box.querySelector('.pbody'), parts = [];
  // the player's club crest and country flag, for every sport: the club at the time for a finished
  // tournament, otherwise ESPN's current team; the flag from ESPN (soccer) or from the birthplace
  const club = rec?.cl ? { n: rec.cl, l: rec.cr || a.team?.logos?.[0]?.href } : a.team?.displayName ? { n: a.team.displayName, l: a.team.logos?.[0]?.href } : null;
  const flag = a.flag?.href ? { n: a.flag.alt || a.citizenship || '', l: a.flag.href } : birthFlag(a.displayBirthPlace);
  const bits = [club, flag].filter(Boolean);
  if (bits.length) parts.push(`<div class="pmeta">${bits.map(b => `<span>${b.l ? `<img src="${esc(b.l)}" alt="">` : ''}${esc(b.n)}</span>`).join('')}</div>`);
  const st = ov?.statistics;
  if (st?.splits?.length && st.labels?.length) {
    // season numbers just show, except in tournaments (the World Cup, the Olympics), where they follow the reveals
    const table = `<h3>${esc(t('season_stats'))}</h3>${tab(['', ...st.labels], st.splits.map(s => [s.displayName, ...s.stats]))}`;
    if (!D.index.leagues[e.lg]?.tour) parts.push(table);
    else if (!isRevealed(e)) { if (!info.line?.length) parts.push(`<p class="hint">${esc(t('stats_reveal'))}</p>`); }
    else if (await nothingLaterHidden(e, teamId)) parts.push(table);
    else parts.push(`<p class="hint">${esc(t('stats_later'))}</p>`);
  }
  body.innerHTML = parts.join('') || '';
}
