import { S } from './store.js?v=d984056033';
import { initI18n, applyStatic, t, locale } from './i18n.js?v=d984056033';
import { D, boot } from './data.js?v=d984056033';
import { renderFeed, renderFilters, refresh } from './feed.js?v=d984056033';
import { openSettings } from './settings.js?v=d984056033';

async function start() {
  await initI18n(); applyStatic();
  try { await boot(); } catch { document.getElementById('feed').innerHTML = `<p class="empty">${t('load_error')}</p>`; return; }
  const known = Object.keys(D.index.leagues);
  S.order = S.order.filter(l => known.includes(l)).concat(known.filter(l => !S.order.includes(l)));
  renderFilters(); await renderFeed(); updated();
  document.getElementById('open-settings').addEventListener('click', () => openSettings(refresh));
  setInterval(check, 5 * 60e3);
}
function updated() {
  const mins = Math.max(1, Math.round((Date.now() - new Date(D.index.generated)) / 6e4));
  const rtf = new Intl.RelativeTimeFormat(locale(), { numeric: 'auto' });
  const when = mins < 60 ? rtf.format(-mins, 'minute') : mins < 2880 ? rtf.format(-Math.round(mins / 60), 'hour') : rtf.format(-Math.round(mins / 1440), 'day');
  document.getElementById('updated').textContent = t('updated', { when });
}
// new highlights arrive every few minutes: refresh quietly unless a video or settings are open
async function check() {
  try {
    const j = await (await fetch('./data/index.json', { cache: 'no-cache' })).json();
    if (j.generated !== D.index.generated && document.getElementById('modal').hidden && document.getElementById('settings').hidden) { D.index = j; await renderFeed(); }
    updated();
  } catch { /* offline: keep what is on screen */ }
}
start();
