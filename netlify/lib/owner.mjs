// Himmapod — is this Jim? One place for the pages that only the owner may use (reviews, community posts).
// The header x-feedback-code holds FEEDBACK_CODE itself, or a pass made from it ("Remember me on this phone").
// A pass is not the code: nobody can read the code from it, it ends after 60 days, and a new FEEDBACK_CODE ends every pass at once.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { env, clientIp } from './guard.mjs';

const sha = (s) => createHash('sha256').update(String(s)).digest();
const sign = (code, end) => createHmac('sha256', sha('himmapod-owner:' + code)).update('pass:' + end).digest('hex');
const DAYS = 60;
export const ownerReady = () => env('FEEDBACK_CODE').length >= 10;
export function makePass(now = Date.now()) { const end = now + DAYS * 86400000; return `p1.${end}.${sign(env('FEEDBACK_CODE'), end)}`; }
export function isOwner(req, now = Date.now()) {
  const code = env('FEEDBACK_CODE'), got = req.headers.get('x-feedback-code') || ''; if (code.length < 10 || !got) return false;
  const m = /^p1\.(\d{13})\.([0-9a-f]{64})$/.exec(got);
  if (m) return +m[1] > now && +m[1] <= now + (DAYS + 1) * 86400000 && timingSafeEqual(sha(m[2]), sha(sign(code, m[1])));
  return timingSafeEqual(sha(got), sha(code));
}
/* wrong tries: after 10 in ten minutes from one connection every try is refused, also a right one. Jim's own work is never slowed down. */
const wrong = new Map(), WINDOW = 600_000;
const recent = (ip, now) => (wrong.get(ip) || []).filter(t => now - t < WINDOW);
export function tooMany(req, now = Date.now()) { return recent(clientIp(req), now).length >= 10; }
export function noteWrong(req, now = Date.now()) { const ip = clientIp(req); if (wrong.size > 5000) wrong.clear(); wrong.set(ip, [...recent(ip, now), now]); }
