/* Himmapod: the opening video (3 seconds, from Jim). #intro is the first thing in body.html, dark blue, so nothing else shows before it.
   Only when the app is freshly opened: not when pages change, not on a reload within 30 minutes, not when the app comes back from WhatsApp or a map.
   Never when somebody needs the app at once: a locked phone, "Hey Himma", a reminder, a shared place, the emergency card, "I'm lost".
   With sound where the browser allows it, else silent. A tap or any key ends it at once. Without movement (nomove, reduced motion): the last picture for 0.8 s.
   It can never block the app: 0.7 s to start, and after 4 s it is gone in any case. */
Object.assign(STR.en, { inSkip: 'Skip the opening' });

const Intro = {
  FILM: '@@intro.mp4@@', STILL: '@@intro.webp@@', REST: 1800000,
  on: false, played: false, ended: 0, video: null, timers: [], brief: false,
  el: document.getElementById('intro'),
  mark() { try { sessionStorage.setItem('himma.intro', String(Date.now())); } catch (e) { } },
  /** a fresh opening? out = the app was left with a tap (a call, a map, WhatsApp) */
  fresh() {
    let q = null, was = 0, out = 0; try { q = new URL(performance.getEntriesByType('navigation')[0]?.name || location.href).searchParams; } catch (e) { }   // as it was opened: map.js has already taken a shared place out of the address
    if (q && q.get('intro') === '1') return true; if (navigator.webdriver) return false;
    if (q && ['share_title', 'share_text', 'share_url'].some(k => q.get(k))) return false;
    try { was = +sessionStorage.getItem('himma.intro') || 0; out = +localStorage.getItem('himma.out') || 0; localStorage.removeItem('himma.out'); } catch (e) { }
    const now = Date.now(); return now - was > this.REST && now - out > this.REST;
  },
  locked() { try { return !!(window.Lock && Lock.on) || !!(window.HimmaAndroid && HimmaAndroid.isLocked && HimmaAndroid.isLocked()); } catch (e) { return false; } },
  still() { return document.body.classList.contains('nomove') || matchMedia('(prefers-reduced-motion:reduce)').matches; },
  after(ms, fn) { this.timers.push(setTimeout(fn, ms)); },
  /** a file inside the page, as a small local address: every browser plays that */
  file(uri) { const [head, data] = uri.split(','), b = atob(data), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return URL.createObjectURL(new Blob([u], { type: head.slice(5).split(';')[0] })); },
  start() {
    const el = this.el; if (!el) return; const go = this.fresh() && !document.hidden && !this.locked() && !$('#ecard').classList.contains('show'); this.mark();
    if (!go) { this.stop(true); return; }
    this.on = true; this.after(4000, () => this.stop(true));   // whatever happens
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', t('inSkip')); b.onclick = e => { e.preventDefault(); e.stopPropagation(); this.stop(true); }; el.append(b); b.focus({ preventScroll: true });
    if (this.still()) { const i = new Image(); i.alt = ''; i.src = this.STILL; el.prepend(i); el.classList.add('play'); this.after(800, () => this.stop()); return; }
    this.film();
  },
  film() {
    const v = this.video = document.createElement('video'); v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.disableRemotePlayback = true; v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1; v.volume = .7;
    v.onplaying = () => { this.played = true; this.el.classList.add('play'); }; v.onended = () => this.stop(); v.onerror = () => this.stop(true);
    try { v.src = this.url = this.file(this.FILM); } catch (e) { this.stop(true); return; } this.el.prepend(v);
    const p = v.play(); if (p) p.catch(() => { if (!this.on) return; v.muted = true; const q = v.play(); if (q) q.catch(() => this.stop(true)); });   // no sound allowed before the first tap: silent
    this.after(700, () => { if (!this.played) this.stop(true); });
  },
  /** at once, or softly into the page */
  stop(now) {
    const el = this.el; if (!el) return; const was = this.on;
    if (was) { this.on = false; this.ended = Date.now(); this.timers.forEach(clearTimeout); this.timers = []; const v = this.video; if (v) { v.onplaying = v.onended = v.onerror = null; if (now) v.pause(); } }
    if (now) this.gone(); else { el.classList.add('out'); setTimeout(() => this.gone(), 420); }
    if (was) { if (!State.get()?.onboarded && Onboard.step === 0 && $('#obRoot .wldemo')) Welcome.start(); if (this.brief) { this.brief = false; setTimeout(() => Pro.autoSpeak(), 600); } }
  },
  gone() { const el = this.el; if (!el) return; this.el = null; el.remove(); if (this.video && this.url) { this.video.removeAttribute('src'); this.video.load(); } if (this.url) URL.revokeObjectURL(this.url); this.video = null; this.FILM = this.STILL = ''; },
};
{
  // the app needs the screen now
  const ends = (o, k) => { const f = o && o[k]; if (typeof f === 'function') o[k] = function () { if (Intro.on) Intro.stop(true); return f.apply(this, arguments); }; };
  ends(Pro, 'show'); ends(ECard, 'open'); ends(Lost, 'open'); ends(Speech, 'speak'); ends(UI, 'sheet'); ends(Act, 'open-ecard');
  if (window.Lock) { const s = Lock.set; Lock.set = function (on) { if (on && Intro.on) Intro.stop(true); return s.apply(this, arguments); }; }
  if (typeof HimmaNative !== 'undefined') ['onWake', 'onShared', 'onReminderOpen'].forEach(k => ends(HimmaNative, k));
  // the morning briefing waits for the end of the video, and the small opening sound of Ask stays away
  const a = Pro.autoSpeak; Pro.autoSpeak = function () { if (Intro.on) { Intro.brief = true; return; } return a.apply(this, arguments); };
  const c = Cue.hello; Cue.hello = function () { if (Intro.el || (Intro.played && Date.now() - Intro.ended < 3000)) return; return c.apply(this, arguments); };
  addEventListener('keydown', e => { if (!Intro.on || ['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return; e.preventDefault(); e.stopImmediatePropagation(); Intro.stop(true); }, true);
  // left with a tap: when Android has to open the page again, it is the same visit
  let tap = 0; addEventListener('click', () => { tap = Date.now(); }, true);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) return; if (Intro.on) Intro.stop(true); Intro.mark(); if (Date.now() - tap < 4000) try { localStorage.setItem('himma.out', String(Date.now())); } catch (e) { } });
  addEventListener('pagehide', () => Intro.mark());
  // after boot(): the settings are known. In the Android app a moment later: it first tells the page why it was opened.
  const run = () => { if (window.HimmaAndroid && document.readyState !== 'complete') addEventListener('load', () => setTimeout(() => Intro.start(), 90)); else Intro.start(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
}
