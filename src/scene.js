/* Himmapod — the "Living day" look.
   Today opens with a drawn UAE coast. The sky follows the real time (dawn, day, sunset, night). Today's tasks are signs
   along a road, and the person walks (or rolls) towards home as things get done. Other screens get a small matching
   header picture. This file only draws: it reads the plan and never changes the family's data.
   Movement is slow and small, stops with the phone's "reduce motion" setting, Easy mode, or the "Moving pictures" switch. */
Object.assign(STR.en, {
  scRoad: '{who}: today\'s road', scRoadYou: 'Your road today', scMore: '{n} more', scHome: 'Home', scAdd: 'Add something', scOver: 'late', scNextL: 'Next', scAllDone: 'All done today. Well done!',
  scMove: 'Moving pictures', scMoveSub: 'Himma and the pictures. Turn off to stop movement.', kidT: 'Child in the pictures', kidB: 'Boy', kidG: 'Girl',
});
Object.assign(STR.ar, {
  scRoad: 'طريق {who} اليوم', scRoadYou: 'طريقك اليوم', scMore: '{n} أخرى', scHome: 'البيت', scAdd: 'أضف شيئاً', scOver: 'متأخر', scNextL: 'التالي', scAllDone: 'انتهى كل شيء اليوم. أحسنت!',
  scMove: 'صور متحركة', scMoveSub: 'الغيوم والقارب والطفل. أوقفها لصورة ثابتة.', kidT: 'الطفل في الصور', kidB: 'ولد', kidG: 'بنت',
});

const Scene = {
  at: null, W: 0, raf: 0,
  // Ask Fit keeps the scenery still for the calm layout. The saved value
  // underneath that temporary change is the person's own motion preference.
  calmMotion() {
    const st = State.get(), S = st?.settings, m = S?.fitBack?.moving;
    return S?.askFit && !S.parentMode && Array.isArray(m) && m[1] === false &&
      Array.isArray(st.person?.needs) && st.person.needs.includes('autism') && !st.person.needs.some(n => n === 'vision' || n === 'deafblind');
  },
  motionOn() {
    const S = State.get()?.settings;
    return S?.moving !== false || !!(this.calmMotion() && S.fitBack.moving[0] !== false);
  },
  setMotion(on) {
    const S = State.get().settings;
    if (this.calmMotion()) {
      // Leaving and re-entering Parent mode restores this same choice.
      S.fitBack.moving = [on, false];
      S.moving = false;
    } else S.moving = on;
  },
  phase() { const m = this.force || nowMin(); if (typeof m === 'string') return m; if (!this.force) { const S = State.get()?.settings; if (S?.theme === 'light' && S.contrast !== true) return 'day'; }   /* the light look stays light at night too */ return m < 300 ? 'night' : m < 480 ? 'dawn' : m < 960 ? 'day' : m < 1140 ? 'dusk' : 'night'; },
  /** the whole app takes its sky and sand from the time of day */
  tint() {
    const r = document.documentElement; const p = this.phase(); if (r.getAttribute('data-phase') !== p) r.setAttribute('data-phase', p);
    const S = State.get()?.settings || {};
    // Older profiles may have switched movement on after choosing the calm layout.
    const quietScene = S.moving === false || !!this.calmMotion();
    document.body.classList.toggle('still', quietScene || !!S.simple);
    document.body.classList.toggle('nomove', quietScene);
    document.body.classList.toggle('hm-agent-motion', UI.tab === 'ask' && quietScene && this.motionOn());
    document.body.classList.toggle('bigtext', innerWidth / parseFloat(getComputedStyle(r).fontSize) < 19);
    const m = $('meta[name=theme-color]'); const navy = S.contrast !== true && S.theme !== 'light', day = S.contrast !== true && !navy && (UI.tab === 'ask' || $('#onboard')?.matches('.hm-start.show')); const look = getComputedStyle(navy ? $('.tabbar') : r);
    const c = navy ? '#07132F' : day ? '#B9DFFA' : look.getPropertyValue('--sky1').trim(); if (m && c) m.content = c;   // day = the top of the daytime sky in day.css
    try { window.HimmaAndroid?.setSystemBars?.(c, look.getPropertyValue('--surface').trim()); } catch (e) { }
  },
  still() { return document.body.classList.contains('still') || matchMedia('(prefers-reduced-motion:reduce)').matches; },
  rtl() { return document.documentElement.dir === 'rtl'; },

  /* ---------- drawing pieces (every piece is original, drawn from simple shapes) ---------- */
  cloud(x, y, s, cls) { return `<g class="cl ${cls}"><path transform="translate(${x} ${y}) scale(${s})" d="M-34 10c-9 0-15-5-15-12s6-12 14-12c2-11 11-18 22-18 9 0 17 5 20 13 3-2 6-3 10-3 9 0 15 6 16 14 8 0 13 4 13 9 0 6-5 9-12 9z" fill="var(--cloud)"/></g>`; },
  palm(x, y, s, flip) {
    const tips = [[-27, 9], [-30, -5], [-20, -18], [-3, -24], [16, -19], [28, -6], [26, 9]];
    const fr = tips.map(([a, b]) => `<path d="M0 0Q${a * .45} ${b - 13} ${a} ${b}Q${a * .5} ${b - 3} 0 0z"/>`).join('');
    return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><path d="M-3 0Q2 -30 7 -58" fill="none" stroke="var(--trunk)" stroke-width="5.5" stroke-linecap="round"/><path d="M-2.4 -8l5 1M-1 -18l5 1M.6 -28l5 1M2.6 -38l5 1M4.6 -48l5 1" stroke="var(--trunk2)" stroke-width="1.6" stroke-linecap="round"/><g transform="translate(7 -59)" fill="var(--leaf)">${fr}</g><g transform="translate(7 -59)" fill="var(--leaf2)"><path d="M0 0Q-9 -15 -22 -7Q-10 -6 0 0z"/><path d="M0 0Q8 -17 22 -10Q11 -8 0 0z"/></g><g fill="#F08A24"><circle cx="4" cy="-53" r="2.5"/><circle cx="8.6" cy="-52" r="2.5"/><circle cx="6.4" cy="-49" r="2.5"/></g></g>`;
  },
  city(x, y) {   // a made-up coastal skyline: towers, a wind tower, a small mosque
    const win = (a, b, c, r) => { let s = ''; for (let i = 0; i < c; i++) for (let j = 0; j < r; j++) if ((i * 7 + j * 5 + a) % 3) s += `<rect x="${a + i * 6}" y="${b + j * 9}" width="3" height="4.5"/>`; return s; };
    return `<g transform="translate(${x} ${y})"><g fill="var(--city2)"><path d="M18 0v-52q0-12 12-12t12 12V0zM150 0v-78l22-16V0zM236 0v-60h26V0zM318 0v-50q10-16 20 0V0z"/></g>
      <g fill="var(--city)"><path d="M46 0v-38h22V0zM74 0v-92q0-6 5-6h9q5 0 5 6V0zM100 0v-60h16l0-8h5V0zM126 0v-34h22V0zM180 0v-66q16-26 24 0V0zM210 0v-40h22V0zM268 0v-104l4-10 4-22 4 22 4 10V0zM292 0v-42h22V0zM344 0v-30h26V0z"/>
      <path d="M-22 0v-36h20V0z"/><path d="M382 0v-20h34V0z"/><path d="M384 -20q0-17 15-23 15 6 15 23z"/><path d="M398 -42h2v-8h-2zM420 0v-46q0-5 3.500-8 3.500 3 3.500 8V0z"/></g>
      <g stroke="var(--city2)" stroke-width="2"><path d="M-17 -30v14M-12 -30v14M-7 -30v14"/></g><g fill="var(--lit)">${win(50, -33, 3, 3)}${win(78, -88, 2, 8)}${win(130, -30, 3, 3)}${win(184, -60, 3, 6)}${win(214, -35, 3, 3)}${win(272, -92, 2, 9)}${win(296, -37, 3, 3)}</g></g>`;
  },
  boat(x, y, s) { return `<g transform="translate(${x} ${y}) scale(${s})"><g class="bob"><path d="M2 -5L4 -44Q26 -26 30 -9z" fill="var(--sail)"/><path d="M0 -4L1 -36Q-12 -18 -15 -8z" fill="var(--sail2)"/><path d="M2 -46V-3" stroke="#6B4226" stroke-width="2.400" stroke-linecap="round"/><path d="M-27 -8Q-4 -1 36 -9Q31 7 15 7H-12Q-23 5 -27 -8z" fill="#8A5530"/><path d="M-25 -4Q-4 2 34 -5" stroke="#F4E3C4" stroke-width="1.800" fill="none"/></g></g>`; },
  house(x, y, s) { return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 0v-42h12v-12h46v12h12V0z" fill="var(--wall)"/><path d="M-34 -42h12v-12h46v12h12v5h-70z" fill="var(--wall2)"/><path d="M-8 0v-19q0-10 9-10t9 10V0z" fill="#0A6F62"/><circle cx="6.500" cy="-11" r="1.500" fill="#FFD36B"/><g fill="var(--lamp)"><path d="M-27 -14v-11q0-5 5-5t5 5v11zM18 -14v-11q0-5 5-5t5 5v11z"/></g><path d="M-22 -30v16M23 -30v16" stroke="var(--wall2)" stroke-width="1.300"/><g fill="#E94F8A"><circle cx="-36" cy="-4" r="5"/><circle cx="-30" cy="-2" r="4"/><circle cx="34" cy="-3" r="5"/></g><g fill="var(--leaf)"><circle cx="-39" cy="0" r="4"/><circle cx="38" cy="0" r="4"/></g></g>`; },
  /** the person on the road: feet at 0,0, looking forward */
  /** paper confetti when something is done */
  /** the child in a drawing: feet at 0,0 and px pixels tall */
  sun(W, hz) {   // where the sun or moon is right now
    const p = this.phase(); const m = typeof this.force === 'string' || !this.force ? nowMin() : this.force;
    if (p === 'night') return `<g class="stars" fill="#fff">${[[.03, 6], [.5, 12], [.62, 58], [.7, 92], [.58, 96], [.97, 34], [.94, 112], [.76, 120], [.66, 128], [.9, 8], [.54, 40]].map(([x, y], i) => `<circle cx="${W * x}" cy="${y}" r="${i % 3 ? 1.200 : 1.900}" opacity="${i % 2 ? .65 : .95}"/>`).join('')}</g><g transform="translate(${W * .84} 66)"><circle r="34" fill="#fff" opacity=".08"/><path d="M8 -20A21 21 0 1 0 17 11 17 17 0 0 1 8 -20z" fill="#FFF3CF"/></g>`;
    const f = p === 'dawn' ? 0 : p === 'dusk' ? 1 : Math.max(0, Math.min(1, (m - 480) / 480)); const x = p === 'dawn' ? W * .72 : p === 'dusk' ? W * .7 : W * (.7 + .16 * f); const y = p === 'day' ? 74 : hz - 34;
    const r = p === 'day' ? 25 : 32; return `<g transform="translate(${x} ${y})"><circle r="${r * 2.500}" fill="var(--glow)" opacity=".2"/><circle r="${r * 1.700}" fill="var(--glow)" opacity=".3"/><circle r="${r}" fill="var(--sun)"/></g>`;
  },
  roadY(x, W, H) { const k = Math.max(1, Math.round(W / 420)); return H - 62 + 13 * Math.sin((x / W) * Math.PI * 2 * k + .5); },
  land(W, H, hz) {
    const k = Math.max(1, Math.round(W / 420)); const step = W / k; let far = `M0 ${hz + 34}`, mid = `M0 ${hz + 74}`;
    for (let i = 0; i < k; i++) { const a = i * step; far += `C${a + step * .2} ${hz + 6} ${a + step * .42} ${hz + 22} ${a + step * .6} ${hz + 34}S${a + step * .9} ${hz + 40} ${a + step} ${hz + 34}`; mid += `C${a + step * .25} ${hz + 78} ${a + step * .38} ${hz + 40} ${a + step * .68} ${hz + 40}S${a + step * .93} ${hz + 66} ${a + step} ${hz + 74}`; }
    return `<path d="${far}V${H}H0z" fill="var(--dune1)"/><path d="${mid}V${H}H0z" fill="var(--dune2)"/>`;
  },
  svg(W, H, hz, o = {}) {
    const R = this.rtl(); const k = Math.max(1, Math.round(W / 420)); const step = W / k; let city = ''; for (let i = 0; i < k; i++) city += H < 300 ? `<g transform="translate(${i * step + (step - 390) / 2 + 142} ${hz + 2}) scale(.74 .56)">${this.city(0, 0)}</g>` : this.city(i * step + (step - 390) / 2, hz + 2);
    let road = ''; if (o.road) { const pts = []; for (let x = -20; x <= W + 20; x += 10) pts.push(`${x} ${this.roadY(x, W, H).toFixed(1)}`); const d = 'M' + pts.join('L'); road = `<path d="${d}" class="rk"/><path d="${d}" class="rd"/><path d="${d}" class="rl"/>`; }
    const inner = `${this.sun(W, hz)}${this.phase() === 'night' ? '' : this.cloud(W * .5, 34, .62, 'c1') + this.cloud(W * .95, 128, .5, 'c2')}${city}
      <rect x="0" y="${hz}" width="${W}" height="44" fill="var(--sea)"/><path d="M${W * .05} ${hz + 9}h34M${W * .3} ${hz + 14}h22M${W * .62} ${hz + 8}h40M${W * .8} ${hz + 15}h26M${W * .46} ${hz + 7}h18" stroke="var(--sea2)" stroke-width="2.400" stroke-linecap="round"/>
      ${this.boat(W * (o.boatX || .27), hz + 15, .82)}${this.land(W, H, hz)}${o.after || ''}${road}${o.front || ''}`;
    return `<svg class="scsvg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true" focusable="false"><defs><linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--sky1)"/><stop offset=".55" stop-color="var(--sky2)"/><stop offset="1" stop-color="var(--sky3)"/></linearGradient><linearGradient id="gLand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--bg)" stop-opacity="0"/><stop offset="1" stop-color="var(--bg)"/></linearGradient></defs>
      <rect width="${W}" height="${hz + 6}" fill="url(#gSky)"/><g class="art"${R ? ` transform="translate(${W} 0) scale(-1 1)"` : ''}>${inner}</g><rect y="${H - 44}" width="${W}" height="45" fill="url(#gLand)" class="art"/></svg>`;
  },

  /* ---------- Today ---------- */
  ART: {
    talk: '<svg viewBox="0 0 120 96"><g class="snd" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M28 34q-9 14 0 28" opacity=".85"/><path d="M15 25q-15 23 0 46" opacity=".5"/><path d="M92 34q9 14 0 28" opacity=".85"/><path d="M105 25q15 23 0 46" opacity=".5"/></g><rect x="45" y="8" width="30" height="50" rx="15" fill="#fff"/><path d="M52 24h16M52 33h16M52 42h16" stroke="#9CC4F5" stroke-width="3.500" stroke-linecap="round"/><path d="M38 44v4a22 22 0 0 0 44 0v-4M60 70v14M46 86h28" fill="none" stroke="#FFC542" stroke-width="6" stroke-linecap="round"/></svg>',
    'open-board': '<svg viewBox="0 0 72 56"><g transform="rotate(-7 24 30)"><rect x="4" y="9" width="36" height="42" rx="8" fill="#fff"/><circle cx="22" cy="27" r="11" fill="#FFD84D"/><path d="M17 30q5 5 10 0" stroke="#7A4B00" stroke-width="2.600" fill="none" stroke-linecap="round"/><circle cx="18.500" cy="24" r="1.700" fill="#7A4B00"/><circle cx="25.500" cy="24" r="1.700" fill="#7A4B00"/><path d="M12 44h20" stroke="#C9D3E6" stroke-width="3.400" stroke-linecap="round"/></g><g transform="rotate(8 50 28)"><rect x="32" y="6" width="36" height="42" rx="8" fill="#fff"/><path d="M41 14h18l-3 20h-12z" fill="#4DB6F2"/><path d="M40 14h20" stroke="#1B5FA8" stroke-width="3" stroke-linecap="round"/><path d="M40 41h20" stroke="#C9D3E6" stroke-width="3.400" stroke-linecap="round"/></g></svg>',
    'read-letter': '<svg viewBox="0 0 72 56"><path d="M8 24L36 6l28 18v24a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5z" fill="#0A7F6C"/><rect x="15" y="3" width="42" height="40" rx="5" fill="#fff"/><path d="M23 13h26M23 21h26M23 29h15" stroke="#8FB6AE" stroke-width="3.600" stroke-linecap="round"/><path d="M8 26l28 17 28-17v22a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5z" fill="#13A88F"/></svg>',
    'open-ecard': '<svg viewBox="0 0 72 56"><rect x="6" y="6" width="60" height="42" rx="9" fill="#fff"/><path d="M19 27h8M23 23v8" stroke="#D61F3D" stroke-width="0"/><rect x="13" y="14" width="22" height="22" rx="6" fill="#D61F3D"/><path d="M24 19v12M18 25h12" stroke="#fff" stroke-width="4.400" stroke-linecap="round"/><path d="M42 18h16M42 26h16M42 34h10" stroke="#E9A9B4" stroke-width="3.800" stroke-linecap="round"/></svg>',
  },
  tiles() { $$('#s-today .tile').forEach(b => { const a = this.ART[b.dataset.act]; const ti = b.querySelector('.ti'); if (a && ti) { ti.innerHTML = a; ti.classList.add('art2'); } }); },

  /* ---------- a small matching picture behind the title of the other screens ---------- */
  BAND: {
    benefits: (s) => `<g transform="translate(300 132)"><path d="M-3 0v-40M41 0v-40" stroke="#7C8BA8" stroke-width="5" stroke-linecap="round"/><g transform="rotate(-3)"><rect x="-26" y="-86" width="92" height="56" rx="9" fill="#fff"/><path d="M-26 -77a9 9 0 0 1 9-9h74a9 9 0 0 1 9 9v6h-92z" fill="#0059C1"/><circle cx="-7" cy="-54" r="9" fill="#FFD36B"/><path d="M-17 -36q10-12 20 0z" fill="#04B597"/><path d="M14 -58h42M14 -48h42M14 -39h24" stroke="#C4D2EA" stroke-width="4" stroke-linecap="round"/></g></g>${s.palm(372, 134, .8)}`,
    places: (s) => `<g transform="translate(340 134)"><path d="M0 0v-52" stroke="#7C8BA8" stroke-width="5" stroke-linecap="round"/><rect x="-20" y="-92" width="40" height="42" rx="9" fill="#0059C1"/><path${s.rtl() ? ' transform="scale(-1 1)"' : ''} d="M-6 -58v-26h8a8 8 0 0 1 0 16h-8" fill="none" stroke="#fff" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(284 140)"><path d="M-34 -6v-11q0-4 5-5l10-2 9-10q2-3 6-3h16q4 0 7 3l8 10q9 1 9 8v10z" fill="#FFB627"/><path d="M-13 -24l7-8q1-2 4-2h5v10zM7 -34h5q2 0 4 2l6 8H7z" fill="#DDF1FF"/><circle cx="-18" cy="-5" r="7" fill="#14254A"/><circle cx="20" cy="-5" r="7" fill="#14254A"/><circle cx="-18" cy="-5" r="2.600" fill="#fff"/><circle cx="20" cy="-5" r="2.600" fill="#fff"/></g>${s.palm(378, 134, .8)}`,
    family: (s) => `${s.palm(374, 132, .8)}${s.house(322, 136, 1.1)}`,
    ask: () => '',
  },
  band(tab) {
    const box = $('#s-' + tab + ' .hello'); if (!box || box.querySelector('.scsvg')) return; box.classList.add('band'); const W = Math.round(box.clientWidth) || 390; const H = 158, hz = 92; const f = this.BAND[tab];
    const shift = W - 390; const art = f ? `<g transform="translate(${shift} 0)">${f(this)}</g>` : '';
    const R = this.rtl(); const k = Math.max(1, Math.round(W / 420));
    void k; box.insertAdjacentHTML('afterbegin', `<svg class="scsvg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="gB${tab}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--sky1)"/><stop offset="1" stop-color="var(--sky3)"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#gB${tab})"/><g class="art"${R ? ` transform="translate(${W} 0) scale(-1 1)"` : ''}>${this.phase() === 'night' ? '' : this.cloud(W - 60, 34, .5, 'c1')}<path d="M0 ${H - 16}C${W * .3} ${H - 40} ${W * .55} ${H - 2} ${W} ${H - 34}V${H}H0z" fill="var(--dune1)"/>${art}<path d="M0 ${H - 8}C${W * .35} ${H + 4} ${W * .6} ${H - 26} ${W} ${H - 12}V${H + 1}H0z" fill="var(--bg)"/></g></svg>`);
    void hz;
  },

};

/* ---------- hook the pictures into the screens ---------- */
{ const _t = UI.renderToday; UI.renderToday = function () { Scene.tint(); _t.apply(this, arguments); }; }
['Benefits', 'Places', 'Family'].forEach(n => { const k = 'render' + n; const _r = UI[k]; UI[k] = function () { _r.apply(this, arguments); Scene.band(n.toLowerCase()); }; });
{ const _s = UI.applySettings; UI.applySettings = function () { _s.apply(this, arguments); Scene.tint(); }; }
{ const _o = Onboard.render; Onboard.render = function () { _o.apply(this, arguments); Himma.welcome(); Scene.tint(); }; }
{ const _g = UI.go; UI.go = function () { const r = _g.apply(this, arguments); Scene.tint(); return r; }; }   // the bars of the phone follow the page
{ let w = innerWidth, tm; addEventListener('resize', () => { if (Math.abs(innerWidth - w) < 4) return; w = innerWidth; clearTimeout(tm); tm = setTimeout(() => { Scene.at = null; if (State.get().onboarded) { if (!UI.sheetOpen) UI.render(); } else if ($('#onboard').classList.contains('show') && Onboard.step === 0) Onboard.render(); }, 160); }); }
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => Scene.tint());
/* the switch, next to Easy mode in Family → Settings */
Act['tog-moving'] = el => {
  const on = !Scene.motionOn();
  Scene.setMotion(on); State.save();
  el.classList.toggle('on', on); el.setAttribute('aria-checked', on); Scene.tint();
};
{ const _f = UI.renderFamily; UI.renderFamily = function () { _f.apply(this, arguments); const e = $('#s-family [data-act=tog-simple]'); const row = e && e.closest('.switch'); if (!row) return; const on = Scene.motionOn();
  const hint = Scene.calmMotion() && L() === 'en' ? 'Himma moves on Ask. The background stays still.' : t('scMoveSub');
  row.insertAdjacentHTML('afterend', `<div class="switch"><div class="t"><b>${h(t('scMove'))}</b><span>${h(hint)}</span></div><button class="toggle ${on ? 'on' : ''}" role="switch" aria-checked="${on}" data-act="tog-moving" aria-label="${h(t('scMove'))}"></button></div>`); }; }
/* the demo family gets a fuller day, so the road shows what it can do (made-up, today only) */
{ const _d = Demo.load; Demo.load = function () { _d.apply(this, arguments); const nm = nowMin(); if (nm < 180 || nm > 1140) return; const s = State.get(), tk = todayKey(), ar = s.settings.lang === 'ar'; const at = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; const left = Math.min(330, 1420 - nm);
  const add = (title, m, who) => { const r = { id: uid(), title, kind: 'other', time: at(m), once: true, days: [], date: tk, who, notes: '', active: true, start: tk }; s.reminders.push(r); return r.id; };
  const school = add(ar ? 'المدرسة' : 'School', nm - 170, ''); add(ar ? 'اللعب في الحديقة' : 'Play in the park', nm + Math.round(left * .55), ar ? 'الأب' : 'Dad'); add(ar ? 'وقت القصة' : 'Story time', nm + left, ar ? 'الأم' : 'Mum');
  const o = Sched.on(tk).find(x => x.r.id === school); if (o) Sched.setStatus(o.occ, 'done'); State.save(); }; }
