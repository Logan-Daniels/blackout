// Thin YouTube Data API v3 client. Reads uploads lists (1 unit per 50 videos) instead of search
// (100 units per query), so a full run costs a handful of units. Key: YT_API_KEY or keys/youtube.txt.
import fs from 'node:fs';
const API = 'https://www.googleapis.com/youtube/v3/';
let KEY = null;
export const usage = { units: 0 };
const key = () => KEY || (KEY = (process.env.YT_API_KEY || fs.readFileSync(new URL('../../keys/youtube.txt', import.meta.url), 'utf8')).trim());
export async function yt(path, params) {
  const u = new URL(API + path);
  for (const [k, v] of Object.entries(params)) if (v != null) u.searchParams.set(k, v);
  u.searchParams.set('key', key());
  usage.units += path === 'search' ? 100 : 1;
  const d = await (await fetch(u)).json();
  if (d.error) throw new Error(`YouTube ${path}: ${d.error.message}`);
  return d;
}
export async function resolveChannel(handle) {
  const c = (await yt('channels', { part: 'snippet,contentDetails', forHandle: handle })).items?.[0];
  if (!c) throw new Error('channel not found: ' + handle);
  return { id: c.id, uploads: c.contentDetails.relatedPlaylists.uploads, title: c.snippet.title, avatar: c.snippet.thumbnails?.default?.url || null };
}
// newest-first uploads published at or after `since` (ISO)
export async function listUploads(uploads, since, maxPages = 4) {
  const out = []; let token;
  for (let p = 0; p < maxPages; p++) {
    const d = await yt('playlistItems', { part: 'snippet,contentDetails', playlistId: uploads, maxResults: 50, pageToken: token });
    let older = false;
    for (const it of d.items) {
      const pub = it.contentDetails.videoPublishedAt || it.snippet.publishedAt;
      if (pub < since) { older = true; continue; }
      out.push({ id: it.contentDetails.videoId, title: it.snippet.title, pub });
    }
    token = d.nextPageToken;
    if (older || !token) break;
  }
  return out;
}
export async function details(ids, part = 'snippet,status,contentDetails,statistics') {
  const out = [];
  for (let i = 0; i < ids.length; i += 50) out.push(...(await yt('videos', { part, id: ids.slice(i, i + 50).join(','), maxResults: 50 })).items);
  return out;
}
export const secs = iso => { const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(iso || '') || []; return (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0); };
// country availability as an allow list (r) or block list (b); neither means everywhere
export function regions(v) {
  const rr = v.contentDetails?.regionRestriction;
  if (rr?.allowed) return { r: [...rr.allowed].sort() };
  if (rr?.blocked) return { b: [...rr.blocked].sort() };
  return {};
}
export const playable = v => v.status?.privacyStatus === 'public' && v.status?.uploadStatus === 'processed' && v.contentDetails?.contentRating?.ytRating !== 'ytAgeRestricted';
// "12:34 Label" lines in a description become [{t: seconds, label}]
export function chapters(desc) {
  const out = [];
  for (const line of (desc || '').split('\n')) {
    const m = /^\s*(?:(\d{1,2}):)?(\d{1,2}):(\d{2})\s+[-–]?\s*(.+?)\s*$/.exec(line);
    if (m) out.push({ t: (+(m[1] || 0)) * 3600 + (+m[2]) * 60 + (+m[3]), label: m[4] });
  }
  return out;
}

// every item of a playlist (some broadcasters list oldest first, so no early stop)
export async function playlistAll(id, maxPages = 12) {
  const out = []; let token;
  for (let p = 0; p < maxPages; p++) {
    const d = await yt('playlistItems', { part: 'snippet,contentDetails', playlistId: id, maxResults: 50, pageToken: token });
    for (const it of d.items) if (it.contentDetails.videoPublishedAt) out.push({ id: it.contentDetails.videoId, title: it.snippet.title, pub: it.contentDetails.videoPublishedAt });
    token = d.nextPageToken; if (!token) break;
  }
  return out.sort((a, b) => (a.pub < b.pub ? 1 : -1));
}
// item counts for up to 50 playlists in one call, so unchanged playlists cost almost nothing
export async function playlistCounts(ids) {
  const out = {};
  for (let i = 0; i < ids.length; i += 50) for (const p of (await yt('playlists', { part: 'contentDetails', id: ids.slice(i, i + 50).join(','), maxResults: 50 })).items) out[p.id] = p.contentDetails.itemCount;
  return out;
}
