// Himmapod — the natural voice (Netlify Function in front of ElevenLabs).
// It is OFF until the owner adds ELEVENLABS_API_KEY. The key stays here on the server and is never sent to a phone.
// The app only sends what the assistant says to an ADULT who switched this voice on. The children's screens, the talk
// board, "I'm lost", the emergency card, medicine reminders and letters always use the phone's own voice.
//
//   GET  /api/voice                          → { ok, service: 'himma-voice', on }
//   POST /api/voice { text, lang: en|ar }    → audio/mpeg
//
// Settings: ELEVENLABS_API_KEY; optional ELEVENLABS_VOICE_EN, ELEVENLABS_VOICE_AR (voice ids), ELEVENLABS_MODEL,
//           VOICE_CHARS_PER_DAY (default 12000 letters a day for everyone together, so the plan is not used up by surprise).
// Nothing is stored or logged here. ElevenLabs keeps its own history of the texts, as its plan allows.
import { env, json, cors as corsFor, gate, burst, daily, num, spend } from '../lib/guard.mjs';

const VOICES = { en: 'DXFkLCBUTmvXpp2QwZjA', ar: 'uuOZnHuMhFqb1pTfe3gY' };   // Eryn (English), Lushe (Arabic)
const MAX_TEXT = 700; const ID = /^[A-Za-z0-9]{10,40}$/;
let fetchOverride = null; export function useFetch(f) { fetchOverride = f; }

export default async (req) => {
  const c = corsFor(req, 'GET, POST, OPTIONS');
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: c });
  const denied = gate(req, c); if (denied) return denied;
  const key = env('ELEVENLABS_API_KEY');
  if (req.method === 'GET') return json(200, { ok: true, service: 'himma-voice', on: !!key }, c);
  if (req.method !== 'POST') return json(405, { ok: false, error: 'Use GET or POST' }, c);
  if (!key) return json(503, { ok: false, error: 'The natural voice is not switched on.' }, c);
  if (burst(req, 'voice', 90)) return json(429, { ok: false, error: 'Too many requests. Please wait a few minutes.' }, c);
  let b; try { const raw = await req.text(); if (raw.length > 6000) return json(413, { ok: false, error: 'Request too large' }, c); b = JSON.parse(raw); } catch (e) { return json(400, { ok: false, error: 'Invalid JSON body' }, c); }
  const text = String((b && b.text) || '').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim(); const lang = b && b.lang === 'ar' ? 'ar' : 'en';
  if (!text) return json(400, { ok: false, error: 'Nothing to say' }, c); if (text.length > MAX_TEXT) return json(413, { ok: false, error: 'Text too long' }, c);
  { const over = await daily(req, 'voice', num('VOICE_DAILY_PER_IP', 200), 0, c); if (over) return over; }
  if (!(await spend('voice-chars', text.length, num('VOICE_CHARS_PER_DAY', 12000)))) return json(429, { ok: false, error: 'The natural voice has reached its limit for today.' }, c);
  const own = env(lang === 'ar' ? 'ELEVENLABS_VOICE_AR' : 'ELEVENLABS_VOICE_EN').trim(); const voice = ID.test(own) ? own : VOICES[lang];
  try {
    const r = await (fetchOverride || fetch)(`https://api.elevenlabs.io/v1/text-to-speech/${voice}/stream?output_format=mp3_44100_64`, { method: 'POST', headers: { 'xi-api-key': key, 'content-type': 'application/json', accept: 'audio/mpeg' }, body: JSON.stringify({ text, model_id: env('ELEVENLABS_MODEL') || 'eleven_flash_v2_5', language_code: lang }), signal: AbortSignal.timeout(15000) });
    if (!r.ok || !r.body) { console.error('voice service error', r.status); return json(r.status === 429 ? 429 : 502, { ok: false, error: 'The natural voice is not available right now.' }, c); }
    return new Response(r.body, { status: 200, headers: { ...c, 'content-type': 'audio/mpeg', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
  } catch (e) { console.error('voice service unreachable', e && e.name); return json(502, { ok: false, error: 'The natural voice is not available right now.' }, c); }
};
export const config = { path: '/api/voice' };
