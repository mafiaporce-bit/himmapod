/* Himmapod: the cube while Himma is really working.
   When a job or an answer takes longer than 0.9 s, her figure turns softly into a cube of 27 small blocks, and back when she is ready.
   Star style: a colourful cube with fine dots. Aurora style: a cube of light. It mixes and solves itself without end, one turn after the other, and slowly changes its angle.
   The answer never waits for it: at the end the colours slide into order while the cube is already going away.
   Not for short answers. With "moving pictures" off: a cube that stands still. Slow phones get fewer dots, a smaller picture and 30 pictures a second.
   It draws on Himma's own canvas (Figure in himma-face.js), so it works only while that canvas can be seen. */
STR.en.thinking = 'Working it out…';
const Cube = (() => {
  const WAIT = 900, TURN = .46, STAR = [[255, 206, 104], [255, 142, 182], [104, 208, 255]], GLOW = [[110, 240, 225], [120, 165, 255], [215, 135, 255]], DEEP = [[0, 150, 165], [38, 92, 226], [142, 58, 214]];
  const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (x * 6 - 15) + 10); }, mul = (A, B) => { const o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[j + 3] + A[i * 3 + 2] * B[j + 6]; return o; };
  const spin = (a, t) => { const s = Math.sin(t), c = Math.cos(t); return a === 0 ? [1, 0, 0, 0, c, -s, 0, s, c] : a === 1 ? [c, 0, s, 0, 1, 0, -s, 0, c] : [c, -s, 0, s, c, 0, 0, 0, 1]; }, by = (M, x, y, z) => [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z];

  /* ---------- the 27 blocks and their turns: [axis, layer, way] ---------- */
  let blocks, plan, move, at, clock, run = 0;
  const turn = ([a, l, w]) => { const M = spin(a, w * Math.PI / 2).map(Math.round); for (const b of blocks) if (b.p[a] === l) { b.p = by(M, ...b.p).map(Math.round); b.m = mul(M, b.m).map(Math.round); } };
  function mix() { const o = []; for (let i = 0, last = -1; i < 13; i++) { let a = Math.floor(Math.random() * 3); if (a === last) a = (a + 1) % 3; last = a; o.push([a, Math.random() < .5 ? 1 : -1, Math.random() < .5 ? 1 : -1]); } return o; }
  const undo = l => [...l].reverse().map(([a, b, c]) => [a, b, -c]);
  function start() { blocks = []; for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) blocks.push({ p: [x, y, z], m: [1, 0, 0, 0, 1, 0, 0, 0, 1], c: y + 1 }); const m = mix(); m.forEach(turn); plan = undo(m); move = null; at = clock = 0; }
  function step(dt) {
    clock += dt; at += dt / TURN; if (!move) move = plan.shift(); while (at >= 1) { at -= 1; turn(move); if (!plan.length) { const m = mix(); plan = [...m, ...undo(m)]; } move = plan.shift(); }
  }

  /* ---------- one side of a block, drawn once and then only placed ---------- */
  const faces = {};
  const TONES = 12;   // the light on a side: 12 steps, each ready as a picture, so a side is only one copy
  function face(i, lit, dots, px) {
    const k = i + '|' + lit + '|' + dots + '|' + px; if (faces[k]) return faces[k]; const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = px; const r = px * .082, box = () => { g.beginPath(); g.moveTo(r, 0); g.arcTo(px, 0, px, px, r); g.arcTo(px, px, 0, px, r); g.arcTo(0, px, 0, 0, r); g.arcTo(0, 0, px, 0, r); g.closePath(); };
    box();     const col = STAR[i], tone = (m, b) => `rgb(${col.map(x => Math.min(255, (x * m + b) * (.55 + .45 * lit / (TONES - 1))) | 0)})`, l = g.createLinearGradient(0, 0, px, px); l.addColorStop(0, tone(.9, 14)); l.addColorStop(1, tone(.74, 6)); g.fillStyle = l; g.fill(); g.save(); g.clip();
    let seed = 11 + i; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; for (let x = 0; x < dots; x++) for (let y = 0; y < dots; y++) { g.fillStyle = tone(1.02 + .3 * rnd(), 12 + 26 * rnd()); g.beginPath(); g.arc((x + .5 + (rnd() - .5) * .5) / dots * px, (y + .5 + (rnd() - .5) * .5) / dots * px, px * .29 / dots, 0, 6.2832); g.fill(); }
    g.restore(); return faces[k] = c;
  }

  /** every side that can be seen, from the back to the front: use(put, block, way it looks, its corners) */
  function sides(c, list, to, use) {
    const base = c.getTransform(), h = .43, EYE = 13;
    for (const { b, M, o } of list) for (let a = 0; a < 3; a++) {
      const X = [M[a], M[3 + a], M[6 + a]], facing = s => s * (-X[0] * (o[0] + s * h * X[0]) - X[1] * (o[1] + s * h * X[1]) + X[2] * (EYE - o[2] - s * h * X[2])) > .05, s = facing(1) ? 1 : facing(-1) ? -1 : 0; if (!s) continue;
      const e = (a + 1) % 3, f = (a + 2) % 3, n = [s * X[0], s * X[1], s * X[2]], q = [o[0] + h * n[0], o[1] + h * n[1], o[2] + h * n[2]], at = (x, y) => to(q[0] + h * (x * M[e] + y * M[f]), q[1] + h * (x * M[3 + e] + y * M[3 + f]), q[2] + h * (x * M[6 + e] + y * M[6 + f])), A = at(-1, -1), B = at(1, -1), D = at(-1, 1);
      use((pic, px) => { c.setTransform(base); c.transform((B[0] - A[0]) / px, (B[1] - A[1]) / px, (D[0] - A[0]) / px, (D[1] - A[1]) / px, A[0], A[1]); c.drawImage(pic, 0, 0); }, b, n, at, o);
    }
    c.setTransform(base);
  }

  /** level 0 fine, 1 and 2 fewer dots and smaller pictures of the sides. order 0-1: the colours slide into order. */
  function draw(c, W, size, { level = 0, order = 0, light = false, glow = false } = {}) {
    const u = W / 2, EYE = 13, sc = u * size, cam = mul(mul(spin(2, .16 * Math.sin(clock * .7)), spin(0, .52 + .3 * Math.sin(clock * .9))), spin(1, .6 + clock * .8)), part = move ? spin(move[0], move[2] * Math.PI / 2 * ease(at)) : null, list = [], SP = 1.2;
    for (const b of blocks) { const t = part && b.p[move[0]] === move[1], M = t ? mul(cam, part) : cam, o = by(M, b.p[0] * SP, b.p[1] * SP, b.p[2] * SP); list.push({ b, M: glow ? M : mul(M, b.m), o }); }
    list.sort((x, y) => x.o[2] - y.o[2]); const to = (x, y, z) => { const k = sc * EYE / (EYE - z); return [x * k, y * k]; };
    c.save(); c.translate(u, u); if (glow) shine(c, list, sc, to, light, order, level); else {
      const px = [80, 64, 40][level], dots = [17, 15, 13][level], al = c.globalAlpha;
      sides(c, list, to, (put, b, n) => {
        const lit = Math.round(Math.min(1, (light ? .25 : .1) + .95 * Math.max(0, n[2] * .75 - n[1] * .55 - n[0] * .18)) * (TONES - 1)), best = b.p[1] + 1; put(face(b.c, lit, dots, px), px);
        if (order > .01 && best !== b.c) { c.globalAlpha = al * order; put(face(best, lit, dots, px), px); c.globalAlpha = al; }
      });
    }
    c.restore();
  }
  function glass(i, light, px) {
    const k = 'g' + i + light + px; if (faces[k]) return faces[k]; const c = document.createElement('canvas'), g = c.getContext('2d'), col = (light ? DEEP : GLOW)[i], e = light ? col : col.map(x => Math.min(255, x + 75)), m = px * .06, z = px - 2 * m; c.width = c.height = px;
    const l = g.createLinearGradient(0, 0, px, px); l.addColorStop(0, `rgba(${col},.44)`); l.addColorStop(1, `rgba(${col},${light ? .2 : .1})`); g.fillStyle = l; g.fillRect(m, m, z, z); g.lineJoin = 'round';
    g.strokeStyle = `rgba(${col},.24)`; g.lineWidth = m * 1.9; g.strokeRect(m, m, z, z); g.strokeStyle = `rgba(${e},.96)`; g.lineWidth = px * .038; g.strokeRect(m, m, z, z);
    g.fillStyle = light ? `rgb(${col})` : '#fff'; for (const x of [m, px - m]) for (const y of [m, px - m]) { g.beginPath(); g.arc(x, y, px * .03, 0, 6.2832); g.fill(); } return faces[k] = c;
  }
  /** the cube of light: every side is glass, every edge a line of light. On a light page the colours are deeper, so the lines stay clear. */
  function shine(c, list, sc, to, light, order, level) {
    const C = light ? DEEP : GLOW, g = c.createRadialGradient(0, 0, 0, 0, 0, sc * 1.7), stops = light ? [[0, '255,255,255', 1], [.32, '214,236,255', .7], [.7, '150,170,255', .2], [1, '160,150,255', 0]] : [[0, '235,250,255', .95], [.18, '150,215,255', .5], [.65, '100,140,255', .14], [1, '90,100,255', 0]];
    for (const [o, k, a] of stops) g.addColorStop(o, `rgba(${k},${a})`); if (!light) c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.beginPath(); c.arc(0, 0, sc * 1.7, 0, 6.2832); c.fill(); c.lineJoin = 'round';
    const al = c.globalAlpha, px = [88, 64, 44][level], lines = [], K = [[-.88, -.88], [.88, -.88], [.88, .88], [-.88, .88]]; let done = null;
    sides(c, list, to, (put, b, n, at, o) => {
      const dp = Math.max(0, Math.min(1, (o[2] + 2.6) / 5.2)), best = b.p[1] + 1, more = best !== b.c && order > .01; c.globalAlpha = al * (.3 + .7 * dp) * (more ? 1 - order : 1); put(glass(b.c, light, px), px); if (more) { c.globalAlpha = al * (.3 + .7 * dp) * order; put(glass(best, light, px), px); }
      if (done === b) return; done = b; const v = ((clock * .9 + (b.p[0] * 3 + b.p[1] * 5 + b.p[2] * 7 + 30) * .137) % 1) * 4, i = v | 0, w = v - i, m = K[i], k = K[(i + 1) % 4], tail = Math.max(0, w - .3); lines.push(...at(m[0] + (k[0] - m[0]) * tail, m[1] + (k[1] - m[1]) * tail), ...at(m[0] + (k[0] - m[0]) * w, m[1] + (k[1] - m[1]) * w));   // a light runs along the edges
    }); c.globalAlpha = al;
    c.beginPath(); for (let i = 0; i < lines.length; i += 4) { c.moveTo(lines[i], lines[i + 1]); c.lineTo(lines[i + 2], lines[i + 3]); } c.lineCap = 'round'; c.strokeStyle = light ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.8)'; c.lineWidth = Math.max(1.4, sc * .05); c.stroke();
  }

  /* ---------- when it comes and goes ---------- */
  let since = 0, off = 0, p = 0, last = 0, level = 0, slow = 0, timer = 0;
  const working = () => !!(Agent.busy || UI.tab === 'ask' && Task.busy() || window.Hands?.thinking);
  const due = now => { if (working()) { since ||= now; off = 0; } else if (since && now - (off ||= now) > 120) since = off = 0; return !!since && now - since > WAIT; };
  const watch = () => { clearTimeout(timer); timer = setTimeout(() => { const on = due(performance.now()); if (on !== document.body.classList.contains('cube-on')) document.body.classList.toggle('cube-on', on); if (since || on) watch(); }, 160); };   // a page where nothing moves is drawn again only when the class of the body changes
  const before = Figure.draw;
  Figure.draw = function (canvas, v, share, mode, still) {
    const now = performance.now(), long = due(now), on = long && (mode === 'thinking' || mode === 'speaking' && p > 0) || me.hold && p > 0 && mode !== 'listening', dt = Math.min(.1, Math.max(0, (now - last) / 1000)); last = now;
    if (still) { p = on ? 1 : 0; if (mode === 'thinking' || since) watch(); if (on && !run) { start(); run = 1; clock = .3; } } else p = on ? Math.min(1, p + dt / .8) : Math.max(0, p - dt / .7);
    const shown = p > 0; if (shown !== document.body.classList.contains('cube-on') && !still) document.body.classList.toggle('cube-on', shown);
    if (!shown) { run = 0; before(canvas, v, share, mode, still); return; }
    if (!run) { start(); run = 1; } if (!still) step(dt);
    const lv = Math.max(level, share < .3 ? 2 : share < .6 ? 1 : 0), aurora = Style.aurora, e = ease(p), a = Math.min(1, e * 1.25), gone = 1 - ease(p * 1.25), c = canvas.getContext('2d'), t0 = performance.now();
    if (lv) { const w = Math.max(96, Math.round(Figure.span(canvas, true) * Math.min(lv > 1 ? 1 : 1.25, devicePixelRatio || 1) / 8) * 8); if (canvas.width !== w) canvas.width = canvas.height = w; } else Figure.size(canvas, false);
    const W = canvas.width; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, W);
    if (gone > .01) { const z = .45 + .55 * gone; c.save(); c.translate(W / 2, W / 2); c.scale(z, z); c.translate(-W / 2, -W / 2); Figure.paint(canvas, v, share); c.restore(); c.save(); c.globalCompositeOperation = 'destination-in'; c.fillStyle = `rgba(0,0,0,${gone.toFixed(3)})`; c.fillRect(0, 0, W, W); c.restore(); }
    c.save(); c.globalAlpha = a; draw(c, W, (.262 + .038 * Figure.small(canvas)) * (.4 + .6 * e), { level: lv, order: on ? 0 : 1 - e, light: Style.light, glow: aurora }); c.restore();
    // too slow = the drawing takes more than 12 ms, or the pictures come late (a phone may do the painting itself after this)
    const cost = performance.now() - t0; slow = cost > 12 || !still && p === 1 && dt > (level ? .05 : .027) ? slow + 1 : Math.max(0, slow - .5); if (slow > 8 && level < 2) { level++; slow = 0; }
  };
  const gap = Figure.gap; Figure.gap = mode => p > 0 ? level || HimmaFace.share < .6 ? 30 : 13 : gap(mode);
  /* hold: the answer is there but it is still coming up. The cube goes down as a cube and turns into the figure when the list stands (stage.js).
     It also stays when she says her first sentence while the rest is still being written. */
  const me = { hold: false, draw, start, step, working, get on() { return p > 0; }, get level() { return level; }, set level(x) { level = x; } };
  return me;
})();
