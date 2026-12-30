// Himmapod: the weather of the seven emirates (and Al Ain). GET /api/weather?em=Abu%20Dhabi → { ok, em, at, now, days: [today, tomorrow, the day after] }
// Data: MET Norway, Locationforecast 2.0, free under CC BY 4.0 (credit in the app). Their rules: a real name in User-Agent, keep the answer until it expires, few decimals.
// The server asks only for the middle of a city from the list below. It never gets the position, the name or anything else of a person.
// It is a forecast, so every answer says "about". No fresh forecast: nothing is invented, { ok: false }.
import { json, cors as corsFor, gate, burst, env } from '../lib/guard.mjs';

export const CITIES = { 'Abu Dhabi': [24.45, 54.38], Dubai: [25.2, 55.27], Sharjah: [25.35, 55.41], Ajman: [25.41, 55.44], 'Umm Al Quwain': [25.56, 55.55], 'Ras Al Khaimah': [25.79, 55.94], Fujairah: [25.13, 56.33], 'Al Ain': [24.21, 55.75] };
const UA = 'Himmapod/5.4.0 (+https://himmapod.netlify.app)', STORE = 'himmapod-weather', cors = req => corsFor(req, 'GET, OPTIONS'), memo = new Map();
let storeOverride = null, fetcher = (...a) => fetch(...a), clock = () => Date.now();
export function useStore(s) { storeOverride = s; memo.clear(); } export function useFetch(f) { fetcher = f; } export function useClock(f) { clock = f; }
async function store() { if (storeOverride) return storeOverride; const { getStore } = await import('@netlify/blobs'); return getStore({ name: STORE }); }

/** the sky in one word: clear, partly, cloudy, fog, rain, thunder (their names are longer) */
export function sky(code) { const c = String(code || ''); return /thunder/.test(c) ? 'thunder' : /rain|sleet|snow/.test(c) ? 'rain' : /fog/.test(c) ? 'fog' : /^cloudy/.test(c) ? 'cloudy' : /partlycloudy/.test(c) ? 'partly' : /clearsky|fair/.test(c) ? 'clear' : ''; }
const RANK = ['clear', 'partly', 'cloudy', 'fog', 'rain', 'thunder'], PARTS = { morning: [6, 11], afternoon: [12, 16], evening: [17, 20], night: [21, 23] };
/** the long list of hours → now and three days, in the time of the UAE (+4, no summer time) */
export function digest(raw, now) {
  const list = (raw?.properties?.timeseries || []).map(x => { const d = x.data || {}, i = d.instant?.details || {}, n = d.next_1_hours || d.next_6_hours || {}, at = Date.parse(x.time), l = new Date(at + 4 * 36e5); return { at, day: l.toISOString().slice(0, 10), h: l.getUTCHours(), t: i.air_temperature, w: i.wind_speed, r: d.next_1_hours?.details?.precipitation_amount ?? (d.next_6_hours?.details?.precipitation_amount ?? 0) / 6, s: sky(n.summary?.symbol_code), six: !d.next_1_hours }; }).filter(x => Number.isFinite(x.at) && Number.isFinite(x.t));
  if (list.length < 6) return null; const cur = list.filter(x => x.at <= now + 18e5).pop() || list[0]; if (Math.abs(cur.at - now) > 3 * 36e5) return null;
  const R = Math.round, worst = l => l.map(x => x.s).filter(Boolean).sort((a, b) => RANK.indexOf(b) - RANK.indexOf(a))[0] || '', most = l => { const n = {}; l.forEach(x => { if (x.s) n[x.s] = (n[x.s] || 0) + 1; }); return Object.keys(n).sort((a, b) => n[b] - n[a])[0] || ''; };
  const sum = l => { if (!l.length) return null; const rain = l.reduce((a, x) => a + (x.r || 0) * (x.six ? 6 : 1), 0), w = worst(l); return { min: R(Math.min(...l.map(x => x.t))), max: R(Math.max(...l.map(x => x.t))), sky: rain >= .3 && /rain|thunder/.test(w) ? w : most(l.filter(x => !/rain|thunder/.test(x.s))) || most(l), rain: rain >= .3, wind: R(Math.max(...l.map(x => x.w || 0)) * 3.6) }; };
  const today = new Date(now + 4 * 36e5).toISOString().slice(0, 10), days = [...new Set(list.map(x => x.day))].filter(d => d >= today).slice(0, 3)   // an older forecast still has hours of yesterday
    .map(day => { const l = list.filter(x => x.day === day), out = { day, ...sum(l), parts: {} }; for (const [k, [a, b]] of Object.entries(PARTS)) { const p = sum(l.filter(x => x.h >= a && x.h <= b)); if (p) out.parts[k] = p; } return out; });
  return { now: { t: R(cur.t), sky: cur.s, rain: (cur.r || 0) >= .1, wind: R((cur.w || 0) * 3.6), night: ![...Array(12)].some((_, i) => cur.h === i + 6) }, days };
}

export default async (req) => {
  const c = cors(req); if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: c }); if (req.method !== 'GET') return json(405, { ok: false, error: 'GET only' }, c);
  const no = gate(req, c); if (no) return no; if (burst(req, 'weather', 60)) return json(429, { ok: false, error: 'Too many requests' }, c);
  const em = new URL(req.url).searchParams.get('em') || 'Abu Dhabi', at = Object.hasOwn(CITIES, em) ? CITIES[em] : null; if (!at) return json(400, { ok: false, error: 'Unknown city' }, c);
  const now = clock(), key = em.toLowerCase().replace(/ /g, '-'); let old = memo.get(key), st = null;
  try { if (!old || old.until < now) { st = await store(); const x = await st.get(key, { type: 'json' }); if (x && (!old || x.until > old.until)) old = x; } } catch (e) { }
  if (!old || old.until < now) {
    try {
      const h = { 'user-agent': env('WEATHER_USER_AGENT') || UA, accept: 'application/json' }; if (old?.last) h['if-modified-since'] = old.last;
      const r = await fetcher(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${at[0]}&lon=${at[1]}`, { headers: h, signal: AbortSignal.timeout(7000) }), until = Math.min(now + 6 * 36e5, Math.max(now + 20 * 6e4, Date.parse(r.headers.get('expires') || '') || 0));
      if (r.status === 304 && old) old = { ...old, until }; else if (r.ok) old = { raw: slim(await r.json()), last: r.headers.get('last-modified') || '', until, got: now }; else throw new Error('HTTP ' + r.status);
      memo.set(key, old); try { await (st || await store()).setJSON(key, old); } catch (e) { }
    } catch (e) { console.warn('weather', e.message); if (old) old = { ...old, until: now + 5 * 6e4 }; if (old) memo.set(key, old); }   // the last forecast still has the hours of today in it
  } else memo.set(key, old);
  const d = old && digest(old.raw, now); return d ? json(200, { ok: true, em, at: new Date(now).toISOString(), ...d, by: 'MET Norway' }, { ...c, 'cache-control': 'public, max-age=600' }) : json(503, { ok: false, error: 'No forecast right now' }, c);
};
/** only what is used, for the store */
function slim(j) { return { properties: { timeseries: (j?.properties?.timeseries || []).slice(0, 80).map(x => ({ time: x.time, data: { instant: { details: { air_temperature: x.data?.instant?.details?.air_temperature, wind_speed: x.data?.instant?.details?.wind_speed } }, ...Object.fromEntries(['next_1_hours', 'next_6_hours'].filter(k => x.data?.[k]).map(k => [k, { summary: { symbol_code: x.data[k].summary?.symbol_code }, details: { precipitation_amount: x.data[k].details?.precipitation_amount } }])) } })) } }; }
export const config = { path: '/api/weather' };
