// Himmapod — are the official offers still on their websites? Once a week, without AI.
// Netlify runs this by itself (nobody can call it from outside). Every Monday morning it starts a few times, 10 minutes apart, and each
// start reads the pages that were not read yet, so no start takes longer than the 30 seconds Netlify allows. "Check now" on the owner's
// page (codes.mjs) does the same.
//
// Kept for each offer, in the store "himmapod-offers" under "chk": the date, a hash of the page's text, and the short sentences about
// People of Determination, wheelchairs, free entry and discounts. Compared with the last time:
//   same      the page, or at least these sentences, did not change
//   changed   families see "Please check first" until the owner taps Keep or Remove
//   off       the page could not be read. Twice in a row counts as changed. After "Keep" a page that cannot be read is not asked about again
//             until it can be read (some websites never let a server in).
// Nothing in the app changes by itself. The list comes from src/offers.js (build.py writes lib/offers-list.mjs).
import { createHash } from 'node:crypto';
import LIST from '../lib/offers-list.mjs';
import { change } from '../lib/codes.mjs';
import { offersStore } from './offers.mjs';

const UA = 'HimmapodApp/1.0 (weekly check of offers for People of Determination; +https://himmapod.netlify.app)', DAY = 86400_000, KEEP = 40, MAX = 180;
const ABOUT = /determination|disab|special needs|wheelchair|\bfree\b|discount|\d ?% ?off|companion|\bcarer|caregiver|sunflower|همم|إعاق|اعاق|كرسي متحرك|كراسي متحركة|مجان|خصم|مرافق/i;
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—', hellip: '…' };
const hash = (s) => createHash('sha256').update(s).digest('hex').slice(0, 20), norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}%]+/gu, ' ').trim();
let fetchOverride = null; export function useFetch(f) { fetchOverride = f; }

/** the words a visitor sees, one block on each line */
export function visible(html) {
  return String(html).replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style|noscript|template|svg|head)\b[\s\S]*?<\/\1\s*>/gi, ' ')
    .replace(/<\/?(?:p|div|li|ul|ol|h[1-6]|br|tr|td|th|table|section|article|header|footer|main|nav|dt|dd|option|button|label|summary)\b[^>]*>/gi, '\n').replace(/<[^>]*>/g, ' ')
    .replace(/&#(x?)([0-9a-f]{1,6});/gi, (m, x, n) => { const v = parseInt(n, x ? 16 : 10); return v > 31 && v < 0x110000 ? String.fromCodePoint(v) : ' '; }).replace(/&([a-z]{2,6});/gi, (m, n) => ENT[n.toLowerCase()] ?? ' ')
    .replace(/[^\S\n]+/g, ' ').replace(/ ?\n[ \n]*/g, '\n').trim();
}
/** the short sentences that matter for an offer, each one once */
export function sentences(text) {
  const seen = new Set(), out = []; for (const s of text.split(/\n|(?<=[.!?؟])\s+/)) { const x = s.trim(), n = norm(x); if (x.length < 6 || !ABOUT.test(x) || seen.has(n)) continue; seen.add(n); out.push(x.slice(0, MAX)); if (out.length >= 300) break; } return out;
}
async function read(url) {
  try {
    const r = await (fetchOverride || fetch)(url, { headers: { 'user-agent': UA, accept: 'text/html,application/xhtml+xml', 'accept-language': 'en' }, redirect: 'follow', signal: AbortSignal.timeout(8000) });
    if (!r.ok || !/html|text\/plain/i.test(r.headers.get('content-type') || 'text/html')) return null;
    const text = visible((await r.text()).slice(0, 2_000_000)); if (norm(text).length < 80) return null;   // an empty shell or a "please wait" page says nothing about the offer
    const s = sentences(text); return { h: hash(norm(text)), r: s.length ? hash(s.map(norm).sort().join('|')) : '', s };
  } catch (e) { return null; }
}
/** one offer: what was known + what the page says now */
export function compare(old, url, page, at) {
  const u = hash(url), o = old && old.u === u ? old : { u };   // another link in a new version of the app: a new start
  if (!page) { const off = (o.off || 0) + 1, ask = off >= 2 && !o.deaf && !o.flag; return { ...o, at, st: 'off', off, ...(ask ? { flag: 'off', on: at, news: [] } : {}) }; }
  const same = !o.h || o.h === page.h || (!!page.r && o.r === page.r), had = new Set((o.s || []).map(norm)), n = { ...o, at, st: same ? 'same' : 'changed', off: 0, h: page.h, r: page.r, s: page.s.slice(0, KEEP) }; delete n.deaf;
  if (same) { if (n.flag === 'off') { delete n.flag; delete n.news; } return n; }   // it can be read again and says the same
  return { ...n, flag: 'text', on: at, news: page.s.filter(x => !had.has(norm(x))).slice(0, 3) };
}
/** Reads the pages that were not read since `since`, at most 4 at the same time, and stops in time. Returns how many offers are left. */
export async function checkSome(store, { since, ms = 24_000 } = {}) {
  const chk = (await store.get('chk', { type: 'json' })) || {}, urls = new Map(), t0 = Date.now(), got = new Map(), at = new Date().toISOString();
  for (const o of LIST) { const c = chk[o.id]; if (!c || c.u !== hash(o.url) || !c.at || c.at < since) urls.set(o.url, c && c.at || ''); }
  const queue = [...urls].sort((a, b) => (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0)).map(x => x[0]);
  await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length && Date.now() - t0 < ms - 9000) { const url = queue.shift(); got.set(url, await read(url)); } }));
  await change(store, 'chk', old => { const now = { ...(old || {}) }; for (const k of Object.keys(now)) if (!LIST.some(o => o.id === k)) delete now[k]; for (const o of LIST) if (got.has(o.url)) now[o.id] = compare(now[o.id], o.url, got.get(o.url), at); return now; });
  return LIST.filter(o => queue.includes(o.url)).length;
}
/** for the owner's page */
export async function report(store) {
  const chk = (await store.get('chk', { type: 'json' })) || {}, out = { total: LIST.length, checked: 0, same: 0, at: '', changed: [], off: [], removed: [] };
  for (const { id, name, url } of LIST) {
    const c = chk[id]; if (!c || c.u !== hash(url)) continue; out.checked++; if (c.at > out.at) out.at = c.at; const x = { id, name, url, at: c.at };
    if (c.gone) out.removed.push(x); else if (c.flag) out.changed.push({ ...x, why: c.flag, on: c.on, news: c.news || [] }); else if (c.st === 'off') out.off.push(x); else out.same++;
  }
  return out;
}
/** keep: families see it as before. remove: it is hidden for them. back: shown again. */
export async function decide(store, id, what) {
  const o = LIST.find(x => x.id === id); if (!o) return false;
  await change(store, 'chk', old => { const c = { u: hash(o.url), ...(old && old[id]) }; if (c.st === 'off' && what !== 'remove') c.deaf = true; delete c.flag; delete c.news; if (what === 'remove') c.gone = true; else delete c.gone; return { ...(old || {}), [id]: c }; }); return true;
}

export default async () => {
  try { const left = await checkSome(await offersStore(), { since: new Date(Date.now() - 5 * DAY).toISOString() }); console.log('offers check: left', left); } catch (e) { console.warn('offers check failed', e && e.name); }
};
export const config = { schedule: '*/10 3 * * 1' };
