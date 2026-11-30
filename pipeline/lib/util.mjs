import fs from 'node:fs';
import path from 'node:path';
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const readJSON = (p, d = null) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return d; } };
export function writeJSON(p, o) { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(o)); }
export async function getJSON(url, tries = 3) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url); // a custom user agent gets a 403 from ESPN
      if (!r.ok) throw new Error(`HTTP ${r.status} ${url}`);
      return await r.json();
    } catch (e) { if (i >= tries - 1) throw e; await sleep(1000 * (i + 1)); }
  }
}
// YYYY-MM-DD of a moment in a time zone, and simple calendar arithmetic on YYYY-MM-DD strings
export const dateInTZ = (d, tz) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
export function addDays(iso, n) { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
export const dayDiff = (a, b) => Math.round((new Date(a + 'T12:00:00Z') - new Date(b + 'T12:00:00Z')) / 864e5);
export const hoursBetween = (a, b) => (new Date(b) - new Date(a)) / 3.6e6;
// lower-case, accents stripped, punctuation to spaces: used for matching team names in titles
const LETTERS = { 'ø': 'o', 'æ': 'ae', 'œ': 'oe', 'ß': 'ss', 'ł': 'l', 'đ': 'd', 'ı': 'i', 'þ': 'th' }; // letters that don't decompose
export const norm = s => (s || '').toLowerCase().replace(/[øæœßłđıþ]/g, c => LETTERS[c]).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/&/g, ' and ').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
