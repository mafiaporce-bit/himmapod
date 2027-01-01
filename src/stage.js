/* Himmapod: Himma moves like in a live talk (Ask page, by voice and by typing).
   Stage  = where the figure stands. Big in the middle while the person talks and while she works; when the answer comes she goes down
            (about 1 second, a soft landing) and stays small above the text box for the rest of the talk. Then hop() = one soft jump at a word.
   Rise   = the parts of a new answer come up from below, one after the other.
   Follow = the row or the sentence that she is reading is a little brighter. Not sure = no light.
   Only transform and opacity move, as ready-made animations of the browser: they stay smooth while the page is busy. The figure has one canvas.
   Motion off or reduced motion uses a short fade. In the calm layout the
   character can still glide and hop while the text and background stay put. */
const Stage = (() => {
  const root = () => $('#hmAgent'), hero = () => $('#hmAgent .hm-hero'), box = () => $('#hmAgent .hm-stage'), body = document.body;
  const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches || body.classList.contains('nomove');
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, u) => a + (b - a) * u;
  let now = '', anim = null, way = null, tall = 0, wide = 0, free = 0, hopAt = 0, side = 1;
  const at = { x: 0, y: 0, B: 300, k: 1, S: 0, top: 0 };   // the middle of the figure, the size of its box, how much smaller it is shown, the small size, the upper end of her place

  /** an answer is on the page, also when it is only the first sentence of it */
  const answered = () => Agent.busy && !!Flow.early || !!$('#chat .msg.bot:not([hidden]):not([role=status])');
  function want() {
    if (UI.tab !== 'ask' || !State.get()?.onboarded || Tour.isOpen() || body.classList.contains('phone-locked')) return '';
    return body.classList.contains('hm-front') ? 'front' : body.classList.contains('hm-chat') ? answered() ? 'small' : 'big' : '';
  }
  /** the keyboard of a phone makes the page much lower while someone types */
  function keyboard() {
    if (innerWidth !== wide) { wide = innerWidth; tall = 0; } const high = Math.min(innerHeight, visualViewport?.height || innerHeight); tall = Math.max(tall, high);
    return document.activeElement === $('#askInput') && high < tall * .78;
  }
  /** measures the free place between the top bar and the text box */
  function place(state) {
    const bar = $('#composer').getBoundingClientRect(), head = $('.topbar').getBoundingClientRect().height, room = bar.top - head, key = keyboard() || room < 190, w = bar.width || innerWidth;
    at.S = key ? 0 : Math.round(clamp(Math.min(room * .22, innerHeight * .145), 56, 128)); at.B = Math.round(Math.max(120, Math.min(w * .92, room * .62, 360)));
    at.x = Math.round(bar.left + w / 2); at.k = state === 'small' ? (at.S || 56) / at.B : 1;
    at.y = Math.round(state === 'small' ? bar.top + 2 - (at.S || 56) / 2 : head + room * .46); at.top = Math.round(bar.top - at.S - (at.S ? 4 : 0));
    const s = body.style; s.setProperty('--st-room', (at.S ? at.S + 4 : 0) + 'px'); s.setProperty('--st-size', at.B + 'px'); s.setProperty('--st-x', at.x + 'px'); s.setProperty('--st-half', at.S / 2 + 'px'); s.setProperty('--st-dock', Math.round(innerHeight - bar.top) + 'px'); s.setProperty('--st-say', Math.round(at.y + at.B * .40) + 'px');
    hero().style.transform = pose(at.x, at.y, at.k); body.classList.toggle('st-key', key);
  }
  const pose = (x, y, k, sx = 1, sy = 1) => `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) scale(${(k * sx).toFixed(4)},${(k * sy).toFixed(4)})`;
  function end() { if (anim) { const a = anim; anim = way = null; a.cancel(); } }

  /** from where she stood (before = her box on the screen) to her new place */
  function go(before, to) {
    end(); const el = to === 'front' ? box() : hero(); if (!el || !before || !before.width) return;
    if (HimmaFace.still()) { anim = el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 }); anim.onfinish = () => { anim = null; }; return; }
    const x0 = before.left + before.width / 2, y0 = before.top + before.height / 2, down = to === 'small', frames = [], N = 44; let ms = down ? 1900 : 620, k0, k1 = at.k;
    if (to === 'front') { const r = el.getBoundingClientRect(); k0 = before.width / r.width; const dx = x0 - r.left - r.width / 2, dy = y0 - r.top - r.height / 2; for (let i = 0; i <= N; i++) { const u = soft(i / N); frames.push({ transform: `translate(${(dx * (1 - u)).toFixed(1)}px,${(dy * (1 - u)).toFixed(1)}px) scale(${mix(k0, 1, u).toFixed(4)})` }); } }
    else {
      k0 = before.width / at.B;
      for (let i = 0; i <= N; i++) {   // the curve of the preview: 1.05 s down, then she swings a little and stands
        const t = i / N * ms / 1000, u = down ? soft(t / 1.05) : soft(i / N), land = down && t > .9 ? Math.exp(-(t - .9) * 4.2) * Math.sin((t - .9) * 13) * (1 - i / N) * 1.3 : 0;
        frames.push({ transform: pose(mix(x0, at.x, u), mix(y0, at.y, u) - land * 9, mix(k0, k1, u), 1 - land * .08, 1 + land * .08) });
      }
    }
    anim = el.animate(frames, { duration: ms, easing: 'linear' }); way = to === 'front' ? null : { k0, k1, ms: down ? 1050 : ms }; const a = anim; a.onfinish = () => { if (anim === a) { anim = way = null; } };
  }
  const soft = x => { x = clamp(x, 0, 1); return x < .5 ? 4 * x * x * x : 1 - (2 - 2 * x) ** 3 / 2; };

  /** looks what the page shows and moves her there. before = where she stood when the page began to change */
  function sync(before) {
    const to = want(), from = now, el = hero(); if (!el) return;
    body.classList.toggle('st-big', to === 'big'); body.classList.toggle('st-small', to === 'small');
    if (to === 'small' || to === 'big') place(to); else { el.style.transform = ''; body.classList.remove('st-key'); }
    if (to === 'front' && from && from !== 'front') scrollTo(0, 0);   // back to the first page: she is seen there from the start
    now = to; if (from && to && from !== to) go(before, to); else if (!to) end();
    say(to); if (to !== 'small') Cube.hold = false;
  }
  /** her question under the big figure, while she works on it. The chat itself has the same words for a screen reader. */
  function say(to) {
    let e = $('#stSay'); const me = to === 'big' ? $$('#chat .msg.me:not([hidden])').pop() : null, on = !!me; body.classList.toggle('st-wait', on);
    if (!e) { if (!on) return; e = document.createElement('div'); e.id = 'stSay'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = '<p dir="auto"></p><span></span>'; root().append(e); }
    if (on) { const p = e.firstChild; if (p.textContent !== me.textContent) p.textContent = me.textContent; e.lastChild.textContent = Agent.busy ? t('thinking') : ''; }
  }

  /* ---------- hooks for the drawing (himma-face.js) ---------- */
  Figure.span = (canvas, most) => {
    const w = canvas.clientWidth || canvas.width; if (now !== 'small' && now !== 'big' || canvas.parentElement !== box()) return w; if (!way || !anim) return w * at.k;
    return w * (most ? Math.max(way.k0, way.k1) : mix(way.k0, way.k1, soft((anim.currentTime || 0) / way.ms)));
  };
  /** one word = one soft jump. The next one starts when she stands again. */
  Figure.hop = canvas => {
    const t0 = performance.now(); if (HimmaFace.still() || Cube.on || t0 < hopAt || anim && now !== 'front') return; const ms = 430, big = now === 'small' ? 1 : .42, calm = Style.aurora, up = (calm ? 9 : 14) * big * (.8 + .2 * Math.random()), f = []; hopAt = t0 + ms - 12; side = -side;
    for (let i = 0; i <= 14; i++) { const k = i / 14, j = Math.sin(k * Math.PI), p = Math.max(0, 1 - k * 7) * Math.min(1, k * 14) + Math.max(0, (k - .86) * 7) * (k < 1 ? 1 : 0); f.push({ transform: calm ? `translateY(${(-up * j).toFixed(2)}%) scale(${(1 + .06 * j * big).toFixed(3)})` : `translateY(${(-up * j).toFixed(2)}%) rotate(${(side * 4.5 * j * big).toFixed(2)}deg) scale(${(1 + big * (.07 * p - .05 * j)).toFixed(3)},${(1 + big * (.07 * j - .09 * p)).toFixed(3)})` }); }
    canvas.animate(f, { duration: ms, easing: 'linear' }); me.hops++;
  };

  // Respect a phone switching to reduced motion even halfway through a glide.
  matchMedia('(prefers-reduced-motion:reduce)').addEventListener?.('change', event => {
    if (!event.matches) return;
    end();
    root()?.querySelector('.hm-orb')?.getAnimations?.().forEach(a => a.cancel());
  });
  const me = {
    sync, still, hops: 0, rect: () => box()?.getBoundingClientRect(),
    get state() { return now; }, get small() { return now === 'small'; }, get moving() { return !!anim; }, get top() { return at.top; }, get at() { return at; },
  };
  return me;
})();

/* ---------- the parts of a new answer come up, one after the other ---------- */
const Rise = (() => {
  let known = new WeakSet(), run = null, view = '', early = false, timer = 0; const LONG = 420;
  const learn = () => (State.get()?.chat || []).forEach(m => known.add(m));
  const flat = e => [...e.children].flatMap(c => c.matches('ol,ul,.choices') ? [...c.children] : [c]).filter(c => !c.hidden && c.textContent.trim());
  /** the page is drawn again and again while the parts come up: every new part goes on where the old one was */
  function show() {
    if (!run) return; const past = performance.now() - run.t0, still = Stage.still(), list = run.list().filter(Boolean), n = list.length, gap = still ? 0 : clampGap(n);
    list.forEach((e, i) => { if (i < run.skip) return; const delay = run.wait + Math.min(i - run.skip, 16) * gap - past; if (delay + LONG <= 0) return; e.animate(still ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: `translateY(${run.far}px)` }, { opacity: 1, transform: 'none' }], { duration: still ? 260 : LONG, delay, easing: 'cubic-bezier(.2,.75,.3,1)', fill: 'backwards' }); });
    run.end = run.wait + Math.min(Math.max(0, n - run.skip), 16) * gap + LONG;
  }
  const clampGap = n => Math.max(40, Math.min(90, 740 / Math.max(1, n)));
  /** the cube stays a cube until the list stands */
  function hold() { clearTimeout(timer); if (!Cube.on) return; Cube.hold = true; const look = () => { if (Agent.busy || run && performance.now() - run.t0 < run.end * .8) { timer = setTimeout(look, 90); return; } Cube.hold = false; }; look(); }
  function start(list, o) { run = { t0: performance.now(), wait: 0, skip: 0, far: 30, end: 0, list, ...o }; hold(); }
  return {
    learn, get on() { return !!run && performance.now() - run.t0 < run.end; }, get run() { return run; },
    /** after every drawing of the Ask page. came = she is just going down */
    look(came) {
      if (UI.tab !== 'ask') { run = null; return; }
      const chat = State.get().chat, m = chat[chat.length - 1], last = () => [...$$('#chat .msg.bot:not([hidden])')].pop(), mine = () => came ? [...$$('#chat .msg.me:not([hidden])')].pop() : null;
      if (Stage.small) {
        if (Agent.busy && Flow.early) { if (!early) { early = true; start(() => [mine(), last()], { wait: came ? 260 : 0, far: came ? 56 : 30 }); } }
        else if (m && m.role !== 'me' && !known.has(m) && !Agent.busy) { start(() => { const b = last(); return b ? [mine(), b, ...flat(b)] : []; }, { wait: came ? 260 : 0, far: came ? 56 : 30, skip: early ? 3 : 0 }); early = false; }
        if (!Agent.busy) { learn(); early = false; }
      } else early = false;
      const step = Stage.state === 'front' && Task.step ? Task.step + '|' + Task.id : ''; if (step !== view) { view = step; if (step) start(() => $$('#gtView :is(.gtopt,.gtfx,.gtsum,.gtq,.gtyn,.gtlk,.gttwo)'), { far: 22 }); else if (Stage.state === 'front') run = null; }
      show();
    },
    clear() { run = null; early = false; view = ''; clearTimeout(timer); Cube.hold = false; learn(); },
  };
})();

/* ---------- the row she is reading ----------
   The voice tells where it is: the place in the text (a browser, the Android app), or how much of a recording has played (Natural, Recorded).
   Without both it is worked out from the length of the text. The spoken words are compared with the words of the rows, so a row that is
   not read (a medicine: "It is on the screen") gets no light. */
const Follow = (() => {
  const RE = /[\p{L}\p{M}\p{N}]+/gu, cut = s => [...String(s).matchAll(RE)].map(m => ({ w: m[0].toLowerCase().normalize('NFC'), i: m.index }));
  let parts = [], seq = [], place = 0, run = -1, text = '', words = [], own = [], t0 = 0, rate = 1, told = false, timer = 0, el = null, hands = false, off = 0;
  const bubble = () => { if (!Stage.small) return null; const r = Speech.reply, i = r ? State.get().chat.indexOf(r) : -1; return i >= 0 ? $('#reply-' + i)?.closest('.msg') : r ? null : [...$$('#chat .msg.bot:not([hidden])')].pop(); };
  /** every sentence of the text gets its own span: the words stay the same */
  function dress(b) {
    const s = b.querySelector(':scope>span[id],:scope[role=status]>span:first-child'); if (!s || s.children.length || s.matches('.typing')) return;
    const list = s.textContent.match(/[^.!?؟…]+[.!?؟…]*\s*/g); if (!list || list.join('') !== s.textContent) return; s.innerHTML = list.map(x => `<span class="st-s">${h(x)}</span>`).join('');
  }
  function read() {
    const b = bubble(), old = parts.length; if (b) dress(b);
    parts = b ? [...b.querySelectorAll('.st-s,.msgsteps li,.msgq,.msask p,.df .tx')] : Stage.state === 'front' && Task.step ? [...$$('#gtView :is(.gtopt,.gtfx,.gtst li,.gtsum,.gtq)')] : [];
    seq = parts.flatMap((e, p) => cut(e.textContent).map(x => ({ w: x.w, p }))); if (parts.length !== old) { place = 0; map(); }
  }
  /** which row does each spoken word belong to? -1 = no row */
  function map() {
    own = words.map(() => -1); let j = -1; const same = (a, b) => words[a] && seq[b] && words[a].w === seq[b].w, two = (a, b) => same(a, b) && (same(a + 1, b + 1) || a + 1 >= words.length || b + 1 >= seq.length);
    for (let a = 0; a < Math.min(4, words.length) && j < 0; a++) for (const from of [place, 0]) { for (let b = from; b < seq.length; b++) if (two(a, b)) { j = b; break; } if (j >= 0) break; }
    if (j < 0) return;
    for (let a = 0; a < words.length; a++) for (let b = j; b < Math.min(seq.length, j + 14); b++) if (b - j < 2 ? same(a, b) : two(a, b)) { own[a] = seq[b].p; j = b + 1; break; }
    place = Math.max(place, j);
  }
  function light(e) {
    if (e === el && (!e || e.isConnected)) return; el?.classList.remove('st-read'); el = e || null; if (!el) return; el.classList.add('st-read');
    if (hands || !Stage.small) return;   // she reads on below: the page goes along, until the person scrolls
    const own = el.getBoundingClientRect(), more = el.matches('.msgq') && el.closest('.msg')?.getBoundingClientRect(), r = more ? { top: own.top, bottom: more.bottom, height: more.bottom - own.top } : own, top = $('.topbar').getBoundingClientRect().bottom + 8, low = Stage.top - 34; if (r.bottom > low || r.top < top) scrollBy({ top: r.top < top || r.height > low - top ? r.top - top - 6 : Math.min(r.bottom - low + (more ? 6 : 60), r.top - top - 6), behavior: Stage.still() ? 'instant' : 'smooth' });
  }
  function word(index) {
    if (!parts.length || parts.some(e => !e.isConnected)) read(); let a = words.findIndex(x => x.i > index); a = (a < 0 ? words.length : a) - 1; if (a < 0) a = 0;
    let p = -1; for (const d of [0, -1, 1, -2, 2]) if (own[a + d] >= 0) { p = own[a + d]; break; } light(p < 0 ? null : parts[p]);
  }
  function tick() {
    if (!Speech.voicing || !text) return; if (told) return; const a = Speech.audio, past = (performance.now() - t0) / 1000;
    if (Natural.playing && a && a.duration > 0 && isFinite(a.duration)) { word(a.currentTime / a.duration * text.length); return; }
    const pos = past * 14.5 * rate; if (pos > text.length * 1.35) light(null); else word(Math.min(pos, text.length - 1));
  }
  function stop() { clearInterval(timer); timer = 0; text = ''; light(null); }
  return {
    get el() { return el; }, stop,
    cue(kind, say, index, r) {
      if (kind === 'end') { clearTimeout(off); off = setTimeout(() => { if (!Speech.voicing) stop(); }, 260); return; }
      if (UI.tab !== 'ask' || Mic.active) return; clearTimeout(off);
      if (run !== Speech.run) { run = Speech.run; place = 0; parts = []; hands = false; told = false; }
      if (kind === 'start' || say && say !== text) { text = String(say || ''); words = cut(text); t0 = performance.now(); rate = r || 1; told = false; read(); map(); if (!timer) timer = setInterval(tick, 120); }
      if (kind === 'boundary') { told = true; word(index); } else word(index || 0);
    },
    /** the page was drawn again */
    again() { if (Speech.voicing && text) { parts = []; if (!told) tick(); else if (el) { const old = el.textContent; el = null; read(); light(parts.find(e => e.textContent === old)); } } },
    mine() { hands = true; },
  };
})();

/* ---------- hooks ---------- */
{ const r = Himma.render; Himma.render = function () { const b = Stage.rect(), was = Stage.state, x = r.apply(this, arguments); Stage.sync(b); Rise.look(was && was !== 'small' && Stage.small); Follow.again(); return x; }; }
{ const g = UI.go; UI.go = function (tab) { Rise.clear(); if (tab !== 'ask') Follow.stop(); const x = g.apply(this, arguments); Stage.sync(); return x; }; }
{ const c = HimmaFace.cue; HimmaFace.cue = function (kind, text, index, rate) { const x = c.apply(this, arguments); Follow.cue(kind, text, index, rate); return x; }; }
{ const l = Mic.listen; Mic.listen = function () { const x = l.apply(this, arguments); if (this.active) { Follow.stop(); Cube.hold = false; } return x; }; }
{ // her words stand under the big figure, and above the small one
  const m = Live.move; Live.move = function () { if (this.host || !this.el || UI.tab !== 'ask' || Stage.state !== 'small' && Stage.state !== 'big') return m.apply(this, arguments); const a = Stage.at, high = this.el.offsetHeight; this.el.style.top = Math.round(Stage.small ? Math.max(70, a.top - high - 6) : Math.min(a.top + a.S - high - 8, a.y + a.B * .42)) + 'px'; };
}
['wheel', 'touchmove'].forEach(k => addEventListener(k, () => Follow.mine(), { passive: true }));
addEventListener('keydown', e => { if (/^(Arrow|Page|Home|End)/.test(e.key)) Follow.mine(); });
{ let f = 0; const again = () => { cancelAnimationFrame(f); f = requestAnimationFrame(() => { if (UI.tab === 'ask' && !Stage.moving) Stage.sync(); }); };
  addEventListener('resize', again); window.visualViewport?.addEventListener('resize', again); $('#askInput').addEventListener('focus', again); $('#askInput').addEventListener('blur', again);
  if (typeof ResizeObserver !== 'undefined') { const o = new ResizeObserver(again); o.observe($('#composer')); o.observe($('.topbar')); } }
Rise.learn(); Stage.sync();
