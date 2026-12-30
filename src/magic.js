/* Himmapod — the small magic when something is saved ("Save place").
   A soft golden light goes once around the button. Then little stars leave it, spread, float up into the sky and fade: about 2 seconds.
   Magic.save(button) is all a page needs: call it before the page is drawn again. It finds the button again by its data-… names.
   Nothing flashes: one light, one slow fade. No movement at all with "moving pictures" off or the phone's reduced motion: then only the button changes.
   The canvas takes no taps, is hidden from screen readers, and is removed when the last star is gone.
   How the button looks and what is "saved" is in Places (part2.js: saveBtn, saved, sync). */
Object.entries({
  en: ['Saved', 'Saved: {place}. Open it.'],
  ar: ['محفوظ', 'محفوظ: {place}. افتحه.'],
  ur: ['محفوظ ہے', 'محفوظ ہے: {place}۔ کھولیں۔'],
  hi: ['सेव हो गया', 'सेव हो गया: {place}। खोलें।'],
  tl: ['Naka-save na', 'Naka-save na: {place}. Buksan.'],
  ml: ['സേവ് ചെയ്തു', 'സേവ് ചെയ്തു: {place}. തുറക്കൂ.'],
}).forEach(([l, x]) => Object.assign(STR[l], { plSavedB: x[0], plOpenB: x[1] }));
Object.entries({   // these four had only the English words on a place card
  ur: ['جگہ محفوظ کریں', 'جگہ محفوظ ہو گئی', 'نقشے میں کھولیں', 'جانے کا منصوبہ بنائیں', 'میری جگہوں میں محفوظ کریں'],
  hi: ['जगह सेव करें', 'जगह सेव हो गई', 'मैप में खोलें', 'जाने की योजना बनाएँ', 'मेरी जगहों में सेव करें'],
  tl: ['I-save ang lugar', 'Na-save ang lugar', 'Buksan sa Maps', 'Planuhin ang pagbisita', 'I-save sa mga lugar ko'],
  ml: ['സ്ഥലം സേവ് ചെയ്യൂ', 'സ്ഥലം സേവ് ചെയ്തു', 'മാപ്പിൽ തുറക്കൂ', 'യാത്ര പ്ലാൻ ചെയ്യൂ', 'എന്റെ സ്ഥലങ്ങളിൽ സേവ് ചെയ്യൂ'],
}).forEach(([l, x]) => ['savePlace', 'placeSaved', 'openMaps', 'planVisitAi', 'cmSaveMine'].forEach((k, i) => { STR[l][k] ??= x[i]; }));

const Magic = (() => {
  const RING = .8, END = 2.15, MANY = 40;
  // gold like Himma's star (most of them), then the blue, pink and green of her balls; darker ones for a white page
  const DARK = ['255,211,92', '255,190,84', '120,226,255', '255,150,170', '150,240,180'], LIGHT = ['214,140,0', '196,112,0', '0,122,184', '206,54,98', '0,136,84'];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)'), sprites = {}; let runs = [], cv = null, frame = 0;
  const still = () => reduced.matches || document.body.classList.contains('nomove'), ease = x => x < .5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2, soft = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

  /** one small picture for each colour and shape: a round star like Himma, or a thin star like the ones in the sky */
  function sprite(rgb, thin) {
    const k = rgb + thin; if (sprites[k]) return sprites[k]; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.translate(32, 32);
    const halo = g.createRadialGradient(0, 0, 2, 0, 0, 31); halo.addColorStop(0, `rgba(${rgb},.5)`); halo.addColorStop(.5, `rgba(${rgb},.14)`); halo.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = halo; g.fillRect(-32, -32, 64, 64);
    const n = thin ? 4 : 5, far = thin ? 21 : 15, near = thin ? 4 : 8.2; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, d = i % 2 ? near : far; g.lineTo(Math.cos(a) * d, Math.sin(a) * d); } g.closePath();
    g.lineJoin = 'round'; g.lineWidth = thin ? 1.5 : 5; g.fillStyle = g.strokeStyle = `rgb(${rgb})`; g.stroke(); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(0, thin ? 0 : -1, thin ? 3 : 4.5, 0, 6.2832); g.fill(); return sprites[k] = c;
  }
  /** a point on the rounded edge, 0 to 1 around it, and the way out */
  function edge(b, at) {
    const o = 2, w = b.w + o * 2, H = b.h + o * 2, r = Math.min(b.r + o, w / 2, H / 2), a = w - 2 * r, c = H - 2 * r, q = Math.PI * r / 2; let s = (at - Math.floor(at)) * (2 * (a + c) + 4 * q), x, y, n;
    const turn = (cx, cy, from) => { n = from + s / r; x = cx + Math.cos(n) * r; y = cy + Math.sin(n) * r; };
    if (s < a) { x = r + s; y = 0; n = -Math.PI / 2; } else if ((s -= a) < q) turn(w - r, r, -Math.PI / 2); else if ((s -= q) < c) { x = w; y = r + s; n = 0; } else if ((s -= c) < q) turn(w - r, H - r, 0);
    else if ((s -= q) < a) { x = w - r - s; y = H; n = Math.PI / 2; } else if ((s -= a) < q) turn(r, H - r, Math.PI / 2); else if ((s -= q) < c) { x = 0; y = H - r - s; n = Math.PI; } else { s = Math.min(s - c, q); turn(r, r, Math.PI); }
    return { x: b.x - o + (b.flip ? w - x : x), y: b.y - o + y, nx: Math.cos(n) * (b.flip ? -1 : 1), ny: Math.sin(n) };
  }
  function measure(el) { const r = el.getBoundingClientRect(); return r.width && r.height ? { x: r.left, y: r.top, w: r.width, h: r.height, r: parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, flip: document.documentElement.dir === 'rtl' } : null; }
  /** the same button after the page was drawn again */
  function again(run) { if (!run.el.isConnected) { const n = run.sel && document.querySelector(run.sel); if (!n) return; run.el = n; } const b = measure(run.el); if (b) run.box = b; }

  function light(g, run, t) {
    const b = run.box, head = ease(Math.min(1, t / RING)), gold = run.colors[0], fade = 1 - soft((t - RING) / .6); if (fade <= 0) return;
    const part = (from, to, width, alpha) => { const n = Math.max(1, Math.ceil((to - from) * 260)); g.lineWidth = width; g.strokeStyle = `rgba(${gold},${alpha})`; g.beginPath(); for (let i = 0; i <= n; i++) { const p = edge(b, from + (to - from) * i / n * .9999); g.lineTo(p.x, p.y); } g.stroke(); };
    g.lineCap = 'butt'; g.lineJoin = 'round'; if (head > .004) part(0, head, 1.6, .5 * fade);   // the edge stays warm behind the light, and cools slowly
    const tail = Math.min(head, .34) * fade, N = 18; if (tail > .01) for (let i = 0; i < N; i++) { const a = ((i + 1) / N) ** 2 * fade, from = head - tail + tail * i / N, to = from + tail / N + .001; part(from, Math.min(head, to), 8, .2 * a); part(from, Math.min(head, to), 2.8, .9 * a); }
    const p = edge(b, head * .9999), s = 17; g.globalAlpha = fade * Math.min(1, t / .15); g.drawImage(sprite(gold, true), p.x - s, p.y - s, s * 2, s * 2); g.globalAlpha = 1;
  }
  function star(g, run, s, t) {
    const u = (t - s.born) / s.life; if (u < 0 || u >= 1) return; if (!s.from) s.from = edge(run.box, s.at);
    const f = s.from, up = u * u * .5 + u * .5, out = s.out * (1 - (1 - Math.min(1, u * 2.2)) ** 2), a = Math.min(1, u / .1) * (1 - soft((u - .66) / .34)), z = s.size * (.55 + .45 * Math.min(1, u / .16)) * (1 - .35 * u) * (1 + .14 * Math.sin(t * 9 + s.turn));   // twinkling is a small change of size, 1.4 times a second: never on and off
    const x = f.x + f.nx * out + s.side * u + Math.sin(u * 5 + s.turn) * 7 * u, y = f.y + f.ny * out * .7 - s.rise * up; g.globalAlpha = a;
    if (s.dot) { g.fillStyle = `rgb(${run.colors[s.c]})`; g.beginPath(); g.arc(x, y, z * .16, 0, 6.2832); g.fill(); } else { g.save(); g.translate(x, y); g.rotate(s.thin ? 0 : Math.sin(u * 4 + s.turn) * .5); g.drawImage(sprite(run.colors[s.c], s.thin), -z, -z, z * 2, z * 2); g.restore(); }
  }
  function clear() { if (frame) cancelAnimationFrame(frame); frame = 0; runs = []; cv?.remove(); cv = null; }
  function step(now) {
    frame = 0; if (!cv) return; const r = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight; if (cv.width !== Math.round(W * r) || cv.height !== Math.round(H * r)) { cv.width = Math.round(W * r); cv.height = Math.round(H * r); }
    const g = cv.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H);
    runs = runs.filter(run => { run.start ??= now; return now - run.start < END * 1000; });
    for (const run of runs) { const t = Math.max(0, (now - run.start) / 1000); if (t < RING + .6) { again(run); light(g, run, t); } run.stars.forEach(s => star(g, run, s, t)); g.globalAlpha = 1; }
    if (runs.length) frame = requestAnimationFrame(step); else clear();
  }
  /** true when the magic starts, false when only the button changes */
  function save(el) {
    if (!el || still() || document.hidden) return false; const box = measure(el); if (!box || box.y > innerHeight || box.y + box.h < 0) return false;
    const ink = (getComputedStyle(el.closest('.pcard,.cmcard') || el).color.match(/[\d.]+/g) || []).map(Number), dark = ink[0] * .21 + ink[1] * .72 + ink[2] * .07 > 128, few = runs.length > 0;
    const sel = el.dataset.act ? Object.entries(el.dataset).map(([k, v]) => `[data-${k.replace(/[A-Z]/g, x => '-' + x.toLowerCase())}="${CSS.escape(v)}"]`).join('') : '', R = Math.random, n = few ? 16 : MANY, stars = [];
    for (let i = 0; i < n; i++) {
      const k = (i + R() * .6) / n, born = .1 + (RING - .1) * k, at = ease(born / RING), c = i % 8 === 2 ? 2 : i % 8 === 4 ? 3 : i % 8 === 6 ? 4 : i % 2, dot = i % 4 === 3;
      stars.push({ born, at, life: (END - born) * (.78 + R() * .2), c: dot ? i % 2 : c, dot, thin: i % 5 === 1, size: 9 + R() * 8, out: 10 + R() * 26, side: (R() - .5) * 150, rise: Math.max(150, Math.min(640, box.y * (.6 + R() * .6))), turn: R() * 6.28 });
    }
    runs = runs.slice(-2); runs.push({ el, sel, box, stars, colors: dark ? DARK : LIGHT });
    if (!cv) { cv = document.createElement('canvas'); cv.className = 'magic'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv); }
    if (!frame) frame = requestAnimationFrame(step); return true;
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) clear(); });
  return { save, clear, get on() { return !!cv; } };
})();

/* a place that was deleted or saved somewhere else: the buttons that are still on the page (also on the shared map) follow */
{ const r = UI.render; UI.render = function () { const x = r.apply(this, arguments); Places.sync(); return x; }; }
