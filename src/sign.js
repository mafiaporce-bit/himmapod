/* Himmapod: "Sign language" (first version). The camera sees simple hand signs, Himma shows the words and says them aloud after a yes.
   Hand finder: MediaPipe Hands (Apache-2.0), our own copy in vendor/hands, loaded only when this page is opened. It works without internet.
   PRIVACY  The camera picture is never saved and never sent. My own signs are only numbers (21 points of a hand). They live ONLY in IndexedDB
            "himmapod-signs" on this phone: not in himma.v1, the backup, family sharing, the AI, a link or a log. This file asks only for our own vendor files.
   HONEST   These are simple hand signs, not a full sign language. Only known signs are joined. No AI, no guessed words. Nothing is spoken as the person's words without a yes.
   SgCore = the numbers (no page, no camera): guide, label, read (signs in order), learn (3 examples), DTW. Sign = the page. test/sign_ui.py feeds made-up hands to Sign.feed(). */
Object.assign(STR.en, {
  sgReply: 'Sign my reply', sgShow: 'Show to staff', sgTypeReply: 'Type a reply', sgInterp: 'Ask for an interpreter', sgRequest: 'I need a sign language interpreter, please.',
  sgPrivate: 'Show this to staff. No one has been contacted.', sgCaptions: 'Show captions', sgReturn: 'Back to captions', sgDone: 'Done', sgWords: 'My words', sgOff: 'Camera off', sgCheck: 'Check my reply',
  sgT: 'Sign language', sgPriv: 'The camera picture stays on this phone. I do not save it or send it.', sgStartQ: 'Early version. I know only a few hand signs.', sgStart: 'Start the camera', sgType: 'Type instead', sgReady: 'Getting ready…', sgReadyL: 'The first time takes a little longer.', sgCamT: 'Camera picture', sgFlip: 'Use the other camera', sgEm: 'Emergency',
  sg_none: 'Show me your hands', sg_left: 'Move a little to the left', sg_right: 'Move a little to the right', sg_up: 'Move a little up', sg_down: 'Move a little down', sg_back: 'Move back a little', sg_closer: 'Come a little closer', sg_dark: 'I need more light', sg_good: 'I see your hand', sg_read: 'I am reading your signs',
  sgTip: 'Make a sign. I show the word at once. Put your hand down when you are done.', sgKnow: 'Which signs do you know?',
  sgSaid: 'I think you said', sgYes: 'Yes, say it aloud', sgAgainSay: 'Say it again', sgNo: 'Not right', sgAgain: 'Sign again', sgTeach: 'Teach Himma my sign', sgWhich: 'Which one did you mean?', sgUnsure: 'I am not sure. Can you sign it again?', sgSorry: 'Sorry. Can you sign it again?', sgMaybe: 'Or was it one of these?',
  sgKnowL: 'These are simple hand signs. I am still learning. Goodbye, please, thank you, yes, no and sorry are from American Sign Language (ASL). Emirati signs can be different. You can teach me your own.', sgBuilt: 'Signs I know', sgMine: 'My signs', sgNone: 'You have no signs of your own yet.', sgDel: 'Delete', sgDelQ: 'Delete the sign "{w}"?', sgDelAll: 'Delete all my signs', sgDelAllQ: 'Delete all your signs?', sgDelL: 'It is removed from this phone. You can teach it again.', sgGone: 'Deleted',
  sg_hello: 'Hello', sg_stop: 'Stop', sg_thumb: 'Good', sg_bad: 'Not good', sg_ok: 'OK', sg_ily: 'I love you', sg_helloL: 'Move your hand from side to side', sg_stopL: 'Hold your open hand still',
  sg_bye: 'Goodbye', sg_please: 'Please', sg_thanks: 'Thank you', sg_welcome: 'You’re welcome', sg_yes: 'Yes', sg_no: 'No', sg_sorry: 'Sorry', sg_byeL: 'Close and open your fingers, two times', sg_pleaseL: 'Open hand on your chest, make a circle', sg_thanksL: 'Open hand at your chin, move it down and stop', sg_welcomeL: 'Open hand to the side, move it down to you and stop', sg_yesL: 'Make a fist and nod it, two times', sg_noL: 'Two fingers close on your thumb, two times', sg_sorryL: 'Fist on your chest, make a circle',
  sgMeanQ: 'What does your sign mean?', sgMeanP: 'Type it here', sgMeanMic: 'Say it', sgNext: 'Next', sgLocal: 'I keep only the points of your hand, no picture. They stay on this phone.', sgEmpty: 'Type what it means first.',
  sgq_water: 'Water', sgq_food: 'Food', sgq_toilet: 'Toilet', sgq_pain: 'Pain', sgq_help: 'Help', sgq_home: 'Home', sgq_yes: 'Yes', sgq_no: 'No', sgq_thanks: 'Thank you', sgq_mother: 'Mother', sgq_father: 'Father', sgq_tired: 'Tired',
  sgOf: '{n} of 3', sgHand: 'Hold up your hand', sgGo: 'Go', sgGoL: 'Make your sign now. Then keep still.', sgGood1: 'Good. Again, the same way.', sgDiff: 'The 3 signs were not the same. Let us try again, slowly.', sgLike: 'This looks like "{w}". Make it a little different?', sgMakeD: 'Make it different', sgKeep: 'Keep it', sgSavedT: 'I know your sign now', sgTry: 'Try it', sgMore: 'Teach another sign', sgNoSave: 'This browser cannot keep your signs. Try the Himmapod app, or a normal (not private) window.',
  sgOffT: 'The camera is not allowed yet', sgOffApp: 'Open your phone Settings. Tap Apps, then Himmapod, then Permissions. Tap Camera and choose Allow.', sgOffWeb: 'Tap the small sign next to the web address. Choose Permissions, then allow the camera.', sgNoCam: 'I cannot find a camera on this device.', sgBusy: 'Another app is using the camera. Close it and try again.', sgLoad: 'I could not get the hand finder ready. Please check your internet and try again.', sgOld: 'This phone or browser is too old for sign language. You can type to me instead.', sgRetry: 'Try again',
});

/* ------------------------------------------------------------ the numbers */
const SgCore = {
  STOP: 1.4,          // seconds: a hand keeps still, then the words are ready. A known sign is on the screen much earlier (Sign.quick)
  GONE: .9,           // seconds: the same when the hands went away
  TEACH_STOP: 1.2,    // seconds: the end of one example when teaching (after a movement)
  TEACH_WAIT: 2.4,    // seconds: the same when the hand did not move at all (some people need time to begin)
  HOLD: .45,          // seconds: a hand shape counts from here
  EDGES: [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]],
  /** a drawn hand in palm units (wrist at 0,0, up = minus y). f = thumb, index, middle, ring, little: 1 up, 0 folded; ring = thumb and index touch; rot = degrees */
  pose(f, o = {}) {
    const P = [[0, 0]], T = o.ring ? [[-.3, -.22], [-.56, -.52], [-.68, -.86], [-.6, -1.2]] : f[0] === 'side' ? [[-.28, -.2], [-.5, -.45], [-.78, -.55], [-1.06, -.62]] : f[0] ? [[-.3, -.2], [-.6, -.45], [-.84, -.72], [-1.02, -.98]] : [[-.28, -.22], [-.42, -.5], [-.26, -.7], [-.02, -.74]];
    P.push(...T); const M = [[-.34, -.95, -.13, .8], [-.1, -1, -.02, .9], [.13, -.95, .09, .83], [.34, -.82, .22, .64]];
    M.forEach(([x, y, a, l], i) => { P.push([x, y]); if (!i && o.ring) { P.push([-.5, -1.3], [-.64, -1.36], [-.62, -1.24]); return; }
      if (f[i + 1]) [.46, .76, 1].forEach(k => P.push([x + Math.sin(a) * l * k, y - Math.cos(a) * l * k])); else P.push([x, y - .2], [x + .01, y + .02], [x + .01, y + .16]); });
    const r = (o.rot || 0) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return P.map(([x, y]) => [x * c - y * s, x * s + y * c, 0]);
  },
  BUILT: { hello: [[1, 1, 1, 1, 1], { rot: 8 }], stop: [[1, 1, 1, 1, 1]], thumb: [['side', 0, 0, 0, 0], { rot: 72 }], bad: [['side', 0, 0, 0, 0], { rot: -108 }], ok: [[1, 1, 1, 1, 1], { ring: 1 }], ily: [[1, 1, 0, 0, 1]], n1: [[0, 1, 0, 0, 0]], n2: [[0, 1, 1, 0, 0]], n3: [[0, 1, 1, 1, 0]], n4: [[0, 1, 1, 1, 1]], n5: [[1, 1, 1, 1, 1]] },
  /** signs that move, from American Sign Language: the hand for the drawing, and how it moves. moves() finds them */
  MOVES: { bye: [[1, 1, 1, 1, 1], {}, 'v'], please: [[1, 1, 1, 1, 1], { rot: 62 }, 'o'], thanks: [[1, 1, 1, 1, 1], { rot: 14 }, 'd'], welcome: [[1, 1, 1, 1, 1], { rot: 84 }, 'd'], yes: [[0, 0, 0, 0, 0], {}, 'v'], no: [[0, 1, 1, 0, 0], {}, 'v'], sorry: [[0, 0, 0, 0, 0], { rot: 40 }, 'o'] },
  tpl(id) { this._t = this._t || {}; return this._t[id] || (this._t[id] = this.pose(...(this.BUILT[id] || this.MOVES[id]).slice(0, 2))); },
  d(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], ((a[2] || 0) - (b[2] || 0)) * .6); },
  size(q) { return Math.max(this.d(q[0], q[9]), this.d(q[0], q[5]) * .98, this.d(q[5], q[17]) * 1.35, 1e-6); },
  /** size and turn taken out: s = palm, w = wrist, a = how far the hand is turned, p = 20 points */
  norm(q) {
    const s = this.size(q), w = q[0], mx = (q[5][0] + q[9][0] + q[13][0] + q[17][0]) / 4 - w[0], my = (q[5][1] + q[9][1] + q[13][1] + q[17][1]) / 4 - w[1], a = Math.atan2(mx, -my), c = Math.cos(-a), n = Math.sin(-a), p = [];
    for (let i = 1; i < 21; i++) { const x = (q[i][0] - w[0]) / s, y = (q[i][1] - w[1]) / s; p.push(x * c - y * n, x * n + y * c); } return { s, x: w[0], y: w[1], a, p };
  },
  turn(a) { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return Math.abs(a); },
  /** how different two hand shapes are. m = the second one in the mirror (the other hand) */
  shape(A, B, m) { let e = 0; const k = m ? -1 : 1; for (let i = 0; i < 40; i += 2) { const x = A.p[i] - B.p[i] * k, y = A.p[i + 1] - B.p[i + 1]; e += x * x + y * y; } return Math.sqrt(e / 20) + .32 * Math.max(0, this.turn(A.a - B.a * k) - .26); },

  /** what one hand shows, from the shape of its fingers: id of a built-in sign, 'open', 'rest' (closed or hanging hand) or '' */
  label(q) {
    const S = this.size(q), d = (a, b) => this.d(q[a], q[b]), a = this.norm(q).a, up = Math.abs(a) < 1.05;
    const F = [5, 9, 13, 17].map(m => { const r = d(m, m + 3) / (d(m, m + 1) + d(m + 1, m + 2) + d(m + 2, m + 3) || 1), far = d(m + 3, 0) / (d(m + 1, 0) || 1); return r > .8 && far > 1.1 ? 1 : r < .68 || far < 1 ? 0 : .5; });
    const thumb = d(4, 5) / S, T = thumb > .5 && d(4, 17) > d(3, 17) * 1.03 ? 1 : thumb < .43 || d(4, 17) < d(3, 17) ? 0 : .5, k = F.join('');
    if (d(4, 8) < .3 * S && d(8, 5) > .3 * S && F[1] + F[2] + F[3] >= 2.5) return up ? 'ok' : '';
    if (k === '1111') return Math.abs(a) > 2 ? 'rest' : !up ? '' : T === 0 ? 'n4' : 'open';
    if (k === '0000') { if (T !== 1) return 'rest'; const v = Math.atan2(q[4][0] - q[2][0], -(q[4][1] - q[2][1])), ys = q.filter((x, i) => i !== 4 && i !== 3).map(x => x[1]);
      return Math.abs(v) < .7 && q[4][1] < Math.min(...ys) - .15 * S ? 'thumb' : Math.abs(v) > 2.44 && q[4][1] > Math.max(...ys) + .15 * S ? 'bad' : ''; }
    if (!up) return '';
    if (k === '1000') return T === 0 ? 'n1' : ''; if (k === '1100') return T === 0 ? 'n2' : T === 1 ? 'n3' : ''; if (k === '1110') return T === 1 ? '' : 'n3'; if (k === '1001') return T === 1 ? 'ily' : ''; return '';
  },
  open(q) { return [5, 9, 13, 17].every(m => this.d(q[m + 3], q[0]) > this.d(q[m + 1], q[0]) * 1.1) && Math.abs(this.norm(q).a) < 1.35; },

  /** the one hint that helps most. hands = [21 points, 0 to 1 inside what the person SEES on the screen before the mirror]. mirror = front camera.
      Left and right are the sides of the screen, and with the mirror also the person's own left and right. */
  guide(hands, luma, mirror, ratio = 1) {
    if (!hands.length) return luma != null && luma < 42 ? 'dark' : 'none';
    const one = q => {
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const p of q) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
      const E = .012, o = { l: E - x0, r: x1 - 1 + E, u: E - y0, d: y1 - 1 + E }, w = x1 - x0, ht = y1 - y0;
      if (w > .94 || ht > .9 || (o.l > 0 && o.r > 0) || (o.u > 0 && o.d > 0)) return 'back';
      const [k, v] = Object.entries(o).sort((a, b) => b[1] - a[1])[0];
      if (v > 0) return k === 'u' ? 'down' : k === 'd' ? 'up' : (k === 'l') === !!mirror ? 'left' : 'right';
      const px = q.map(p => [p[0] * ratio, p[1], 0]); return this.size(px) < .075 * Math.max(1, ratio) ? 'closer' : 'good';
    };
    const all = hands.map(one); return all.includes('good') ? 'good' : all[0];
  },

  /* ---- movements: 16 steps, compared with DTW ---- */
  gap(F, G) { if (!F || !G) return .5; return this.shape(F, G) + .5 * Math.hypot(F.x - G.x, F.y - G.y) / ((F.s + G.s) / 2); },
  /** frames → 16 steps of the same length, so a slow and a fast sign are alike. Positions in palms, from the middle. */
  steps(fr) {
    const ok = fr.filter(f => f.h[0] || f.h[1]); if (!ok.length) return null; const two = ok.filter(f => f.h[0] && f.h[1]).length > ok.length * .5, n0 = ok.filter(f => f.h[0]).length, one = n0 * 2 >= ok.length ? 0 : 1;
    let list = ok.map(f => two ? [f.h[0], f.h[1]] : [f.h[one] || null, null]).filter(x => x[0] || x[1]); if (two) { const mean = i => { const v = list.filter(x => x[i]).map(x => x[i].x); return v.reduce((a, b) => a + b, 0) / v.length; }; if (mean(0) > mean(1)) list = list.map(([a, b]) => [b, a]); }
    const key = [list[0]], at = [0]; for (const x of list) { const l = key[key.length - 1], g = Math.max(x[0] && l[0] ? this.gap(x[0], l[0]) : 0, x[1] && l[1] ? this.gap(x[1], l[1]) : 0, !x[0] !== !l[0] || !x[1] !== !l[1] ? .12 : 0); if (g > .1) { key.push(x); at.push(at[at.length - 1] + g); } }
    const ss = list.flatMap(x => x.filter(Boolean).map(y => y.s)).sort((a, b) => a - b), S = ss[ss.length >> 1], end = at[at.length - 1], out = [];
    const mix = (A, B, k) => !A || !B ? (k < .5 ? A : B) || null : { a: A.a + Math.atan2(Math.sin(B.a - A.a), Math.cos(B.a - A.a)) * k, x: A.x + (B.x - A.x) * k, y: A.y + (B.y - A.y) * k, p: A.p.map((v, i) => v + (B.p[i] - v) * k) };
    for (let i = 0, j = 0; i < 16; i++) { const T = end * i / 15; while (j < at.length - 2 && at[j + 1] < T) j++; const n = Math.min(j + 1, key.length - 1), k = n === j ? 0 : Math.min(1, (T - at[j]) / (at[n] - at[j])); out.push([mix(key[j][0], key[n][0], k), mix(key[j][1], key[n][1], k)]); }
    const all = out.flatMap(x => x.filter(Boolean)), mx = all.reduce((a, b) => a + b.x, 0) / all.length, my = all.reduce((a, b) => a + b.y, 0) / all.length; all.forEach(v => { if (v.done) return; v.x = (v.x - mx) / S; v.y = (v.y - my) / S; });
    const m0 = out.map(x => x[0]).filter(Boolean), ext = m0.length ? Math.hypot(Math.max(...m0.map(v => v.x)) - Math.min(...m0.map(v => v.x)), Math.max(...m0.map(v => v.y)) - Math.min(...m0.map(v => v.y))) : 0;
    return { n: two ? 2 : 1, ext, path: end, q: out.map(x => x.map(v => v && { a: v.a, x: v.x, y: v.y, p: v.p })) };
  },
  cost(A, B, m) {
    const one = (F, G) => { if (!F && !G) return 0; if (!F || !G) return .6; const k = m ? -1 : 1; return this.shape(F, G, m) + .5 * Math.min(1.2, Math.hypot(F.x - G.x * k, F.y - G.y)); };
    if (!A[1] && !B[1]) return one(A[0], B[0]); return (one(A[0], m ? B[1] : B[0]) + one(A[1], m ? B[0] : B[1])) / 2;
  },
  /** DTW: 0 = the same. The first steps may be left out (the way of the hand to the start). */
  dtw(A, B) {
    if (A.n !== B.n) return 9; const lo = Math.min(A.ext, B.ext), hi = Math.max(A.ext, B.ext); if (hi > .6 && lo < hi * .42) return 9; let best = 9;
    for (const m of [false, true]) { const N = 16, D = []; for (let i = 0; i < N; i++) { D.push([]); for (let j = 0; j < N; j++) { const c = this.cost(A.q[i], B.q[j], m); let b = (i === 0 && j < 4) || (j === 0 && i < 4) ? [0, 0] : null; for (const p of [i && j ? D[i - 1][j - 1] : null, i ? D[i - 1][j] : null, j ? D[i][j - 1] : null]) if (p && (!b || p[0] / Math.max(1, p[1]) < b[0] / Math.max(1, b[1])) && !(b && b[1] === 0)) b = p; D[i].push(b ? [b[0] + c, b[1] + 1] : [9, 1]); } } const e = D[N - 1][N - 1]; best = Math.min(best, e[0] / e[1]); }
    return best;
  },
  /** how much longer the waits are when a slow phone gives only few pictures */
  slow(fr) { const g = fr.slice(1).map((f, i) => f.t - fr[i].t).sort((a, b) => a - b); return Math.max(1, (g[g.length >> 1] || 0) / 160); },
  /** a still hand (or two) against one example */
  still(h, ex) {
    const H = h.filter(Boolean); if (!H.length) return 9; if (ex.n === 1) return Math.min(...H.map(A => Math.min(this.shape(A, ex.hold[0]), this.shape(A, ex.hold[0], true)))) + (H.length > 1 ? .04 : 0);
    if (H.length < 2) return 9; const [A, B] = H[0].x <= H[1].x ? H : [H[1], H[0]], s = (A.s + B.s) / 2, rel = [(B.x - A.x) / s, (B.y - A.y) / s], [C, D] = ex.hold;
    const far = m => .22 * Math.min(1.5, Math.hypot(rel[0] - ex.rel[0], rel[1] - ex.rel[1] * (m ? -1 : 1))); return Math.min((this.shape(A, C) + this.shape(B, D)) / 2 + far(false), (this.shape(A, D, true) + this.shape(B, C, true)) / 2 + far(true));
  },
  mean(fr) { // the middle shape of a few frames
    const two = fr.filter(f => f.h[0] && f.h[1]).length > fr.length * .5, pick = i => { const l = fr.map(f => two ? f.h[i] : f.h[0] || f.h[1]).filter(Boolean); if (!l.length) return null; const av = g => l.reduce((a, b) => a + g(b), 0) / l.length; return { s: av(v => v.s), x: av(v => v.x), y: av(v => v.y), a: Math.atan2(av(v => Math.sin(v.a)), av(v => Math.cos(v.a))), p: l[0].p.map((_, k) => av(v => v.p[k])) }; };
    let h = two ? [pick(0), pick(1)] : [pick(0)]; if (two && h[0].x > h[1].x) h = [h[1], h[0]]; return h;
  },
  /** parts where the hand keeps still: [first, last] frame */
  holds(fr, min = .35) {
    const k = this.slow(fr), out = []; let i = 0; while (i < fr.length) { let j = i; const A = fr[i].h.find(Boolean), slot = A ? fr[i].h.indexOf(A) : 0; if (!A) { i++; continue; } while (j + 1 < fr.length && fr[j + 1].h[slot] && this.gap(A, fr[j + 1].h[slot]) < .26 && fr[j + 1].t - fr[j].t < 700 * k) j++; if (fr[j].t - fr[i].t >= min * 1000) { out.push([i, j]); i = j + 1; } else i++; } return out;
  },
  /** side to side with an open hand: at least left, right, left */
  waves(fr, used) {
    const k = this.slow(fr), out = []; let run = []; const end = () => {
      if (run.length > 4) { const x = run.map(i => { const v = fr[i].h.find((a, n) => a && fr[i].op[n]); return v ? fr[i].tip[fr[i].h.indexOf(v)] / v.s : null; }), S = x.filter(v => v != null); let dir = 0, top = S[0], lo = S[0], hi = S[0], turns = 0; S.forEach(v => { if (!dir) { lo = Math.min(lo, v); hi = Math.max(hi, v); if (hi - lo > .38) { dir = v === hi ? 1 : -1; top = v; } } else if ((v - top) * dir > 0) top = v; else if ((top - v) * dir > .38) { dir = -dir; top = v; turns++; } }); if (turns >= 2) out.push([run[0], run[run.length - 1]]); } run = []; };
    fr.forEach((f, i) => { const o = f.h.some((a, n) => a && f.op[n]); if (o && !used[i] && (!run.length || f.t - fr[run[run.length - 1]].t < 450 * k)) run.push(i); else if (!o && !used[i] && run.length && f.t - fr[run[run.length - 1]].t < 300 * k) return; else { end(); if (o && !used[i]) run.push(i); } }); end(); return out;
  },

  /** what the fingers do, for signs that move. No angle here: a hand turns while it moves.
      k: O open, F fist, P two fingers and thumb. e = how open the fingers are, n = two fingers to the thumb, x y = middle of the palm in the picture */
  hand(q) {
    const S = this.size(q), d = (a, b) => this.d(q[a], q[b]), far = [5, 9, 13, 17].map(m => d(m + 3, 0) / (d(m + 1, 0) || 1)), out = far.filter(v => v > 1.08).length, low = far[2] < 1.08 && far[3] < 1.08;
    return { S, k: out >= 4 ? 'O' : low && (far[0] > 1.02 || far[1] > 1.02) ? 'P' : out <= 1 ? 'F' : '', e: ([8, 12, 16, 20].reduce((a, i) => a + d(i, 0), 0) / 4) / S, n: (d(4, 8) + d(4, 12)) / 2 / S, low, x: (q[0][0] + q[5][0] + q[9][0] + q[13][0] + q[17][0]) / 5, y: (q[0][1] + q[5][1] + q[9][1] + q[13][1] + q[17][1]) / 5, ky: (q[5][1] + q[9][1] + q[13][1] + q[17][1]) / 4 };
  },
  /** how often a value goes up and down by at least min: { n: turns, lo, hi } */
  swing(v, min) { let dir = 0, top = v[0], lo = v[0], hi = v[0], n = 0; for (const x of v) { lo = Math.min(lo, x); hi = Math.max(hi, x); if (!dir) { if (hi - lo > min) { dir = x === hi ? 1 : -1; top = x; } } else if ((x - top) * dir > 0) top = x; else if ((top - x) * dir > min) { dir = -dir; top = x; n++; } } return { n, lo, hi, on: dir !== 0 }; },
  /** signs that move: please and sorry (a circle), yes (a fist that nods), no (two fingers close on the thumb), goodbye (the fingers close and open), thank you and you're welcome (one way with an open hand, then a short stop).
      → [{ a, b, it }] first and last frame. used = frames that are taken already */
  moves(fr, used) {
    const W = this.slow(fr), out = [], M = fr.map((f, i) => { if (used[i]) return null; const k = f.h[0] ? 0 : 1; return f.m && f.h[k] ? f.m[k] : null; }), taken = i => used[i] || out.some(o => i >= o.a && i <= o.b);
    const runs = ok => { const l = []; let r = null; M.forEach((m, i) => { if (m && ok(m) && !taken(i)) { if (r && fr[i].t - fr[r[1]].t < 320 * W) r[1] = i; else l.push(r = [i, i]); } }); return l.filter(([a, b]) => b - a >= 3 && fr[b].t - fr[a].t >= 300); };
    const part = (a, b) => { const l = []; for (let i = a; i <= b; i++) if (M[i]) l.push([i, M[i]]); return l; }, mid = v => [...v].sort((x, y) => x - y)[v.length >> 1], add = (l, it) => out.push({ a: l[0][0], b: l[l.length - 1][0], it });
    // the middle of a run where the hand really moves: the still beginning and end do not count
    const lively = l => { const S = mid(l.map(x => x[1].S)), near = (p, q) => Math.hypot(p[1].x - q[1].x, p[1].y - q[1].y) / S < .16 && Math.abs(p[1].ky - q[1].ky) / S < .1 && Math.abs(p[1].e - q[1].e) < .16 && Math.abs(p[1].n - q[1].n) < .14; let a = 0, b = l.length - 1; while (a < b && near(l[a + 1], l[0])) a++; while (b > a && near(l[b - 1], l[l.length - 1])) b--; return l.slice(a, b + 1); };
    // 1. goodbye: open, closed, open, while the hand stays where it is
    for (const [a, b] of runs(m => !!m)) { const l = lively(part(a, b)); if (l.length < 5) continue; const S = mid(l.map(x => x[1].S)), sw = this.swing(l.map(x => x[1].e), .42), four = l.filter(x => x[1].k === 'O').length, shut = l.filter(x => x[1].k === 'F').length, dx = Math.max(...l.map(x => x[1].x)) - Math.min(...l.map(x => x[1].x)); if (sw.n >= 2 && four >= 2 && shut >= 1 && sw.hi > 1.5 && dx / S < .9) add(l, { id: 'bye' }); }
    // 2. no: ring and little finger stay folded, the other two close on the thumb
    for (const [a, b] of runs(m => m.low && m.k !== 'O')) { const l = lively(part(a, b)); if (l.length < 4) continue; const sw = this.swing(l.map(x => x[1].n), .3); if (sw.n >= 2 && sw.lo < .5 && l.filter(x => x[1].k === 'P').length >= l.length * .4) add(l, { id: 'no' }); }
    // 3. circles and nods
    const ring = l => { const S = mid(l.map(x => x[1].S)), X = l.map(x => x[1].x / S), Y = l.map(x => x[1].y / S), w = Math.max(...X) - Math.min(...X), ht = Math.max(...Y) - Math.min(...Y); if (Math.min(w, ht) < .38 || Math.max(w, ht) > 4 || w / ht > 3 || ht / w > 3) return 0; const cx = (Math.max(...X) + Math.min(...X)) / 2, cy = (Math.max(...Y) + Math.min(...Y)) / 2; let sum = 0, last = null; for (let i = 0; i < X.length; i++) { const t = Math.atan2((Y[i] - cy) / ht, (X[i] - cx) / w), r = Math.hypot((Y[i] - cy) / ht, (X[i] - cx) / w); if (r < .2) continue; if (last != null) sum += Math.atan2(Math.sin(t - last), Math.cos(t - last)); last = t; } return Math.abs(sum) * 180 / Math.PI; };
    for (const [k, id] of [['F', 'sorry'], ['O', 'please']]) for (const [a, b] of runs(m => m.k === k)) { const l = lively(part(a, b)); if (l.length >= 6 && ring(l) > 300) add(l, { id }); }
    for (const [a, b] of runs(m => m.k === 'F')) { const all = part(a, b), l = lively(all); if (l.length < 4 || all.filter(([i]) => fr[i].l.some(x => x === 'thumb' || x === 'bad')).length > all.length * .5) continue; const S = mid(l.map(x => x[1].S)), sw = this.swing(l.map(x => x[1].ky / S), .16), dx = (Math.max(...l.map(x => x[1].x)) - Math.min(...l.map(x => x[1].x))) / S; if (sw.n >= 2 && dx < Math.max(.35, (sw.hi - sw.lo) * .9)) add(l, { id: 'yes' }); }
    // 4. one way with an open hand, and then a short stop in the picture (a hand that only goes down and away is no sign)
    for (const [a, b] of runs(m => m.k === 'O')) {
      const all = part(a, b), l = lively(all); if (l.length < 3) continue; const T = fr[l[l.length - 1][0]].t - fr[l[0][0]].t, rest = fr[all[all.length - 1][0]].t - fr[l[l.length - 1][0]].t; if (T < 160 || T > 2200 * W || rest < 220) continue;
      const S = mid(l.map(x => x[1].S)), P = l.map(x => [x[1].x / S, x[1].y / S]), n = P.length - 1, dx = P[n][0] - P[0][0], dy = P[n][1] - P[0][1], net = Math.hypot(dx, dy); let path = 0; for (let i = 1; i <= n; i++) path += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (net < .75 || net / path < .72 || dy < .25) continue;
      const tilt = i => { const k = fr[i].h[0] ? 0 : 1; return this.turn(fr[i].h[k].a); }, A = tilt(l[0][0]), side = l.filter(x => tilt(x[0]) > .95).length / l.length;
      add(all.slice(all.findIndex(x => x[0] === l[0][0])), A < .7 && side < .8 ? { id: 'thanks' } : side > .8 && A > 1.15 ? { id: 'welcome' } : { ask: ['thanks', 'welcome'] });
    }
    return out;
  },

  /** the signs of one turn, in order. my = taught signs. → [{ id } | { my } | { ask:[…] } | { unsure:true, near:[…] }] */
  read(fr, my = []) {
    fr = fr.filter(f => f.h.some(Boolean)); if (fr.length < 3) return [{ unsure: true, near: [] }]; const W = this.slow(fr), used = fr.map(() => 0), out = [], holds = this.holds(fr), dyn = my.filter(s => !s.still), st = my.filter(s => s.still);
    // 1. taught signs with a movement, between the places where the hand stops or comes back
    if (dyn.length) {
      const cut = new Set([0, fr.length - 1]); holds.forEach(([a, b]) => { cut.add(a); cut.add(b); }); fr.forEach((f, i) => { if (i && f.t - fr[i - 1].t > 350 * W) { cut.add(i); cut.add(i - 1); } }); const c = [...cut].sort((a, b) => a - b).slice(0, 26), hit = [];
      for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) { const a = c[i], b = c[j], T = fr[b].t - fr[a].t; if (T < 250 || T > 9000 || b - a < 3) continue; const inner = holds.filter(([x, y]) => x > a && y < b).length; if (inner > 3) continue; const q = this.steps(fr.slice(a, b + 1)); if (!q || q.path < .5) continue; for (const s of dyn) { const d = Math.min(...s.ex.map(e => this.dtw(q, e))) / s.thr; if (d < 1) hit.push({ a, b, s, d: d + inner * .12 }); } }
      hit.sort((x, y) => x.d - y.d).forEach(x => { for (let i = x.a + 1; i < x.b; i++) if (used[i]) return; for (let i = x.a; i <= x.b; i++) used[i] = 1; const l = holds.find(([p, q]) => p <= x.b && q > x.b); if (l) for (let i = x.b; i <= l[1]; i++) used[i] = 1; out.push({ at: x.a, it: { my: x.s } }); });
    }
    // 2. signs that move: please, sorry, yes, no, goodbye, thank you, you're welcome. Then Hello
    this.moves(fr, used).forEach(({ a, b, it }) => { for (let i = a; i <= b; i++) used[i] = 1; const l = holds.find(([p, q]) => p <= b && q > b); if (l) for (let i = b; i <= l[1]; i++) used[i] = 1; out.push({ at: a, it }); });
    this.waves(fr, used).forEach(([a, b]) => { for (let i = a; i <= b; i++) used[i] = 1; out.push({ at: a, it: { id: 'hello' } }); });
    // 3. shapes that are held: taught ones first
    const lab = fr.map((f, i) => { if (used[i]) return null; const l = f.l.filter((x, k) => f.h[k] && x !== 'rest'), b = l.find(Boolean) ?? (l.length ? '' : 'rest'); let best = null, bd = 9; for (const s of st) { const d = Math.min(...s.ex.map(e => this.still(f.h, e))); if (d < s.thr && d / s.thr < bd && (d < .19 || s.ex[0].n === 2 || !b || b === 'rest' || b === s.bl)) { best = s; bd = d / s.thr; } } return best ? 'my:' + best.id : b; });
    let runs = []; lab.forEach((l, i) => { const r = runs[runs.length - 1]; if (r && r.l === l && fr[i].t - fr[r.b].t < 450 * W) { r.b = i; r.n++; } else runs.push({ l, a: i, b: i, n: 1 }); });
    const T = r => (fr[r.b].t - fr[r.a].t) / 1000, long = r => T(r) >= this.HOLD && r.n >= (W > 1.6 ? 2 : 3); runs = runs.filter(r => r.l !== null && (T(r) >= .2 && r.n > 1)); const merged = []; for (const r of runs) { const p = merged[merged.length - 1]; if (p && p.l === r.l && fr[r.a].t - fr[p.b].t < 450 * W) { p.b = r.b; p.n += r.n; } else merged.push(r); }
    for (const r of merged) { if (r.l === 'rest' || !r.l || !long(r)) continue; const it = r.l.startsWith('my:') ? { my: st.find(s => s.id === r.l.slice(3)) } : r.l === 'open' ? { ask: ['stop', 'n5'] } : { id: r.l }; for (let i = r.a; i <= r.b; i++) used[i] = 1; it.near = this.near(this.mean(fr.slice(r.a, r.b + 1)), my, it); out.push({ at: r.a, it }); }
    // 4. a shape that was held and is not known
    holds.forEach(([a, b]) => { if (fr[b].t - fr[a].t < 800) return; let n = 0, rest = 0; for (let i = a; i <= b; i++) { n += used[i] ? 1 : 0; rest += lab[i] === 'rest' ? 1 : 0; } if (n > (b - a) * .3 || rest > (b - a) * .5) return; out.push({ at: a, it: { unsure: true, near: this.near(this.mean(fr.slice(a, b + 1)), my) } }); });
    out.sort((a, b) => a.at - b.at); const items = out.map(x => x.it).filter((x, i, l) => !(x.unsure && i && l[i - 1].unsure));
    if (!items.length) { const q = this.steps(fr), g = q ? dyn.map(s => ({ my: s, d: Math.min(...s.ex.map(e => this.dtw(q, e))) })).filter(x => x.d < 1).sort((a, b) => a.d - b.d).slice(0, 2) : [], h = this.mean(fr.slice(-6)); return [{ unsure: true, near: [...g, ...this.near(h, my)].slice(0, 3) }]; }
    return items;
  },
  /** up to 3 known signs that look most like this hand */
  near(hold, my, not) {
    const H = hold.filter(Boolean); if (!H.length) return []; const l = Object.keys(this.BUILT).filter(k => k !== 'hello').map(id => { const n = this.norm(this.tpl(id)); return { id, d: Math.min(...H.map(A => Math.min(this.shape(A, n), this.shape(A, n, true)))) }; });
    my.filter(s => s.still).forEach(s => l.push({ my: s, d: Math.min(...s.ex.map(e => this.still(hold, e))) - .08 })); return l.filter(x => x.d < .75 && !(not && (x.id ? x.id === not.id || not.ask?.includes(x.id) : x.my === not.my))).sort((a, b) => a.d - b.d).slice(0, 3);
  },

  /* ---- teaching ---- */
  /** one example: the frames from "Go" to the end */
  example(fr) {
    fr = fr.filter(f => f.h.some(Boolean)); if (fr.length < 3) return null; const last = fr[fr.length - 1].t, q = this.steps(fr); let tail = fr.filter(f => last - f.t < 700); const H = this.holds(fr, .3), l = H[H.length - 1]; if (l && fr[l[1]].t > last - 900) tail = fr.slice(l[0], l[1] + 1);
    const hold = this.mean(tail), L = {}; tail.forEach(f => { const x = f.l.find((y, k) => f.h[k] && y && y !== 'rest') || ''; L[x] = (L[x] || 0) + 1; }); const n = q.n === 2 && hold.length === 2 ? 2 : 1, r = v => Math.round(v * 1000) / 1000, pack = v => v && { a: r(v.a), x: r(v.x), y: r(v.y), p: v.p.map(r) }, s = n === 2 ? (hold[0].s + hold[1].s) / 2 : 1;
    const wave = this.waves(fr, fr.map(() => 0)).length > 0; return { n, ext: r(q.ext), path: r(q.path), q: q.q.map(x => [pack(x[0]), n === 2 ? pack(x[1]) : null]), hold: hold.slice(0, n).map(v => ({ ...pack(v), x: 0, y: 0, s: 1 })), rel: n === 2 ? [r((hold[1].x - hold[0].x) / s), r((hold[1].y - hold[0].y) / s)] : null, bl: wave ? 'hello' : Object.entries(L).sort((a, b) => b[1] - a[1])[0]?.[0] || '' };
  },
  exd(a, b, still) { if (!still) return this.dtw(a, b); if (a.n !== b.n) return 9; const h = a.n === 2 ? [{ ...a.hold[0], x: 0, y: 0 }, { ...a.hold[1], x: a.rel[0], y: a.rel[1] }] : a.hold; return this.still(h, b); },
  /** three examples → a sign, or null when they are not alike */
  learn(ex, text) {
    if (ex.length < 3 || ex.some(e => !e)) return null; const still = ex.reduce((a, e) => a + Math.max(e.ext / .6, e.path / 1.3), 0) / ex.length < 1; let far = 0; for (let i = 0; i < ex.length; i++) for (let j = i + 1; j < ex.length; j++) far = Math.max(far, this.exd(ex[i], ex[j], still)); if (far > (still ? .34 : .4)) return null;
    const c = {}; ex.forEach(e => { c[e.bl] = (c[e.bl] || 0) + 1; }); const bl = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; return { id: 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), text: String(text).trim().slice(0, 60), still, bl: bl[1] > 1 ? bl[0] : '', thr: Math.round((still ? Math.min(.34, Math.max(.2, far * 1.5)) : Math.min(.42, Math.max(.26, far * 1.5))) * 1000) / 1000, ex };
  },
  /** an old sign that a new one could be mixed up with: { id } or { my } */
  like(s, my) {
    let best = null, bd = 1; for (const o of my) { if (o.still !== s.still || o.text.toLowerCase() === s.text.toLowerCase()) continue; const d = Math.min(...s.ex.flatMap(a => o.ex.map(b => this.exd(a, b, s.still)))) / Math.max(o.thr, s.thr); if (d < bd) { bd = d; best = { my: o }; } } if (best) return best; if (s.ex[0].n === 2) return null;
    return s.bl === 'hello' ? { id: 'hello' } : s.still && s.bl ? { id: s.bl === 'open' ? 'stop' : s.bl } : null;
  },
};

/* ------------------------------------------------------------ my signs: this phone only */
const SignDB = {
  NAME: 'himmapod-signs', db: null,
  open() { if (this.db) return Promise.resolve(this.db); return new Promise((res, rej) => { let r; try { r = indexedDB.open(this.NAME, 1); } catch (e) { return rej(e); } r.onupgradeneeded = () => { r.result.createObjectStore('signs', { keyPath: 'id' }); r.result.createObjectStore('meta'); }; r.onsuccess = () => { this.db = r.result; this.db.onversionchange = () => { this.db.close(); this.db = null; }; res(this.db); }; r.onerror = () => rej(r.error); r.onblocked = () => rej(new Error('blocked')); }); },
  async tx(store, mode, fn) { const db = await this.open(); return new Promise((res, rej) => { const x = db.transaction(store, mode), r = fn(x.objectStore(store)); x.oncomplete = () => res(r ? r.result : null); x.onerror = x.onabort = () => rej(x.error || new Error('db')); }); },
  all() { return this.tx('signs', 'readonly', s => s.getAll()); }, put(v) { return this.tx('signs', 'readwrite', s => s.put(v)); }, del(id) { return this.tx('signs', 'readwrite', s => s.delete(id)); }, wipe() { return this.tx('signs', 'readwrite', s => s.clear()); },
  seen() { return this.tx('meta', 'readonly', s => s.get('told')); }, told() { return this.tx('meta', 'readwrite', s => s.put(true, 'told')); },
};

const SgIC = ((p) => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, `<svg viewBox="0 0 24 24" aria-hidden="true">${v}</svg>`])))({
  back: '<path d="M14.500 5.500L8 12l6.500 6.500"/>', left: '<path d="M20 12H4.500M11 5l-7 7 7 7"/>', right: '<path d="M4 12h15.500M13 5l7 7-7 7"/>', up: '<path d="M12 20V4.500M5 11l7-7 7 7"/>', down: '<path d="M12 4v15.500M5 13l7 7 7-7"/>',
  back2: '<path d="M4 4l5.500 5.500M9.500 5v4.500H5M20 4l-5.500 5.500M14.500 5v4.500H19M4 20l5.500-5.500M9.500 19v-4.500H5M20 20l-5.500-5.500M14.500 19v-4.500H19"/>', closer: '<path d="M9.500 9.500L4 4M4 8.500V4h4.500M14.500 9.500L20 4M15.500 4H20v4.500M9.500 14.500L4 20M4 15.500V20h4.500M14.500 14.500L20 20M15.500 20H20v-4.500"/>', dark: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/>', good: '<path d="M4 12.500 9.500 18 20 6.500"/>', read: '<path d="M5 7h14M5 12h14M5 17h8"/>',
  flip: '<path d="M4 9a8 8 0 0 1 14-3l2 2M20 3.500V8h-4.500M20 15a8 8 0 0 1-14 3l-2-2M4 20.500V16h4.500"/>', cam: '<path d="M4 8.500h3.500L9 6h6l1.500 2.500H20V19H4z"/><circle cx="12" cy="13.300" r="3.300"/>', lock: '<rect x="5" y="10.500" width="14" height="10" rx="3"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500M12 14.500v2.500"/>', key: '<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M7 10h.01M11 10h.01M15 10h.01M8 14h8"/>', bin: '<path d="M5 7h14M10 7V4.500h4V7M7 7l1 13h8l1-13"/>', mic: '<rect x="9" y="3.500" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>', plus: '<path d="M12 5v14M5 12h14"/>', again: '<path d="M19 12a7 7 0 1 1-2.500-5.400M19 4v4h-4"/>',
});
/** a small friendly drawing of a hand, made from the same 21 points that the camera finds */
function sgDraw(q, o = {}) {
  let x0 = 9, x1 = -9, y0 = 9, y1 = -9; q.forEach(p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }); const S = SgCore.size(q), k = 74 / Math.max(x1 - x0 + .3 * S, y1 - y0 + .3 * S), w = .235 * S * k, X = p => (50 + (p[0] - (x0 + x1) / 2) * k).toFixed(1) + ' ' + (50 + (p[1] - (y0 + y1) / 2) * k).toFixed(1);
  const wr = (a, b, m) => [q[0][0] + (q[a][0] - q[b][0]) * m, q[0][1] + (q[a][1] - q[b][1]) * m], pt = i => i === 'a' ? wr(5, 17, .16) : i === 'b' ? wr(17, 5, .42) : q[i], line = l => 'M' + l.map(i => X(pt(i))).join('L'), both = (d, wd, z) => `<path class="o" d="${d}${z || ''}" stroke-width="${(wd + 4.500).toFixed(1)}"/>`, fill = (d, wd, z) => `<path class="${z ? 'f' : 's'}" d="${d}${z || ''}" stroke-width="${wd.toFixed(1)}"/>`;
  const fin = [[5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]], up = fin.filter(f => SgCore.d(q[f[3]], q[0]) > SgCore.d(q[f[1]], q[0])), dn = fin.filter(f => !up.includes(f)), palm = line(['a', 1, 5, 9, 13, 17, 'b']), th = line([1, 2, 3, 4]);
  return `<svg class="sghand" viewBox="0 0 100 100" aria-hidden="true">${up.map(f => both(line(f), w)).join('')}${both(palm, w * 1.05, 'Z')}${both(th, w)}${up.map(f => fill(line(f), w)).join('')}${fill(th, w)}${fill(palm, w * 1.05, 'Z')}${dn.map(f => both(line(f), w * .86) + fill(line(f), w * .86)).join('')}${dn.length ? both(th, w) + fill(th, w) : ''}${o.wave ? '<path class="m" d="M11 40q-6 10 0 20M89 40q6 10 0 20M4 44q-3 6 0 12M96 44q3 6 0 12"/>' : ''}${{ v: '<path class="m" d="M91 34v32M85 41l6-7 6 7M85 59l6 7 6-7"/>', d: '<path class="m" d="M91 30v40M84 62l7 8 7-8"/>', o: '<path class="m" d="M88 30a24 24 0 1 1-13-7M74 15l3 9-9 3"/>' }[o.go] || ''}</svg>`;
}
const sgUn = (v) => { const c = Math.cos(v.a), s = Math.sin(v.a), q = [[0, 0, 0]]; for (let i = 0; i < 40; i += 2) q.push([v.p[i] * c - v.p[i + 1] * s, v.p[i] * s + v.p[i + 1] * c, 0]); return q; };   // stored numbers → points

/* ------------------------------------------------------------ the page */
const Sign = {
  el: null, view: '', my: [], known: false, front: true, manual: false,   // manual = the test gives the hands, no hand finder
  stream: null, H: null, loading: null, run: 0, timer: 0, wake: null, wbusy: false,
  can() { return !!(window.isSecureContext && navigator.mediaDevices?.getUserMedia && window.WebAssembly && window.indexedDB); },
  isOpen() { return !!(this.el && this.el.classList.contains('show')); },
  // The reply path always waits for an explicit camera tap, including return visits.
  child() { return AskFit.locked() || (!AskFit.S().parentMode && AskFit.kid() && (this.reply || State.get().user.role !== 'parent' || HearingHelp.on())); },
  async open(mode = '', words = '') {
    if (McLocked() || this.isOpen()) return; if (!this.el) { this.el = mcLayer('sign'); this.el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'sgMean') { e.preventDefault(); Act['sg-next'](); } }); } this.el.setAttribute('aria-label', t('sgT')); if (UI.sheetOpen) UI.closeSheet(); try { window.Hands?.on && window.Hands.stop?.(); if (Mic.active) Mic.listen(); } catch (e) { } Speech.stop();
    this.reply = !!mode; this.staffWords = words; this.draft = '';
    // Leave the conversation in its own DOM, never in chat or storage.
    this.captions = Fit.isOpen() && Fit.view === 'listens';
    if (this.captions) { Fit.run++; Cap.stop(true); Cap.wait = 0; Fit.el.classList.add('fl-covered'); }
    document.body.appendChild(this.el); this.el.classList.add('show'); document.body.classList.add('board-open'); this.res = null; this.known = false;
    this.go(['request','staff','write'].includes(mode) ? mode : 'start'); const r = this.run; this.awake(true);
    if (this.view !== 'start') return;
    try { const all = await SignDB.all(); this.my = all || []; this.known = !!(await SignDB.seen()); } catch (e) { this.my = []; }
    if (!this.reply && r === this.run && this.isOpen() && this.known && this.can()) this.go('live');   // the sentence was read before: this tap opens the camera
  },
  close() { if (!this.el) return; this.run++; this.stopCam(); this.el.classList.remove('show'); this.el.innerHTML = ''; this.view = ''; this.rec = this.teach = this.res = null; this.awake(false); if (Mic.active) try { Mic.listen(); } catch (e) { } Speech.stop(); if (this.captions) Fit.el?.classList.remove('fl-covered');
    this.captions = this.reply = false; this.staffWords = this.draft = this.fromWrite = '';
    if (!MyCard.isOpen() && !HelpCard.isOpen() && !Fit.isOpen()) document.body.classList.remove('board-open');
  },
  /** one page back. false = nothing left: the page closes */
  back() { const v = this.view, on = this.known && !this.reply ? 'live' : 'start';
    if (v === 'staff') { if (!this.fromWrite && !this.res) return false; this.go(this.fromWrite ? 'write' : 'res'); return true; }
    if (v === 'write') { if (!this.fromWrite || this.fromWrite === 'write') return false; this.go(this.res ? 'res' : 'start'); this.fromWrite = ''; return true; }
    if (v === 'res' || v === 'saved') this.go(on); else if (v === 'list') this.go(this.res ? 'res' : on); else if (v === 'pick') this.go(this.from === 'list' ? 'list' : this.res ? 'res' : on); else if (['teach', 'near'].includes(v) || (v === 'err' && this.teach)) this.go('pick'); else return false; return true; },
  async awake(on) { try { if (on && navigator.wakeLock && !this.wake && !this.wbusy) { this.wbusy = true; const l = await navigator.wakeLock.request('screen'); this.wbusy = false; if (!this.isOpen()) { l.release(); return; } this.wake = l; l.addEventListener?.('release', () => { if (this.wake === l) this.wake = null; }); } else if (!on && this.wake) { const l = this.wake; this.wake = null; await l.release(); } } catch (e) { this.wbusy = false; } },
  say(s) { if (this.child()) return; try { Speech.nice(s); } catch (e) { } },

  /* ---- camera and hand finder ---- */
  stopCam() { clearTimeout(this.timer); if (this.stream) this.stream.getTracks().forEach(x => x.stop()); this.stream = null; const v = this.el && this.el.querySelector('video'); if (v) v.srcObject = null; },
  async startCam() {
    const r = ++this.run, stale = () => r !== this.run || !this.isOpen() || document.hidden || McLocked(); this.stopCam(); this.reset(); if (!this.can()) return this.fail('sgOld'); this.show('ready');
    let s; try { s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: this.front ? 'user' : 'environment' }, width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 24, max: 30 } } }); }
    catch (e) { if (r !== this.run) return; return this.fail(e?.name === 'NotAllowedError' || e?.name === 'SecurityError' ? 'off' : e?.name === 'NotFoundError' || e?.name === 'OverconstrainedError' ? 'sgNoCam' : 'sgBusy'); }
    if (stale()) { s.getTracks().forEach(x => x.stop()); return; } this.stream = s; s.getVideoTracks()[0].addEventListener('ended', () => { if (this.stream === s) { this.stopCam(); this.fail('sgBusy'); } });
    if (!this.known) { this.known = true; SignDB.told().catch(() => { }); }
    const face = s.getVideoTracks()[0].getSettings?.().facingMode; this.mirror = face ? face !== 'environment' : this.front; const v = this.el.querySelector('video'), box = this.el.querySelector('.sgmir'); if (!v) return; box.classList.toggle('on', this.mirror); v.srcObject = s; try { await v.play(); } catch (e) { } if (stale()) return;
    if (!this.manual) { try { await this.load(p => { const b = r === this.run && this.el.querySelector('.sgbar i'); if (b) b.style.transform = `scaleX(${p.toFixed(3)})`; }); } catch (e) { console.warn('sign language: the hand finder', e && e.message); if (r !== this.run) return; this.stopCam(); return this.fail('sgLoad'); } if (stale()) return; }
    this.live = true; this.el.querySelector('.sgbar')?.remove(); this.show('none', true); if (!this.manual) this.loop(r, v);
  },
  FILES: { 'hands.js': 46, 'hands_solution_packed_assets_loader.js': 8, 'hands_solution_packed_assets.data': 4327, 'hand_landmark_lite.tflite': 2071, 'hands.binarypb': 1 },
  /** our own copy, one time in a visit: every file is checked while it comes, so a problem is seen at once */
  load(tell) {
    this.tell = tell; if (this.H) return Promise.resolve(this.H); if (this.loading) return this.loading; const urls = {};
    const simd = WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])), w = simd ? 'hands_solution_simd_wasm_bin' : 'hands_solution_wasm_bin', F = { ...this.FILES, [w + '.js']: 276, [w + '.wasm']: 6000 }, all = Object.values(F).reduce((a, b) => a + b, 0) * 1000; let got = 0; const base = new URL('vendor/hands/', document.baseURI).href;
    const one = async n => { const r = await fetch(base + n); if (!r.ok) throw new Error(n + ' ' + r.status); let b; if (r.body?.getReader) { const g = r.body.getReader(), l = []; for (; ;) { const { done, value } = await g.read(); if (done) break; l.push(value); got += value.length; this.tell?.(Math.min(.92, got / all * .92)); } b = l; } else b = [await r.arrayBuffer()]; const blob = new Blob(b, { type: n.endsWith('.js') ? 'text/javascript' : n.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream' }); if (blob.size < 400 || (n.endsWith('.js') && /^\s*</.test(await blob.slice(0, 40).text()))) throw new Error(n + ' is not right'); urls[n] = URL.createObjectURL(blob); };
    const limit = (p, s) => { let k; return Promise.race([p, new Promise((_, no) => { k = setTimeout(() => no(new Error('too slow')), s * 1000); })]).finally(() => clearTimeout(k)); };
    const all2 = async () => {
      await Promise.all(Object.keys(F).map(one));
      // MediaPipe calls itself window.Hands, and so does our hands-free talk: ours is put back at once
      const had = Object.getOwnPropertyDescriptor(window, 'Hands'); let C; try { await new Promise((ok, no) => { const s = document.createElement('script'); s.src = urls['hands.js']; s.onload = () => { C = window.Hands; if (had) Object.defineProperty(window, 'Hands', had); else delete window.Hands; s.remove(); ok(); }; s.onerror = () => no(new Error('hands.js')); document.head.appendChild(s); }); } finally { if (typeof C !== 'function') throw new Error('no Hands'); }
      const H = new C({ locateFile: f => urls[f] || base + f }); H.setOptions({ selfieMode: false, maxNumHands: 2, modelComplexity: 0, minDetectionConfidence: .55, minTrackingConfidence: .5 }); H.onResults(x => { this.out = x; }); await H.initialize(); const c = document.createElement('canvas'); c.width = 64; c.height = 48; c.getContext('2d').fillRect(0, 0, 64, 48); await H.send({ image: c }); this.tell?.(1); this.H = H; return H;   // the first picture is slow: it is an empty one
    };
    this.loading = limit(all2(), 150).finally(() => { this.loading = null; Object.values(urls).forEach(u => URL.revokeObjectURL(u)); }); return this.loading;
  },
  /** the hand finder needs a lot of memory: it goes when the page is closed and the app is left */
  free() { if (!this.H || this.isOpen() || this.loading) return false; const H = this.H; this.H = this.out = null; try { H.close(); } catch (e) { } return true; },
  loop(r, v) {
    let bad = 0, lumaAt = 0, luma = null; const c = document.createElement('canvas'); c.width = 16; c.height = 12; const g = c.getContext('2d', { willReadFrequently: true });
    const next = ms => { this.timer = setTimeout(step, ms); }; const step = async () => {
      if (r !== this.run || !this.stream) return; if (McLocked()) return Sign.close(); if (v.readyState < 2 || !v.videoWidth) return next(120); const t0 = performance.now();
      try {
        if (t0 - lumaAt > 500) { lumaAt = t0; g.drawImage(v, 0, 0, 16, 12); const d = g.getImageData(0, 0, 16, 12).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; luma = s / 192; }
        this.out = null; await this.H.send({ image: v }); if (r !== this.run) return; const o = this.out; this.feed({ hands: o?.multiHandLandmarks || [], luma, w: v.videoWidth, h: v.videoHeight }, performance.now()); bad = 0;
      } catch (e) { if (r !== this.run) return; if (++bad > 4) { console.warn('sign language', e && e.message); this.H = null; this.stopCam(); return this.fail('sgLoad'); } }
      const took = performance.now() - t0; next(Math.max(6, 44 - took, took * .22));   // up to 22 pictures a second, so quick movements are seen, and time to breathe on a slow phone
    }; step();
  },

  /* ---- what the hands do ---- */
  reset() { this.live = false; this.now = ''; this.dt = 90; this.prev = 0; this.rec = null; this.tr = [null, null]; this.lost = [0, 0]; this.anchor = null; this.moved = 0; this.seen = 0; this.cand = ''; this.candAt = 0; this.hint = ''; this.sp = this.sp || { at: -1e9, k: '' }; this.sp.k = ''; this.phase = 'hand'; },
  /** result = { hands: [21 × { x, y, z }], luma, w, h } in the camera's own picture (not mirrored), time in ms */
  feed(res, time) {
    if (!this.live || !this.isOpen()) return; if (this.prev) this.dt += (Math.min(1500, time - this.prev) - this.dt) * .25; this.prev = time; const slow = Math.max(1, this.dt / 160), w = res.w || 480, ht = res.h || 640, box = this.el.querySelector('.sgcam'), bw = box?.clientWidth || w, bh = box?.clientHeight || ht, k = Math.max(bw / w, bh / ht), ox = (w * k - bw) / 2, oy = (ht * k - bh) / 2;
    const px = (res.hands || []).slice(0, 2).map(l => (l.pts || l).map(p => [(Array.isArray(p) ? p[0] : p.x) * w * k - ox, (Array.isArray(p) ? p[1] : p.y) * ht * k - oy, ((Array.isArray(p) ? p[2] : p.z) || 0) * w * k])).filter(q => q.length === 21 && q.every(p => p.every(Number.isFinite))).sort((a, b) => SgCore.size(b) - SgCore.size(a));   // as on the screen
    const view = px.map(q => q.map(p => [p[0] / bw, p[1] / bh])), g = SgCore.guide(view, res.luma, this.mirror, bw / bh);
    // each hand keeps its own place in the list, and its points are made calm
    const slot = [null, null]; px.forEach(q => { const near = [0, 1].map(i => slot[i] ? 1e9 : this.tr[i] ? Math.hypot(this.tr[i][0][0] - q[0][0], this.tr[i][0][1] - q[0][1]) : 1e6 + i); slot[near[0] <= near[1] ? 0 : 1] = q; });
    [0, 1].forEach(i => { if (slot[i]) { const o = this.tr[i], S = SgCore.size(slot[i]); if (o && Math.hypot(o[0][0] - slot[i][0][0], o[0][1] - slot[i][0][1]) < 2 * S) slot[i] = slot[i].map((p, n) => p.map((x, j) => o[n][j] + (x - o[n][j]) * (Math.hypot(o[n][0] - p[0], o[n][1] - p[1]) > .12 * S ? .92 : .65))); this.tr[i] = slot[i]; this.lost[i] = time; } else if (this.tr[i] && time - this.lost[i] > 350 * slow) this.tr[i] = null; });
    if (this.any = !!px.length) { const i = slot[0] ? 0 : 1, q = slot[i], S = SgCore.size(q), A = this.anchor; let m = 9; if (A && A.i === i) { m = 0; for (let n = 0; n < 21; n++) m += Math.hypot(A.q[n][0] - q[n][0], A.q[n][1] - q[n][1]); m /= 21 * S; } const v = SgCore.hand(q), z = A?.v, fine = z && (Math.abs(v.n - z.n) > .24 || Math.abs(v.e - z.e) > .3 || Math.abs(v.ky - z.ky) / S > .12); if (m > .3 || fine || (this.seen && time - this.seen > 600 * slow)) { this.anchor = { i, q, v }; this.moved = time; } this.seen = time; } else if (this.anchor && time - this.seen > 600 * slow) this.anchor = null;
    const fine = g === 'good', fr = fine ? { t: time, h: slot.map(q => q && SgCore.norm(q)), l: slot.map(q => q ? SgCore.label(q) : ''), op: slot.map(q => !!q && SgCore.open(q)), tip: slot.map(q => q ? (q[12][0] + q[9][0]) / 2 : 0), m: slot.map(q => q && SgCore.hand(q)) } : null;
    this.paint(slot, fine); if (this.teach) this.teachStep(fr, time, g); else this.signStep(fr, time, g);
  },
  signStep(fr, time, g) {
    if (fr) { if (!this.rec) this.rec = { fr: [], at: time }; this.rec.fr.push(fr); } const R = this.rec; if (R && time - this.seen > 900 && R.fr[R.fr.length - 1].t - R.at < 350) this.rec = null;   // only a hand that went by
    const on = this.rec, away = on && !this.any, still = !on ? 0 : away ? (time - this.seen) / 1000 : (time - Math.max(this.moved, on.at)) / 1000, need = away ? SgCore.GONE * Math.max(1, this.dt / 160) : Math.max(SgCore.STOP, Math.min(4, (on && on.fr.length < 5 ? 6 : 4) * this.dt / 1000));   // a very slow phone: she waits until she has enough pictures
    this.ring(still > .4 ? still / need : 0); this.quick(time);
    this.hintStep(on && !this.any && g !== 'dark' ? 'read' : g, time);
    if (on && (still >= need || time - on.at > 40000 || on.fr.length > 900)) this.finish();
  },
  /** the words at once: the signs so far are read again and again while the hand still moves, and what is clear stands in big letters under the camera.
      Only a sign that was the same two times in a row is shown. Nothing is spoken here: that needs the yes */
  quick(time) {
    const R = this.rec, box = this.el.querySelector('.sgnow'); if (!R) { if (this.now) { this.now = ''; box?.replaceChildren(); } return; } if (R.fr.length < 3 || time - (R.q || 0) < (R.cost > 30 ? 400 : 110)) return; R.q = time;
    const t0 = performance.now(), it = SgCore.read(R.fr, this.my).filter(x => x.id || x.my); R.cost = performance.now() - t0; const k = it.map(x => x.my ? 'm' + x.my.id : x.id).join(); if (k !== R.k) { R.k = k; return; } if (!k || k === this.now) return;
    const more = k.length > (this.now || '').length; this.now = k; if (box) { box.innerHTML = `<b dir="auto">${h(this.sentence(it))}</b>`; if (more) buzz(35); }
  },
  finish() { const f = this.rec.fr; this.rec = null; this.live = false; buzz([30, 60, 30]); this.res = { items: SgCore.read(f, this.my), sorry: false, said: false }; this.go('res'); },
  WAIT: 700, EVERY: 4000,
  BUZZ: { none: [40], left: [40, 70, 40], right: [40, 70, 40, 70, 40], up: [130], down: [130, 70, 130], back: [220], closer: [90, 60, 90], dark: [320], good: [30] },
  /** a hint is shown when it did not change for 0.7 s (a good hand: 0.25 s), so nothing jumps. Her voice: the same, and at most once in 4 s. */
  hintStep(k, time) {
    if (k !== this.cand) { this.cand = k; this.candAt = time; } const steady = time - this.candAt; if (this.hint !== k && steady >= (k === 'good' || k === 'read' ? 250 : this.WAIT)) { this.show(k); if (this.BUZZ[k]) buzz(this.BUZZ[k]); }
    if (k !== 'read' && !(k === 'good' && this.now) && this.hint === k && steady >= this.WAIT && this.sp.k !== k && time - this.sp.at >= this.EVERY && !Speech.speaking && !this.reply) { this.sp = { at: time, k }; this.say(t('sg_' + k)); }
  },
  show(k, quiet) {
    this.hint = quiet ? '' : k; const b = this.el.querySelector('.sgsay'), c = this.el.querySelector('.sgcam'); if (!b) return; const ok = k === 'good' || k === 'read', wait = k === 'ready'; b.className = 'sgsay ' + (wait ? 'wait' : ok ? 'ok' : 'do'); b.dataset.k = k; b.innerHTML = `${k === 'none' ? sgDraw(SgCore.tpl('n5')) : wait ? '<i class="sgdots" aria-hidden="true"><i></i><i></i><i></i></i>' : SgIC[k === 'back' ? 'back2' : k]}<b>${h(t(wait ? 'sgReady' : 'sg_' + k))}</b>`; if (c) c.className = 'sgcam ' + (wait ? '' : ok ? 'ok' : 'do');
  },
  ring(p) { const r = this.el.querySelector('.sgring'); if (!r) return; r.classList.toggle('on', p > 0); r.querySelector('.v').style.strokeDashoffset = (100 - Math.min(1, p) * 100).toFixed(1); },
  paint(hands, ok) {
    const c = this.el.querySelector('.sgcam canvas'); if (!c) return; const d = Math.min(2, window.devicePixelRatio || 1), w = Math.round(c.clientWidth * d), ht = Math.round(c.clientHeight * d); if (c.width !== w || c.height !== ht) { c.width = w; c.height = ht; } const g = c.getContext('2d'); g.clearRect(0, 0, w, ht); g.lineCap = 'round'; g.globalAlpha = ok ? 1 : .55;
    for (const q of hands) { if (!q) continue; const S = SgCore.size(q) * d, lw = Math.max(2, S * .045); for (const [col, ww] of [['#04382acc', lw * 1.9], [ok ? '#4fe0a8' : '#ffd25c', lw]]) { g.strokeStyle = col; g.lineWidth = ww; g.beginPath(); for (const [a, b] of SgCore.EDGES) { g.moveTo(q[a][0] * d, q[a][1] * d); g.lineTo(q[b][0] * d, q[b][1] * d); } g.stroke(); } g.fillStyle = '#f2fff9'; for (const p of q) { g.beginPath(); g.arc(p[0] * d, p[1] * d, lw * 1.05, 0, 7); g.fill(); } } g.globalAlpha = 1;
  },

  /* ---- teaching: 3 times, "Go", then still ---- */
  teachStep(fr, time, g) {
    const T = this.teach; if (T.pause > time) { this.ring(0); return; }
    if (!T.go) { this.ring(0); this.hintStep(g, time); const ready = fr && time - Math.max(this.moved, T.from || 0) > 600; if (!T.from) T.from = time; if (ready && time - T.from > 900) { T.go = time; T.fr = []; T.mv = 0; this.step('go'); buzz([60, 50, 60]); this.say(t('sgGo')); } return; }
    if (fr) T.fr.push(fr); if (this.moved > T.go + 120) T.mv = this.moved; const still = (time - Math.max(T.go, this.moved)) / 1000, need = T.mv ? SgCore.TEACH_STOP : SgCore.TEACH_WAIT; this.ring(still > .3 ? still / need : 0);
    if (time - T.go > 15000) { T.go = 0; T.from = time; return this.step('hand'); }
    if (still < need) return; const e = SgCore.example(T.fr); T.go = 0; T.from = 0; T.fr = []; if (!e) return this.step('hand'); T.ex.push(e); buzz([30, 60, 30]);
    if (T.ex.length < 3) { T.pause = time + 1500; this.step('again'); this.say(t('sgGood1')); return; }
    const s = SgCore.learn(T.ex, T.text); if (!s) { T.ex = []; T.pause = time + 3200; this.step('diff'); this.say(t('sgDiff')); return; }
    T.sign = s; this.live = false; const like = SgCore.like(s, this.my); if (like && this.word(like).toLowerCase() !== s.text.toLowerCase()) { T.like = like; this.go('near'); this.say(t('sgLike', { w: this.word(like) })); } else this.keep();
  },
  /** the calm line under the camera while teaching */
  step(k) { const T = this.teach, e = this.el.querySelector('.sgstep'); if (!e || !T) return; const n = Math.min(3, T.ex.length + 1); e.dataset.k = k; e.innerHTML = `<span class="sg3" role="img" aria-label="${h(t('sgOf', { n }))}">${[0, 1, 2].map(i => `<i class="${i < T.ex.length ? 'on' : i === T.ex.length ? 'now' : ''}">${i < T.ex.length ? SgIC.good : i + 1}</i>`).join('')}</span><b>${h(k === 'go' ? t('sgGo') : k === 'again' ? t('sgGood1') : k === 'diff' ? t('sgDiff') : t('sgHand'))}</b>${k === 'go' ? `<small>${h(t('sgGoL'))}</small>` : ''}`; e.classList.toggle('go', k === 'go'); },
  async keep() { const T = this.teach, s = T.sign, r = this.run; try { await SignDB.put(s); } catch (e) { UI.toast(t('sgNoSave'), 7000); if (r === this.run) this.go('pick'); return; } if (!this.my.some(x => x.id === s.id)) this.my.push(s); try { navigator.storage?.persist?.().catch(() => { }); } catch (e) { } if (r !== this.run || !this.isOpen()) return; this.savedSign = s; this.go('saved'); },
  /** used by "Delete all" in Settings too */
  async wipe() { this.my = []; await SignDB.wipe(); },

  /* ---- words ---- */
  word(x) { return x.my ? x.my.text : /^n\d$/.test(x.id) ? x.id.slice(1) : t('sg_' + x.id); },
  pic(x) { return x.my ? sgDraw(sgUn(x.my.ex[0].hold[0])) : sgDraw(SgCore.tpl(x.id), { wave: x.id === 'hello', go: SgCore.MOVES[x.id]?.[2] }); },
  speakResult() {
    const result = this.res;
    if (this.child() || !result || result.sorry || result.items.some(x => x.unsure || x.ask)) return;
    // Learned signs can contain private words. Play only matching local clips.
    // Leave the first-play button in place if playback fails.
    Speech.speak(this.sentence(), () => {
      if (this.isOpen() && this.view === 'res' && this.res === result && !result.said) {
        result.said = true; this.draw();
      }
    }, null, true);
  },
  sentence(list = this.res.items) { let s = ''; for (const x of list) { if (x.unsure || x.ask) { s += (s ? ' ' : '') + '…'; continue; } const w = this.word(x), num = !!x.id && /^n\d$/.test(x.id); if (num && /\d\.$/.test(s)) s = s.slice(0, -1) + ' ' + w + '.'; else s += (s ? ' ' : '') + (/[.!?؟…]$/.test(w) ? w : w + '.'); } return s; },

  /* ---- pages ---- */
  go(v) { this.run++; this.stopCam(); this.live = false; if (v !== 'teach' && v !== 'near') this.teach = null; if (v === 'live' || v === 'start') this.res = null; Speech.stop(); if (Mic.active) try { Mic.listen(); } catch (e) { } this.view = v; this.draw(); if (v === 'live' || v === 'teach') this.startCam(); },
  fail(k) { this.stopCam(); this.live = false; this.view = 'err'; this.err = k; this.draw(); },
  head(title) { return `<div class="mchead sghead"><button class="iconbtn" data-act="sg-back" aria-label="${h(t('ezBack'))}">${SgIC.back}</button><h1>${h(title || t('sgT'))}</h1><button class="sgsos" data-act="open-ecard">${ICON.sos}<span>${h(t('sgEm'))}</span></button></div>`; },
  btn(act, icon, key, cls = '', data = '') { return `<button class="btn ${cls}" data-act="${act}" ${data}>${icon || ''}<span>${h(t(key))}</span></button>`; },
  cam() { return `<div class="sgcam" role="img" aria-label="${h(t('sgCamT'))}"><div class="sgmir ${this.front ? 'on' : ''}"><video playsinline muted autoplay></video><canvas></canvas></div><svg class="sgring" viewBox="0 0 40 40" aria-hidden="true"><circle class="b" cx="20" cy="20" r="15.900"/><circle class="v" cx="20" cy="20" r="15.900" pathLength="100"/></svg><button class="sgflip" data-act="sg-flip" aria-label="${h(t('sgFlip'))}">${SgIC.flip}</button><div class="sgbar"><i></i></div></div>`; },
  picks(list, i) { return `<div class="sgpick">${list.map((x, n) => `<button data-act="sg-pick" data-i="${i}" data-n="${n}">${this.pic(x)}<b dir="auto">${h(this.word(x))}</b></button>`).join('')}</div>`; },
  draw() {
    const v = this.view, B = this.btn, w = this.el; let x = '';
    const priv = `<p class="sgpriv">${SgIC.lock}<span>${h(t('sgPriv'))}</span></p>`, foot = c => `<div class="sgfoot">${c}</div>`;
    if (v === 'request' || v === 'staff') {
      const request = v === 'request';
      x = this.head(t(request ? 'sgInterp' : 'sgWords')) +
        '<div class="sgsaid sgcard"><b dir="auto">' + h(request ? t('sgRequest') : this.staffWords) + '</b></div>' +
        (request ? '<p class="sgnote">' + h(t('sgPrivate')) + '</p>' : '') +
        foot((request ? B('sg-captions', '', 'sgCaptions', 'sgyes') : '') +
          B('sg-done', SgIC.back, this.captions ? 'sgReturn' : 'sgDone', request ? '' : 'sgyes'));
    } else if (v === 'write') {
      x = this.head(t('sgTypeReply')) + '<textarea id="sgDraft" dir="auto" class="input" maxlength="300" rows="4" autocomplete="off" aria-label="' + h(t('sgTypeReply')) + '">' + h(this.draft) + '</textarea>' +
        foot(B('sg-show', '', 'sgShow', 'sgyes') + (this.captions ? B('sg-done', SgIC.back, 'sgReturn') : ''));
    } else if (v === 'start' && this.reply) {
      x = this.head(t('sgReply')) + '<div class="sgsaid sgcard"><div class="sgrow">' + sgDraw(SgCore.tpl('hello'), { wave:true }) + '</div><b>' + h(t('sgOff')) + '</b><p>' + h(t('sgStartQ')) + '</p></div>' + priv +
        foot((this.can() ? B('sg-start', SgIC.cam, 'sgStart', 'sgyes') : '<p class="sgpriv">' + h(t('sgOld')) + '</p>') +
          B('sg-list', '', 'sgBuilt') + (this.can() && !AskFit.locked() ? B('sg-teach', SgIC.plus, 'sgTeach') : '') + B('sg-type', SgIC.key, 'sgType'));
    } else if (v === 'start') x = `${this.head()}<div class="sghero">${sgDraw(SgCore.tpl('hello'), { wave: true })}</div><h2 class="sgbig">${h(t('sgStartQ'))}</h2>${priv}${foot((this.can() ? B('sg-start', SgIC.cam, 'sgStart', 'sgyes') : `<p class="sgpriv">${h(t('sgOld'))}</p>`) + B('sg-list', '', 'sgKnow') + B('sg-type', SgIC.key, 'sgType'))}`;
    else if (v === 'live') x = `${this.head()}${this.cam()}<div class="sgsay wait" role="status" aria-live="polite"></div><div class="sgnow" role="status" aria-live="polite"></div><p class="sgtip">${h(t('sgTip'))}</p>${foot(`<div class="sgtwo">${B('sg-list', '', 'sgKnow')}${B('sg-type', SgIC.key, 'sgType')}</div>`)}`;
    else if (v === 'teach') x = `${this.head(this.teach.text)}${this.cam()}<div class="sgsay wait" role="status" aria-live="polite"></div><div class="sgstep" role="status" aria-live="polite"></div>`;
    else if (v === 'res') { const R = this.res, i = R.items.findIndex(a => a.unsure || a.ask), it = R.items[i], many = R.items.length > 1, s = this.sentence();
      if (R.sorry) { const n = R.items.length === 1 ? R.items[0].near || [] : []; x = `${this.head()}<div class="sgsaid ask"><b>${h(t('sgSorry'))}</b></div>${n.length ? `<h2>${h(t('sgMaybe'))}</h2>${this.picks(n, 0)}` : ''}${foot(B('sg-again', SgIC.again, 'sgAgain', 'sgyes') + B('sg-teach', SgIC.plus, 'sgTeach') + B('sg-type', SgIC.key, 'sgType'))}`; }
      else if (it) { const l = it.ask ? it.ask.map(id => ({ id })) : it.near || []; it.list = l; x = `${this.head()}<div class="sgsaid ask">${many ? `<small>${h(t('sgSaid'))}</small><p dir="auto">${h(s)}</p>` : ''}<b>${h(t(it.ask ? 'sgWhich' : 'sgUnsure'))}</b></div>${it.ask || !l.length ? '' : `<h2>${h(t('sgMaybe'))}</h2>`}${this.picks(l, i)}${foot(B('sg-again', SgIC.again, 'sgAgain', it.ask ? '' : 'sgyes') + B('sg-teach', SgIC.plus, 'sgTeach') + B('sg-type', SgIC.key, 'sgType'))}`; }
      else x = `${this.head()}<div class="sgsaid" aria-live="polite"><small>${h(t('sgSaid'))}</small><b dir="auto">${h(s)}</b><div class="sgrow">${R.items.slice(0, 6).map(a => this.pic(a)).join('')}</div></div>${foot(B('sg-show', '', 'sgShow', 'sgyes') + (this.child() ? '' : B('sg-yes', ICON.speak, R.said ? 'sgAgainSay' : 'sgYes')) + B('sg-type', SgIC.key, 'sgType') + `<div class="sgtwo">${R.said ? '' : B('sg-no', '', 'sgNo')}${B('sg-again', SgIC.again, 'sgAgain')}</div>` + B('sg-teach', SgIC.plus, 'sgTeach'))}`; }
    else if (v === 'list') x = `${this.head()}<h2 class="sgbig sm">${h(t('sgKnow'))}</h2><p class="sgnote">${h(t('sgKnowL'))}</p>${B('sg-teach', SgIC.plus, 'sgTeach', 'primary block')}<h2>${h(t('sgMine'))}</h2>${this.my.length ? `<div class="sgmine">${this.my.map(s => `<div>${this.pic({ my: s })}<b dir="auto">${h(s.text)}</b><button class="btn" data-act="sg-del" data-id="${h(s.id)}" aria-label="${h(t('sgDel') + ': ' + s.text)}">${SgIC.bin}<span>${h(t('sgDel'))}</span></button></div>`).join('')}</div>` : `<p class="sgnote">${h(t('sgNone'))}</p>`}<h2>${h(t('sgBuilt'))}</h2><div class="sggrid">${[...Object.keys(SgCore.BUILT), ...Object.keys(SgCore.MOVES)].map(id => `<div>${this.pic({ id })}<b>${h(this.word({ id }))}</b>${STR.en['sg_' + id + 'L'] ? `<small>${h(t('sg_' + id + 'L'))}</small>` : ''}</div>`).join('')}</div>${this.my.length ? B('sg-delall', SgIC.bin, 'sgDelAll', 'block') : ''}`;
    else if (v === 'pick') x = `${this.head()}<h2 class="sgbig sm"><label for="sgMean">${h(t('sgMeanQ'))}</label></h2><div class="sgin"><input class="input" id="sgMean" maxlength="60" dir="auto" autocomplete="off" enterkeyhint="next" placeholder="${h(t('sgMeanP'))}"><button class="btn" data-act="sg-mic">${SgIC.mic}<span>${h(t('sgMeanMic'))}</span></button></div><div class="sgwords">${['water', 'food', 'toilet', 'pain', 'help', 'home', 'yes', 'no', 'thanks', 'mother', 'father', 'tired'].map(k => `<button data-act="sg-word" data-k="${k}">${h(t('sgq_' + k))}</button>`).join('')}</div><p class="sgpriv">${SgIC.lock}<span>${h(t('sgLocal'))}</span></p>${foot(B('sg-next', '', 'sgNext', 'sgyes'))}`;
    else if (v === 'near') { const T = this.teach; x = `${this.head(T.text)}<div class="sgsaid ask"><div class="sgrow big">${this.pic(T.like)}</div><b>${h(t('sgLike', { w: this.word(T.like) }))}</b></div>${foot(B('sg-redo', SgIC.again, 'sgMakeD', 'sgyes') + B('sg-keep', '', 'sgKeep'))}`; }
    else if (v === 'saved') x = `${this.head()}<div class="sgsaid ok"><div class="sgrow big">${this.pic({ my: this.savedSign })}</div><small>${h(t('sgSavedT'))}</small><b dir="auto">${h(this.savedSign.text)}</b></div><p class="sgpriv">${SgIC.lock}<span>${h(t('sgLocal'))}</span></p>${foot(B('sg-again', SgIC.cam, 'sgTry', 'sgyes') + B('sg-teach', SgIC.plus, 'sgMore'))}`;
    else if (v === 'err') { const off = this.err === 'off'; x = `${this.head()}<div class="sgsaid ask"><b>${h(t(off ? 'sgOffT' : this.err))}</b>${off ? `<p>${h(t(window.HimmaAndroid ? 'sgOffApp' : 'sgOffWeb'))}</p>` : ''}</div>${foot((this.err === 'sgOld' ? '' : B('sg-retry', SgIC.again, 'sgRetry', 'sgyes')) + B('sg-type', SgIC.key, 'sgType'))}`; }
    w.dataset.v = v; w.innerHTML = `<div class="in sg">${x}</div>`; w.scrollTop = 0;
    if (AskFit.locked()) w.querySelectorAll('[data-act=sg-teach],[data-act=sg-del],[data-act=sg-delall]').forEach(b => b.remove());
    if (this.child()) w.querySelector('[data-act=sg-mic]')?.remove();
    if (v === 'write') { w.querySelector('#sgDraft').focus(); return; }
    if (v === 'teach') this.step('hand'); const f = w.querySelector('.iconbtn'); if (f) f.focus({ preventScroll: true });
  },
};
if (Overlays.add) Overlays.add('sign', { get: () => Sign, open: () => Sign.isOpen(), el: () => Sign.el, back: () => Sign.back() });

Act['sg-reply'] = () => Sign.open('reply');
Act['sg-interpreter'] = () => Sign.open('request');
Act['sg-done'] = () => Sign.close();
Act['sg-captions'] = () => {
  const was = Sign.captions;
  Sign.close();
  if (!was) Fit.open('listens');
  else if (Cap.ok()) Cap.start();
};
Act['sg-show'] = () => {
  if (Sign.view === 'write') {
    const field = $('#sgDraft'); if (!field?.value.trim()) return field?.focus();
    Sign.draft = field.value; Sign.staffWords = field.value.trim(); Sign.fromWrite ||= 'write';
  } else {
    if (Sign.view !== 'res' || !Sign.res || Sign.res.sorry || !Sign.res.items.length || Sign.res.items.some(x => x.ask || x.unsure)) return;
    Sign.staffWords = Sign.sentence();
  }
  Sign.go('staff');
};
Act['sg-open'] = () => Sign.open(); Act['sg-back'] = () => { if (!Sign.back()) Sign.close(); };
Act['sg-start'] = () => Sign.go('live'); Act['sg-again'] = () => Sign.go('live'); Act['sg-list'] = () => Sign.go('list'); Act['sg-flip'] = () => { Sign.front = !Sign.front; Sign.startCam(); if (Sign.teach) { Object.assign(Sign.teach, { ex: [], go: 0, from: 0, pause: 0 }); Sign.step('hand'); } };
Act['sg-retry'] = () => { if (Sign.teach) Sign.go('teach'); else Sign.go('live'); };
Act['sg-type'] = () => {
  if (Sign.reply || Sign.view === 'res') { Sign.fromWrite = Sign.view; Sign.go('write'); return; }
  Sign.close(); if (UI.tab !== 'ask') UI.go('ask'); setTimeout(() => Act['hm-type'](), 160); };
Act['sg-yes'] = () => Sign.speakResult();
Act['sg-no'] = () => { Speech.stop(); Sign.res.sorry = true; Sign.draw(); };
Act['sg-pick'] = (el) => { const R = Sign.res; if (!R) return; const i = +el.dataset.i, x = (R.sorry ? R.items[0].near : R.items[i]?.list || [])[+el.dataset.n]; if (!x) return; R.items[R.sorry ? 0 : i] = { ...(x.my ? { my: x.my } : { id: x.id }), near: [] }; R.sorry = false; Sign.draw(); };
Act['sg-teach'] = () => { Sign.from = Sign.view; Sign.go('pick'); };
Act['sg-word'] = (el) => { const i = $('#sgMean'); i.value = t('sgq_' + el.dataset.k); $$('#sign .sgwords button').forEach(b => b.setAttribute('aria-pressed', b === el)); };
Act['sg-mic'] = (el) => { if (Sign.child()) return; Speech.stop(); Mic.listen(x => { const i = $('#sgMean'); if (i && x) i.value = String(x).replace(/[.\s]+$/, '').slice(0, 60); }, () => el.classList.remove('on')); el.classList.toggle('on', Mic.active); };
Act['sg-next'] = () => { const v = ($('#sgMean')?.value || '').trim(); if (!v) { UI.toast(t('sgEmpty')); $('#sgMean')?.focus(); return; } Sign.teach = { text: v[0].toLocaleUpperCase() + v.slice(1), ex: [], go: 0, from: 0, pause: 0 }; Sign.go('teach'); };
Act['sg-redo'] = () => { Sign.teach = { text: Sign.teach.text, ex: [], go: 0, from: 0, pause: 0 }; Sign.go('teach'); }; Act['sg-keep'] = () => Sign.keep();
Act['sg-del'] = async (el) => { const s = Sign.my.find(x => x.id === el.dataset.id); if (!s || !(await UI.confirm(t('sgDelQ', { w: s.text }), t('sgDelL'), t('sgDel')))) return; try { await SignDB.del(s.id); } catch (e) { UI.toast(t('sgNoSave')); return; } Sign.my = Sign.my.filter(x => x !== s); if (Sign.view === 'list') Sign.draw(); UI.toast(t('sgGone')); };
Act['sg-delall'] = async () => { if (!(await UI.confirm(t('sgDelAllQ'), t('sgDelL'), t('sgDel')))) return; try { await Sign.wipe(); } catch (e) { UI.toast(t('sgNoSave')); return; } if (Sign.view === 'list') Sign.draw(); UI.toast(t('sgGone')); };
/* another app, a locked phone or a hidden page: the camera stops at once. Back again: it goes on, because the person had started it. */
document.addEventListener('visibilitychange', () => { if (!Sign.isOpen()) return; if (document.hidden) { Sign.run++; Sign.stopCam(); Sign.live = false; Speech.stop(); return; } if (McLocked()) return Sign.close(); Sign.awake(true); if (Sign.view === 'live') Sign.startCam(); else if (Sign.view === 'teach') { Object.assign(Sign.teach, { ex: [], go: 0, from: 0, pause: 0 }); Sign.step('hand'); Sign.startCam(); } });
window.addEventListener('pagehide', () => { if (Sign.stream) Sign.stopCam(); });
