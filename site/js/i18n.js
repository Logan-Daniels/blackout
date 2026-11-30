import { S } from './store.js';
// Three languages: English, Québec French (for Canada) and Latin American Spanish (for the US).
// Keys ending @CA, @GB or @US override the plain key in that country ("ice hockey" in the UK).
export const LANGS = { en: 'English', fr: 'Français', es: 'Español' };
export const REGIONS = ['CA', 'GB', 'US', 'XX'];
let STR = {}, LANG = 'en', REGION = 'US';
const CA_TZ = new Set('Toronto Montreal Halifax St_Johns Glace_Bay Goose_Bay Moncton Winnipeg Regina Swift_Current Edmonton Vancouver Whitehorse Dawson Dawson_Creek Fort_Nelson Creston Iqaluit Rankin_Inlet Resolute Cambridge_Bay Inuvik Yellowknife Atikokan Blanc-Sablon Nipigon Thunder_Bay Rainy_River Pangnirtung'.split(' ').map(z => 'America/' + z));
const US_TZ = new Set('New_York Detroit Chicago Denver Phoenix Los_Angeles Anchorage Juneau Sitka Metlakatla Yakutat Nome Adak Boise Menominee Indianapolis Louisville'.split(' ').map(z => 'America/' + z).concat(['Pacific/Honolulu']));
const GB_TZ = new Set(['Europe/London', 'Europe/Belfast', 'Europe/Jersey', 'Europe/Guernsey', 'Europe/Isle_of_Man', 'GB']);
export function detectRegion() {
  let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* old browser */ }
  if (CA_TZ.has(tz) || tz.startsWith('Canada/')) return 'CA';
  if (GB_TZ.has(tz)) return 'GB';
  if (US_TZ.has(tz) || /^America\/(Indiana|Kentucky|North_Dakota)\//.test(tz) || tz.startsWith('US/')) return 'US';
  return 'XX';
}
function detectLang() {
  for (const l of navigator.languages || [navigator.language || 'en']) { const c = (l || '').slice(0, 2).toLowerCase(); if (LANGS[c]) return c; }
  return 'en';
}
export async function initI18n() {
  LANG = S.lang || detectLang();
  REGION = S.region || detectRegion();
  STR = await (await fetch(`./i18n/${LANG}.json`)).json();
  document.documentElement.lang = locale();
}
export const lang = () => LANG;
export const region = () => REGION;
export const locale = () => LANG === 'fr' ? 'fr-CA' : LANG === 'es' ? 'es-US' : `en-${['CA', 'GB'].includes(REGION) ? REGION : 'US'}`;
export function t(k, vars) {
  let s = STR[`${k}@${REGION}`] ?? STR[k] ?? k;
  if (vars) s = s.replace(/\{(\w+)\}/g, (_, x) => vars[x] ?? '');
  return s;
}
export const cap = s => s.charAt(0).toLocaleUpperCase(locale()) + s.slice(1);
export function fmtDay(iso) {
  return cap(new Intl.DateTimeFormat(locale(), { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(iso + 'T12:00:00Z')));
}
export function relDay(iso) {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());
  const diff = Math.round((new Date(today + 'T12:00:00Z') - new Date(iso + 'T12:00:00Z')) / 864e5);
  return diff === 0 ? t('today') : diff === 1 ? t('yesterday') : '';
}
export function applyStatic(root = document) {
  root.querySelectorAll('[data-t]').forEach(n => { n.textContent = t(n.dataset.t); });
  root.querySelectorAll('[data-t-label]').forEach(n => { n.setAttribute('aria-label', t(n.dataset.tLabel)); n.title = t(n.dataset.tLabel); });
}
// round and group names for tournaments ("Round of 16" -> "Huitièmes de finale")
export function roundOf(n) {
  const s = n || '', g = /^Group ([A-L])$/.exec(s);
  if (g) return `${t('group')} ${g[1]}`;
  const r = /round of 32/i.test(s) ? 'r32' : /round of 16/i.test(s) ? 'r16' : /quarter/i.test(s) ? 'qf' : /semi/i.test(s) ? 'sf' : /3rd|third/i.test(s) ? 'third' : /^final$/i.test(s) ? 'final' : null;
  return r ? t('rd_' + r) : s;
}
