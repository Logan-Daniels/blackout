// Colour options for each team's half of a card. ESPN gives a main and a second colour; the
// team's logo adds the colours it is actually drawn in. Near-white is dropped (it vanishes on the
// card) and greys go last, so black-and-gold teams get gold rather than a grey half. The page then
// picks, for each matchup, the pair of options that contrast best (see site/js/data.js).
import zlib from 'node:zlib';
import { sleep } from './util.mjs';

// minimal PNG reader for ESPN's resized logos (8-bit RGBA or RGB, not interlaced)
function decodePNG(buf) {
  let p = 8, w, h, type; const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), kind = buf.toString('ascii', p + 4, p + 8), data = buf.subarray(p + 8, p + 8 + len);
    if (kind === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); type = data[9]; if (data[8] !== 8 || data[12] !== 0) return null; }
    else if (kind === 'IDAT') idat.push(data);
    else if (kind === 'IEND') break;
    p += 12 + len;
  }
  const bpp = type === 6 ? 4 : type === 2 ? 3 : 0; if (!bpp) return null;
  const raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, px = Buffer.alloc(w * h * 4);
  let prev = Buffer.alloc(stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], cur = Buffer.from(raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)));
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? cur[x - bpp] : 0, b = prev[x], c = x >= bpp ? prev[x - bpp] : 0;
      let v = cur[x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      cur[x] = v & 255;
    }
    for (let x = 0; x < w; x++) { const o = (y * w + x) * 4, s = x * bpp; px[o] = cur[s]; px[o + 1] = cur[s + 1]; px[o + 2] = cur[s + 2]; px[o + 3] = bpp === 4 ? cur[s + 3] : 255; }
    prev = cur;
  }
  return { px, w, h };
}
const hex = c => c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const rgb = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const nearWhite = c => Math.min(...c) > 222;
const greyish = c => Math.max(...c) - Math.min(...c) < 34;
// the colours a logo is drawn in, most used first (ignoring transparency and anti-aliasing)
function logoColours(px) {
  const bins = new Map(); let total = 0;
  for (let i = 0; i < px.length; i += 4) {
    if (px[i + 3] < 200) continue;
    const k = (px[i] >> 5) * 64 + (px[i + 1] >> 5) * 8 + (px[i + 2] >> 5), e = bins.get(k) || [0, 0, 0, 0];
    e[0]++; e[1] += px[i]; e[2] += px[i + 1]; e[3] += px[i + 2]; bins.set(k, e); total++;
  }
  return [...bins.values()].filter(e => e[0] / total > 0.04).sort((a, b) => b[0] - a[0]).map(e => [e[1] / e[0], e[2] / e[0], e[3] / e[0]]);
}
export async function palette(t) {
  let fromLogo = [];
  if (t.l) {
    try {
      const r = await fetch(`https://a.espncdn.com/combiner/i?img=${encodeURIComponent(t.l)}&w=64&h=64`);
      const img = r.ok ? decodePNG(Buffer.from(await r.arrayBuffer())) : null;
      if (img) fromLogo = logoColours(img.px);
      await sleep(60);
    } catch { /* keep ESPN's colours only */ }
  }
  const all = [t.c, t.c2].filter(x => /^[0-9a-f]{6}$/i.test(x || '')).map(rgb).concat(fromLogo).filter(c => !nearWhite(c));
  const uniq = []; for (const c of all) if (!uniq.some(u => dist(u, c) < 48)) uniq.push(c);
  const ordered = uniq.filter(c => !greyish(c)).concat(uniq.filter(greyish));
  return (ordered.length ? ordered : [[138, 147, 163]]).slice(0, 4).map(hex);
}

// What a logo is made of, overall and along its outer edge (the pixels next to transparency),
// as [[hex, share], ...]. The page uses this to avoid a background the logo would blend into,
// such as Liverpool's red crest on a red half, and to choose between ESPN's standard and
// dark-background versions of the logo.
function summarise(bins, total) {
  const cols = [...bins.values()].filter(e => e[0] / total > 0.03).sort((a, b) => b[0] - a[0]).map(e => [[e[1] / e[0], e[2] / e[0], e[3] / e[0]], e[0] / total]);
  const out = [];
  for (const [c, f] of cols) { const near = out.find(o => dist(o[0], c) < 40); if (near) near[1] += f; else out.push([c, f]); }
  return out.slice(0, 5).map(([c, f]) => [hex(c), Math.round(f * 100) / 100]);
}
export async function profile(path) {
  if (!path) return null;
  try {
    const r = await fetch(`https://a.espncdn.com/combiner/i?img=${encodeURIComponent(path)}&w=64&h=64`);
    const img = r.ok ? decodePNG(Buffer.from(await r.arrayBuffer())) : null;
    await sleep(60);
    if (!img) return null;
    const { px, w, h } = img, a = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : px[(y * w + x) * 4 + 3]);
    const all = new Map(), edge = new Map(); let na = 0, ne = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (a(x, y) < 200) continue;
      const i = (y * w + x) * 4, k = (px[i] >> 5) * 64 + (px[i + 1] >> 5) * 8 + (px[i + 2] >> 5);
      const add = m => { const e = m.get(k) || [0, 0, 0, 0]; e[0]++; e[1] += px[i]; e[2] += px[i + 1]; e[3] += px[i + 2]; m.set(k, e); };
      add(all); na++;
      if (a(x - 1, y) < 100 || a(x + 1, y) < 100 || a(x, y - 1) < 100 || a(x, y + 1) < 100) { add(edge); ne++; }
    }
    return na ? { a: summarise(all, na), e: ne ? summarise(edge, ne) : [] } : null;
  } catch { return null; }
}
