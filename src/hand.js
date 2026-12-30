/* Himmapod: the dotted hand on the Ask page. A small hand made only of dots of light flies in from the right, taps "How can I help you?" 3 times,
   rests, taps 3 times, opens, waves and flies out. It comes back about 6 seconds later, until the person has tapped that button once (settings.handDone).
   Never with moving pictures off or reduced motion, never in the Aurora style, never while she listens, thinks or talks, or when anything is open.
   The button glows softly once in each visit. Nothing flashes. The dots were worked out once (DOTS): the phone only moves them. */
Object.assign(STR.en, { gtSee: 'How can I help you?' });

const Hand = {
  /* 205 dots: pointing x y, open x y (4 = one step), three random numbers. Two signs each, base 36. The first 135 are the edge. */
  DOTS: '0o390n39101n0n1b3819382h2l0z0l360j341k0e1o1f371e361v1n0s0j3317331y1b0t19350f2y0m1i0h1633122z0k1j0v1d340b2s282d2b0k2z1c2z1s0d071b32102u0l0y2m0l2w0w2s0q2n2f14300f2m0m23210o2u0v2o1v28120r2t1c2v26122e1c2z0r2m2r1f1v0y2u0k2i001314122v0o2j1w1u2e0u2r1a2s1m1l0w1b2w1b2m062m231a2t182g2c2r291c2q192a2h1y1j1b2n16230d1c0j1c2j151y08051f1a2f151t0g1b281b2b141o1r141f1a27141j1j16161c25131f1o150o1c22111b2l010a1b1z12170r1j0l1a1w1514041s141b1s1p231w2p2l1c1o1o1v140x2r1b1l1c120u16151a1i1t25240m0d1c1e1n1o05142q1a1a1m1h130s101c161t1y1v1j0z1b121i140q0g0r1a0w1l1a0n270d1c0y1t1r1p0v221c0u1s1k1b0n2n1b0q1s1d1x1e061b0l1s161z2k2n1c0g1r100j230q1f0d1s0t1s071y1y1y1v0q230l1g1j0a1y0m2l1t1y1y1t230n2o041u1m0b280o2n060s21222a0x2o2a0v1z1q2b0t2n1j241y1i2b180d0a0r1z1m2b1f1y1o1j1q0b2b1m2d2n031y192b1r0w0c111z1d2c12030k271t0b2c1v14061y1y122c262d0r0n1z152d2120231d1w0e2h13061w271z0y2h180t0b031z0u2g1q0h1o091y0k2j0y2p1o1s1z0r2h1k1h001t1y0g2i1e110m0q1z0o2h1w241u2d261y2g240a190i291y2n0v1s1t2m2b1w2g290p2b042g1z2r0u0l1g0h2j212v0v021a0k2k242z0x0u1n0m2n2730120r132g2q2331181u081v2u23301e0s082g2y222z1k2126273124301o0r1i0t33262z1s1y0t1f352a2y1y2k0z14372e2x24011m2b3b2d3a1j1q0p0x3f2c381n1g0g0i3i2e361r1q2p063l2g341w102m253n2k2x29022q1l3m2o33201r0v0h3n2t3f1h1u25183n2y3325232n043m323j1k1c1o033l362y2e27122i3l3932290g0p083k3c3o1o0a1b1m3m3f3m1u2p0y2m3l3j3l1y1u18263n3m3k221u2j1a3m3q3j27120y2d3m3v3i2b1d0h033l403h2f170i123l453f2j1r1r2o3i493e2n062k0e3g4c3f2r2i0n133d4f3e2v1a0c163b4h3d2z102b0f384i3a332h2f1y364k3c38032p0q334k3d3c1s01052y4l3e3g260n0c2u4n3e3l2m0f0t2p4n3d3q0x200p2l4m3d3x0j110p2i4n3c431c051q2f4n3a49112o1l2c4n374c0c131d294m344f2o1w2n254n2z4k1e022e214m2t4n2025091x4l2n4o1m1c111s4k2h4n0y0x211p4j2b4o0s01151o4g254n14192q1k4f204o211p0g1g4c1w4m241g1r1c4a1s4l1y0y1k19441n4j022n2m17411k4e162409143z1g4a02281t123w1d4721211x103t1a441x2n0n0z3p163z0r2f2q0x3n143u1x1b220v3l103q2a202p0t3i0y3m111p0d0q3f0v3j1z1t0u0q3c0r3e252c121c3b1d3a0a112k10380m360k232f0p360z312a221h1i341n350n2l001u350d2t01230w112x1g2y0u14260r2u0n2m0r230a1h2n1y34220m1u1t2o1e2k0a290l1h281o2r2q1v0a24301a292h2q1d1f1w191x0g1s2m1s2d1q2f1m2b1p1d1c1l2511282p1m1l14191q222n1d0w1f1k070c211u211f141723191m14222o1u140w1k0n20280h0s211w1q201w2g281t252m1u0z0a2e101m0c201i1v1r1a1x1e210p1e2j2i1v1027180o0t0a1v0k291r0y131g2628290x1423092e202j190d2k1j2i2g2i1n1e1t2o2j2r2c2y27030l2v242j1y1d1d2n2s2f2r0y020m2b322f2j2b142k0u2u2s2t1f1j03173f2i2j2o1s2m2l362q2x1r2o0l0w2l342u220y1r2l3j2v3c1k0r290m3032371w1v1u2d3a333m1q022p2r3k352w2l2a0q2a313c3c261i031k3e3e2n2z021p072q3e3b2n0218153g3p2y2y2d1n2b333m392z21180n3k3z3a3a1r0n2m353w2d3a090q053f48313h121d1d2s3q2p3e090v1w34493c3p270m0v2p41313v210a0t2x4j37480x210t2o4c2v471g1z2i2d3h2o3w270p162h3t2z4i1r1e122h4l2e3l100f1a2d4b2m4j1k0k20274k2c4b16111c214c2b3z2j1i24253u274m2i0t221z421w4l2k1r0h1p4g1x490k0o1v1q46233m0x2h0l1o3v1m4c0f1a0x1d431t3x250s0k1b3s1b3w150y0q1t3h1s3h1k0714233c1h3k1b0i210z3o113p1916291f3h0u3f1n0j1h0t3f173b191l25',
  EDGE: 135, LONG: 4250, GAP: 6000, TAP: [.86, 1.08, 1.30, 1.86, 2.08, 2.30],
  DARK: ['#ffffff', '#b4f0ff', '#5edeff', '#ffbed6', '#ffdc78'], LIGHT: ['#123a78', '#1c5fae', '#0079ad', '#b8326c', '#a56300'],
  list: null, c: null, x: null, b: null, raf: 0, timer: 0, t0: 0, bye: 0, W: 0, H: 160, X: 0, Y: 44, Z: 1,
  dots() { if (!this.list) { const n = i => parseInt(this.DOTS.substr(i, 2), 36); this.list = []; for (let i = 0; i < this.DOTS.length; i += 14) this.list.push([n(i) * 4, n(i + 2) * 4, n(i + 4) * 4, n(i + 6) * 4, n(i + 8) / 99, n(i + 10) / 99, n(i + 12) / 99, i / 14 < this.EDGE]); } return this.list; },
  still() { return document.body.matches('.nomove,.still') || matchMedia('(prefers-reduced-motion:reduce)').matches; },
  may() {
    const st = State.get(); if (!st || !st.onboarded || st.settings.handDone || UI.tab !== 'ask' || !Himma.front || document.hidden || this.still()) return false;
    if (document.documentElement.dataset.style === 'aurora' || (typeof Intro !== 'undefined' && Intro.el) || UI.sheetOpen || Overlays.stack.length || Tour.isOpen() || (window.Lock && Lock.on) || $('#onboard').classList.contains('show') || document.body.matches('.hm-writing,.fs-open,.board-open') || $('#ecard').classList.contains('show')) return false;
    if (Mic.active || (window.Hands && window.Hands.on) || Speech.speaking || Speech.reply || Agent.busy || Task.busy()) return false;
    const b = $('#hmAgent .gtsee'); return !!b && b.offsetWidth > 0;
  },
  /** look again in a moment */
  wait(ms) { clearTimeout(this.timer); this.timer = setTimeout(() => this.come(), ms); },
  come() {
    if (State.get()?.settings.handDone) return; if (!this.may()) { this.wait(1500); return; }
    const b = $('#hmAgent .gtsee'), root = $('#hmAgent'), r = b.getBoundingClientRect(), o = root.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) { this.wait(1500); return; }
    // the finger taps near the right end of the button, but the open hand must fit on the screen
    const edge = Math.min(innerWidth, o.right), tap = Math.min(r.right - 14, edge - 66), left = Math.max(o.left, tap - 50); this.X = tap - left; this.W = Math.floor(Math.min(160, edge - left));
    let c = this.c; if (!c) { c = this.c = document.createElement('canvas'); c.className = 'hmhand'; c.setAttribute('aria-hidden', 'true'); this.x = c.getContext('2d'); } if (!this.x) return;
    const k = this.k = Math.min(devicePixelRatio || 1, 2.5); c.width = this.W * k; c.height = this.H * k; c.style.cssText = `width:${this.W}px;height:${this.H}px;left:${(left - o.left).toFixed(1)}px;top:${(r.top - o.top + r.height * .56 - this.Y).toFixed(1)}px`;
    root.append(c); this.b = b; this.bye = 0; this.t0 = 0; const s = document.documentElement; this.col = s.dataset.theme === 'light' ? this.LIGHT : this.DARK; this.raf = requestAnimationFrame(t => this.step(t));
  },
  leave(ms) { cancelAnimationFrame(this.raf); this.raf = 0; this.c?.remove(); if (this.b) { this.b.classList.remove('hand-on'); this.b.style.removeProperty('scale'); this.b = null; } this.wait(ms); },
  step(now) {
    if (!this.t0) this.t0 = now; const T = (now - this.t0) / 1000; if (T * 1000 > this.LONG) { this.leave(this.GAP); return; }
    if (!this.bye && (!this.may() || !this.b.isConnected)) this.bye = now; const a = this.bye ? 1 - (now - this.bye) / 180 : 1; if (a <= 0) { this.leave(2500); return; }
    this.draw(T, a); this.raf = requestAnimationFrame(t => this.step(t));
  },
  /** one picture. T = seconds since it came, a = how visible */
  draw(T, a) {
    const X = this.x, cl = v => v < 0 ? 0 : v > 1 ? 1 : v, E = v => { v = cl(v); return v * v * (3 - 2 * v); }, O = v => 1 - Math.pow(1 - cl(v), 3), I = v => Math.pow(cl(v), 3); let dn = 0;
    for (const p of this.TAP) { const q = T - p; dn = Math.max(dn, E((q + .07) / .07) * (1 - E((q - .03) / .1))); }
    this.b.classList.toggle('hand-on', T > .8 && T < 2.6 && a === 1); this.b.style.scale = String((1 - .022 * dn).toFixed(4));
    X.setTransform(this.k, 0, 0, this.k, 0, 0); X.clearRect(0, 0, this.W, this.H); X.translate(this.X, this.Y);
    const fade = x => cl((this.W - this.X - x) / 16) * cl((x + this.X) / 6), dot = (x, y, r) => { X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); };   // no hard edge at the side of the canvas
    X.fillStyle = this.col[4]; for (const p of this.TAP) { const q = (T - p) / .42; if (q > 0 && q < 1) for (let i = 0; i < 9; i++) { const n = -2.9 + i * .36, r = 5 + 10 * O(q), x = Math.cos(n) * r; X.globalAlpha = (1 - q) * .85 * a * fade(x); dot(x, Math.sin(n) * r, .85 * (1 - q * .4)); } }
    const mo = E((T - 2.5) / .22), wv = E((T - 2.6) / .2) * (1 - E((T - 3.62) / .12)), ang = -.34 * (1 - mo) + wv * .42 * Math.sin((T - 2.6) * 15) - .1 * mo, ca = Math.cos(ang), sa = Math.sin(ang), z = .0775, px = 236 + 94 * mo, py = 38 + 602 * mo, bx = 5.5 * (1 - dn) * (1 - mo) + mo * 28, by = 7.5 * (1 - dn) * (1 - mo) + mo * 32;
    for (const [ax, ay, ox, oy, r1, r2, r3, ed] of this.dots()) {
      const inn = O((T - .3 - r1 * .2) / .34), out = I((T - 3.7 - r1 * .16) / .34); if (inn <= 0 || out >= 1) continue;
      const u = (ax * (1 - mo) + ox * mo - px) * z, v = (ay * (1 - mo) + oy * mo - py) * z;
      const x = u * ca - v * sa + bx + (1 - inn) * 145 + out * 150 + Math.sin(T * 7 + r2 * 20) * .12, y = u * sa + v * ca + by - Math.sin(Math.min(1, inn) * 3.14) * 13 - Math.sin(out * 3.14) * 15 + Math.cos(T * 6 + r3 * 20) * .12, f = fade(x); if (!f) continue;
      X.globalAlpha = (ed ? .98 : .5) * cl(inn * 3) * (1 - out * .5) * a * f; X.fillStyle = this.col[ed ? r2 < .45 ? 0 : r2 < .72 ? 1 : r2 < .88 ? 2 : r2 < .94 ? 3 : 4 : r2 < .4 ? 1 : r2 < .8 ? 2 : 3]; dot(x, y, ed ? .73 + .28 * r3 : .48 + .2 * r3);
    }
    X.globalAlpha = 1;
  },
};
{ const l = Act['gt-list']; Act['gt-list'] = function (el) { if (el && el.classList && el.classList.contains('gtsee')) { const S = State.get().settings; if (!S.handDone) { S.handDone = true; State.save(); } clearTimeout(Hand.timer); if (Hand.raf) { Hand.leave(9e5); clearTimeout(Hand.timer); } } return l.apply(this, arguments); }; }
addEventListener('resize', () => { if (Hand.raf) Hand.leave(1500); });
Hand.wait(1600);
