// Player photos and clubs from the World Cup edition's data: Fox headshots for every squad player,
// plus gap-fills, and each player's club with its crest. Used for the World Cup archive (matched by
// team and jersey number) and, by name, for World Cup players who appear in club competitions.
import fs from 'node:fs';
import { norm } from './util.mjs';
const DIR = new URL('../../legacy/world-cup-2026/data/', import.meta.url);
const read = f => { try { return JSON.parse(fs.readFileSync(new URL(f, DIR), 'utf8')); } catch { return null; } };
let cache = null;
export function legacyPlayers() {
  if (cache) return cache;
  const squads = read('players.json')?.teams || {}, clubsOf = read('players-clubs.json')?.teams || {}, clubs = read('clubs.json')?.clubs || {}, extra = read('photos-extra.json')?.photos || {};
  const byName = new Map(), byTeam = new Map();
  for (const [teamName, t] of Object.entries(squads)) {
    for (const p of t.players || []) {
      const q = clubs[clubsOf[teamName]?.[p.name]?.club];
      const rec = { ph: p.photo || extra[norm(p.name) + ' '] || extra[norm(p.name)] || null, cl: q?.name || null, cr: q?.logo || null };
      if (!rec.ph && !rec.cl) continue;
      byName.set(norm(p.name), rec);
      byTeam.set(`${norm(teamName)}#${p.num}`, rec);
    }
  }
  for (const [k, v] of Object.entries(extra)) if (!byName.has(norm(k))) byName.set(norm(k), { ph: v, cl: null, cr: null });
  return (cache = { byName, byTeam });
}
