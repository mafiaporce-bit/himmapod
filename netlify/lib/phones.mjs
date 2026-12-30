// Himmapod — phone numbers are taken out before a text goes to the AI or a place name is shared.
// The same code as in src/safe.js (test/phones.test.mjs checks that): the server repeats it for older apps.
/** Arabic, Persian, Hindi and Malayalam digits become 0-9. The text keeps its length. */
export function latin(s) { return String(s ?? '').replace(/[\u0660-\u0669\u06F0-\u06F9\u0966-\u096F\u0D66-\u0D6F\uFF10-\uFF19]/g, c => { const n = c.charCodeAt(0); return String(n - [0x660, 0x6F0, 0x966, 0xD66, 0xFF10].find(z => n >= z && n < z + 10)); }); }
/** where the phone numbers are in a text: [[start, end], …]. Dates and times are left alone. all = every run of 7 or more digits (public names). */
export function phoneSpots(text, all) {
  const s = latin(text); const out = []; const add = (re, ok) => { for (const m of s.matchAll(re)) if (!ok || ok(m[0])) out.push([m.index, m.index + m[0].replace(/[\s,.-]+$/, '').length]); };
  if (all) add(/[+(]{0,2}\d(?:[^\p{L}\d\n]{0,4}\d){6,}[\ufe0f\u20e3]*/gu);
  else {
    const hide = (x) => x.replace(/\d/g, '\u00a7'); let u = s;
    u = u.replace(/(?<!\d)(?:19|20)\d\d([-/.])(?:0?[1-9]|1[0-2])\1(?:0?[1-9]|[12]\d|3[01])(?!\d|[-.]\d)/g, hide).replace(/(?<!\d|\d[-.])(?:0?[1-9]|[12]\d|3[01])([-/.])(?:0?[1-9]|1[0-2])\1(?:19|20)?\d\d(?!\d|[-.]\d)/g, hide).replace(/(?<!\d|\d\.)(?:[01]?\d|2[0-3])\.[0-5]\d(?!\d|\.\d)/g, hide);
    const ok = (run, at) => {
      const d = run.replace(/\D/g, ''), g = run.match(/\d+/g), n = d.length;
      if (run[0] === '+' || /^(?:0|971)/.test(d)) return n >= 9 || g.some(x => x.length >= 7) || (g.length > 1 && g[g.length - 1].length === 4);
      if (/(?:aed|dhs?|dirhams?|usd|\$|fees?|price|cost|total|درهم|رسوم)[\s:.]*$/i.test(s.slice(Math.max(0, at - 14), at)) || /^\s*(?:aed|dhs?\b|dirhams?|درهم)/i.test(s.slice(at + run.length, at + run.length + 10))) return false;   // money
      if (g.some(x => x.length >= 7)) return true; if (n >= 10) return g.some(x => x.length >= 3) || g.every(x => x.length === 1);
      if (n === 9) return d[0] === '5' && (g.some(x => x.length >= 3) || g.every(x => x.length === 1));
      return /^(?:800|600|900)/.test(d) || (g.length > 1 && g[g.length - 1].length === 4 && g[g.length - 2].length === 3);
    };
    for (const m of u.matchAll(/[+(]{0,2}\d(?:[ \t\u00a0().\-\u2010-\u2015\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufe0f\u20e3]{0,4}\d){6,}/g)) if (ok(m[0], m.index)) out.push([m.index, m.index + m[0].length]);
    // written with commas, slashes, stars or over two lines: only when it starts like a phone number and has a group of 3 or more
    for (const m of u.matchAll(/(?<![\d\u00a7])(?:\+|00)?(?:971|0)(?:[ \t\u00a0().,;\u060c/_*\-]{0,4}(?:\r?\n[ \t]{0,4})?\d){7,10}(?!\d)/g)) { const n = m[0].replace(/\D/g, '').replace(/^00/, '').length; if (n >= 9 && n <= 12 && /\d{3}/.test(m[0])) out.push([m.index, m.index + m[0].length]); }
    // read out in ones or twos: "0 5 0, 1 2 3, 4 5 6 7", "+ 9 7 1, 5 0 ...", "05, 01, 23, 45, 67". Counting (1, 2, 3 ...) and lists of days (01, 08, 15, 22, 29) stay.
    for (const m of u.matchAll(/(?<![\d\u00a7]|\d[.:/])(?:\+[ \t]{0,3})?\d{1,3}(?:[ \t\u00a0.,;:\u060c()\-\u2010-\u2015]{1,5}\d{1,3}){4,40}(?![\d\u00a7]|[:/]\d)/g)) {
      const g = m[0].match(/\d+/g), d = g.join(''), n = d.length, ones = g.filter(x => x.length === 1).length >= g.length - 1;
      if (g.every((x, i) => !i || +x > +g[i - 1]) && new Set(m[0].match(/\D+/g)).size < 2 || /\d:\d/.test(m[0]) || /\d\.\d/.test(m[0]) && /[ ,]/.test(m[0]) || !(ones || g.every(x => x.length === 2))) continue;
      if (/^\+|^(?:00)?971/.test(m[0]) ? n >= 10 : /^0/.test(d) ? n >= 9 : ones && (/^5/.test(d) ? n === 9 : /^(?:800|600)/.test(d) ? n >= 7 && n <= 10 : /^\d(?: \d){2}, \d(?: \d){3}$/.test(m[0]))) out.push([m.index, m.index + m[0].length]);
    }
  }
  // said in words: "zero five zero one two three …"
  const w = 'zero|oh|one|two|three|four|five|six|seven|eight|nine|double|triple|plus|صفر|واحد|اثنين|اثنان|ثلاثة|أربعة|اربعة|خمسة|ستة|سبعة|ثمانية|تسعة|शून्य|एक|दो|तीन|चार|पांच|पाँच|छह|छः|सात|आठ|नौ|ایک|دو|تین|چار|پانچ|چھ|سات|آٹھ|نو|sero|isa|dalawa|tatlo|apat|lima|anim|pito|walo|siyam|പൂജ്യം|ഒന്ന്|രണ്ട്|മൂന്ന്|നാല്|അഞ്ച്|ആറ്|ഏഴ്|എട്ട്|ഒമ്പത്';
  add(new RegExp(`(?:(?<![\\p{L}\\p{M}\\p{N}])(?:${w}|\\d{1,4})(?![\\p{L}\\p{M}\\p{N}])[ \\t,.-]*){7,}`, 'giu'), x => (x.match(/\p{L}+/gu) || []).length >= 5);
  return out.sort((a, b) => a[0] - b[0]);
}
export function hidePhones(text, by = '[number hidden]', all = false) {
  const s = String(text ?? ''); let out = '', at = 0; for (const [a, b] of phoneSpots(s, all)) { if (b <= at) continue; out += s.slice(at, Math.max(a, at)) + (a < at ? '' : by); at = b; } return out + s.slice(at);
}
/** the same for everything inside a request. Ids stay whole; a photo or PDF is sent as it is (the app says so). */
export function hideDeep(v, key = '') {
  if (typeof v === 'string') {
    if (/^(?:occ|id|key|offer)$/.test(key) && /^(?=.*[a-z])[\w-]{1,40}(?:\|\d{4}-\d\d-\d\d)?$/i.test(v)) return v;
    if (key === 'result' && v[0] === '{') { try { return JSON.stringify(hideDeep(JSON.parse(v))); } catch (e) { /* cut short: hidden as plain text */ } }
    return hidePhones(v);
  }
  if (Array.isArray(v)) return v.map(x => hideDeep(x, key));
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'image' || k === 'pdf' ? x : hideDeep(x, k)]));
  return v;
}
