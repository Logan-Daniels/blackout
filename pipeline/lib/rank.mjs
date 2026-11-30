// Ranking games by interest without showing view counts. Raw views favour games that finished
// earlier, so each video's views are converted to an estimate of its views at 24 hours old,
// using a growth curve g(t) = ln(1 + t/tau) / ln(1 + 24/tau) (g(24) = 1). tau starts at 2 hours
// and is refitted per source from the snapshots the pipeline records as videos age.
export const DEFAULT_TAU = 2;
const TAUS = [0.5, 0.75, 1, 1.5, 2, 3, 4, 6, 8, 12];
const g = (t, tau) => Math.log1p(Math.max(t, 0.25) / tau) / Math.log1p(24 / tau);
export const v24 = (views, ageHours, tau = DEFAULT_TAU) => views / g(ageHours, tau);
// views at 24h, interpolated from a video's own snapshots [[ageHours, views], ...] when they straddle 24h
function observed24(snaps) {
  for (let i = 1; i < snaps.length; i++) {
    const [t0, v0] = snaps[i - 1], [t1, v1] = snaps[i];
    if (t0 <= 24 && t1 >= 24 && t1 - t0 <= 6) return v0 + (v1 - v0) * (24 - t0) / (t1 - t0 || 1);
  }
  return null;
}
export function fitTau(videos) {
  const pts = [];
  for (const v of videos) {
    const s = v.snaps || [], o = observed24(s); if (!o) continue;
    for (const [t, views] of s) if (t >= 0.5 && t < 24 && views > 0) pts.push([t, Math.log(views / o)]);
  }
  if (pts.length < 12) return null;
  let best = null;
  for (const tau of TAUS) { let e = 0; for (const [t, lr] of pts) e += (Math.log(g(t, tau)) - lr) ** 2; if (!best || e < best[1]) best = [tau, e]; }
  return best[0];
}
export function estimate24(v, nowIso, tau) {
  const age = (new Date(nowIso) - new Date(v.pub)) / 3.6e6;
  const o = age >= 24 ? observed24(v.snaps || []) : null;
  return o ?? v24(v.views || 0, age, tau);
}
