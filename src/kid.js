'use strict';
/* =========================================================
   The child on the road — our own character, drawn like an animated film:
   big shiny eyes, soft light from the upper left, and joints that really move.
   Feet stand on y = 0, about 222 units tall, looking to the right.
   ========================================================= */
const Kid = {
  n: 0,
  /* two friends: same drawing, different hair and clothes */
  look: 'b',
  C: { b: { t: ['#2FDDBB', '#06B798', '#04806E'], s: '#0FC4A4', sb: '#048A76', rim: '#7BF0D8', shoe: '#FF5A4E', shoeD: '#D93A35' }, g: { t: ['#FF9DA6', '#FF6B7E', '#D13E5C'], s: '#FF7C8C', sb: '#DB4A66', rim: '#FFC7CC', shoe: '#19BFA2', shoeD: '#048A76' } },
  defs(k) {
    const r = (id, cx, cy, rad, ...s) => `<radialGradient id="${id}${k}" cx="${cx}" cy="${cy}" r="${rad}">${s.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;
    const l = (id, x2, y2, ...s) => `<linearGradient id="${id}${k}" x1="0" y1="0" x2="${x2}" y2="${y2}">${s.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
    return `<defs>${r('sk', .38, .32, .78, [0, '#FFD9B8'], [.55, '#F4B88F'], [1, '#D98A5F'])}${r('bl', .5, .5, .5, [0, '#FF7F6B', .55], [1, '#FF7F6B', 0])}${l('hr', .5, 1, [0, '#6B4028'], [.45, '#3E2217'], [1, '#26130C'])}${r('ir', .5, .72, .62, [0, '#B8692F'], [.55, '#7A3E1A'], [1, '#3A1A0B'])}${r('ew', .5, .6, .6, [0, '#FFFFFF'], [.75, '#FBFDFF'], [1, '#D3DCEA'])}${l('sh', .9, 1, [0, this.C[this.look].t[0]], [.5, this.C[this.look].t[1]], [1, this.C[this.look].t[2]])}${l('bg', .6, 1, [0, '#FFD75E'], [.6, '#FFB21F'], [1, '#E08A0B'])}${l('so', 0, 1, [0, '#FFFFFF'], [1, '#D5DFF0'])}${l('ar', .9, .6, [0, '#FCCDA8'], [1, '#E29D72'])}<clipPath id="ey${k}"><ellipse rx="12.800" ry="14.800"/></clipPath><clipPath id="mo${k}"><path d="M-3 -132.500Q12 -127.500 27 -132.500Q26 -115.500 12.500 -115.500Q-1 -115.500 -3 -132.500Z"/></clipPath></defs>`;
  },
  eye(x, y, s, k) {
    return `<g transform="translate(${x} ${y}) scale(${s} 1)"><ellipse rx="12" ry="14" fill="url(#ew${k})"/><g class="kd-look"><circle cx="1.800" cy="1.200" r="11" fill="url(#ir${k})"/><circle cx="1.800" cy="1.200" r="5.800" fill="#160904"/><circle cx="-1.900" cy="-3.600" r="3.700" fill="#fff"/><circle cx="5.400" cy="5.200" r="1.800" fill="#fff" opacity=".85"/></g><g clip-path="url(#ey${k})"><rect class="kd-lid" x="-14" y="-16" width="28" height="33" fill="#F5C09A"/></g><path class="kd-lash" d="M-13 -5.500Q-9.500 -15.600 .5 -15.600Q10 -15.400 13 -6.500" fill="none" stroke="#2A120A" stroke-width="3.600" stroke-linecap="round"/>${this.look === 'g' ? '<path class="kd-lash" d="M-12.500 -7l-4.500 -3.500M-10 -11.500l-3.500 -4.500" stroke="#2A120A" stroke-width="2.600" stroke-linecap="round"/>' : ''}</g>`;
  },
  hairBack(k) { return this.look === 'g' ? `<path d="M-40 -196C-66 -214 -92 -194 -86 -162C-84 -146 -76 -138 -78 -124C-58 -128 -50 -150 -44 -168Z" fill="url(#hr${k})"/><path d="M-70 -186C-78 -176 -78 -160 -72 -148" fill="none" stroke="#A8693F" stroke-width="4" stroke-linecap="round" opacity=".5"/><circle cx="-43" cy="-190" r="8.500" fill="#FFC93C"/><path d="M-42 -130C-62 -178 -44 -216 4 -218C52 -219 68 -180 52 -128C44 -116 -34 -116 -42 -130Z" fill="url(#hr${k})"/>` : `<path d="M-43 -140C-60 -178 -44 -216 4 -218C52 -219 66 -180 50 -141C40 -128 -30 -126 -43 -140Z" fill="url(#hr${k})"/>`; },
  hairFront(k) { return this.look === 'g' ? `<path d="M-42 -142C-52 -186 -40 -220 6 -222C52 -222 64 -190 53 -140C50 -156 49 -166 45 -174C22 -172 2 -182 -8 -198C-14 -182 -28 -174 -37 -166C-39 -158 -40 -150 -42 -142Z" fill="url(#hr${k})"/><path d="M-41 -186C-26 -218 36 -222 54 -190" fill="none" stroke="#FFC93C" stroke-width="7.500" stroke-linecap="round"/><path d="M-39 -188C-24 -217 32 -221 51 -193" fill="none" stroke="#FFE9A8" stroke-width="2" stroke-linecap="round" opacity=".8"/><path d="M12 -186C22 -180 32 -178 40 -178M-14 -184C-18 -178 -24 -174 -30 -170" fill="none" stroke="#A8693F" stroke-width="3.500" stroke-linecap="round" opacity=".45"/>` : `<path d="M-44 -146C-50 -168 -46 -184 -36 -192C-44 -194 -50 -190 -54 -186C-52 -202 -38 -214 -22 -216C-26 -222 -32 -224 -38 -224C-22 -234 0 -232 10 -224C12 -230 18 -234 26 -234C24 -228 26 -224 30 -221C52 -214 64 -194 60 -172C59 -160 55 -150 51 -143C51 -156 48 -168 41 -177C32 -175 22 -179 17 -187C8 -176 -10 -172 -24 -178C-32 -172 -38 -162 -38 -150Z" fill="url(#hr${k})"/>
<path d="M-28 -206C-16 -216 4 -218 18 -212M-34 -193C-30 -198 -24 -202 -18 -204" fill="none" stroke="#A8693F" stroke-width="4.500" stroke-linecap="round" opacity=".55"/><path d="M33 -211C44 -205 51 -194 52 -183" fill="none" stroke="#A8693F" stroke-width="3.500" stroke-linecap="round" opacity=".4"/>`; },
  head(k) {
    return `<g class="kd-head">
${this.hairBack(k)}
<ellipse cx="-38" cy="-148" rx="9.500" ry="11.500" fill="url(#ar${k})"/><path d="M-42 -151q6 -5 7 4q-1 4 -4 5" fill="none" stroke="#C97C52" stroke-width="2.200" stroke-linecap="round"/>
<path d="M-39 -164C-40 -200 48 -202 48 -162C49 -140 40 -109.500 8 -109.500C-24 -109.500 -39 -136 -39 -164Z" fill="url(#sk${k})"/>
<path d="M-38 -170C-34 -186 44 -188 47 -168C40 -176 -28 -176 -38 -170Z" fill="#C97C52" opacity=".35"/>
<ellipse cx="-21" cy="-131" rx="12" ry="9" fill="url(#bl${k})"/><ellipse cx="34.500" cy="-131" rx="7.500" ry="8.500" fill="url(#bl${k})"/>
${this.eye(-8.500, -149, 1, k)}${this.eye(28.500, -149, .86, k)}
<g class="kd-brow" fill="none" stroke="#3A1F14" stroke-width="5" stroke-linecap="round"><path d="M-20 -170.500Q-10 -177 1 -172.500"/><path d="M21 -173Q30 -177 37.500 -171"/></g>
<path d="M9.500 -139.500Q14.500 -133.500 19.500 -138.500" fill="none" stroke="#CF8258" stroke-width="2.800" stroke-linecap="round"/><ellipse cx="14" cy="-143" rx="3" ry="2" fill="#fff" opacity=".45"/>
<g class="kd-mouth"><path d="M-3 -132.500Q12 -127.500 27 -132.500Q26 -115.500 12.500 -115.500Q-1 -115.500 -3 -132.500Z" fill="#7C1F24"/><g clip-path="url(#mo${k})"><ellipse cx="13" cy="-114" rx="9.500" ry="6.500" fill="#FF8A80"/><path d="M-4 -134Q12 -129 28 -134V-128.500Q12 -123.500 -4 -128.500Z" fill="#fff"/></g><path d="M-5.500 -134q1.500 2.200 3.500 2M29.500 -134q-1.500 2.200 -3.500 2" fill="none" stroke="#B8643F" stroke-width="2" stroke-linecap="round"/></g>
${this.hairFront(k)}
</g>`;
  },
  hand: (k) => `<circle cx="0" cy="0" r="8.200" fill="url(#ar${k})"/><path d="M5 -4q6 -3 6.500 2" fill="none" stroke="#F0B086" stroke-width="5" stroke-linecap="round"/>`,
  arm(cls, x, y, k, back) {
    return `<g transform="translate(${x} ${y})"><g class="kd-arm ${cls}"><path d="M0 17L2 34" stroke="url(#ar${k})" stroke-width="11.500" stroke-linecap="round"/><path d="M0 17L2.010 34" stroke="${back ? '#DB966B' : '#F6BE97'}" stroke-width="11.500" stroke-linecap="round"/><g transform="translate(2.500 39)">${this.hand(k)}</g><path d="M0 0L-.500 18" stroke="${this.C[this.look][back ? 'sb' : 's']}" stroke-width="18.500" stroke-linecap="round"/><path d="M-9 21.500q8.500 4 17.500 .5" fill="none" stroke="#fff" stroke-width="3.200" stroke-linecap="round" opacity=".9"/></g></g>`;
  },
  shoe(k) { const c = this.C[this.look]; return `<path d="M-10.500 -5Q-11 -14 -3 -14H5Q8 -9 16 -7.500Q24 -6 23.500 1H-10Z" fill="${c.shoe}"/><path d="M-10.500 -5Q-11 -14 -3 -14H-1Q-5 -6 -4 1H-10Z" fill="${c.shoeD}"/><path d="M3.500 -9.500l4 -2M7.500 -6.500l4 -2" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/><path d="M-11 0H24Q25 6.500 19 6.500H-7Q-12 6.500 -11 0Z" fill="url(#so${k})"/>`; },
  leg(cls, x, k, back) {
    const p = back ? `#2650A6` : `#3767C9`;
    return `<g transform="translate(${x} -60)"><g class="kd-leg ${cls}"><path d="M0 0V23" stroke="${p}" stroke-width="21" stroke-linecap="round"/><g transform="translate(0 23)"><g class="kd-shin"><path d="M0 0V17" stroke="${p}" stroke-width="18.500" stroke-linecap="round"/><rect x="-10.500" y="17" width="21" height="8" rx="4" fill="${back ? '#5C82D2' : '#8DB0F2'}"/><g transform="translate(-1 30.500)">${this.shoe(k)}</g></g></g></g></g>`;
  },
  torso(k) {
    return `<path d="M-24 -113Q2 -98 28 -113Q24 -124 2 -124Q-20 -124 -24 -113Z" fill="${this.C[this.look].t[2]}"/><path d="M-20 -115C-31 -110 -33 -84 -31 -58C-15 -50 17 -50 31 -58C33 -84 31 -110 21 -115C12 -105 -10 -105 -20 -115Z" fill="url(#sh${k})"/>
<path d="M-31.500 -75C-14 -68 16 -68 32 -75L32 -65C16 -58 -14 -58 -31.500 -65Z" fill="#fff" opacity=".95"/><path d="M-20 -115C-10 -103 12 -103 21 -115" fill="none" stroke="${this.C[this.look].rim}" stroke-width="3.500" stroke-linecap="round" opacity=".8"/><path d="M9 -104v9M-3 -104v11" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/>`;
  },
  bag: (k) => `<rect x="-54" y="-115" width="34" height="58" rx="14" fill="url(#bg${k})"/><path d="M-53 -88q10 6 24 5" fill="none" stroke="#C97706" stroke-width="3"/><rect x="-51" y="-81" width="16" height="18" rx="6" fill="#FFC945"/><path d="M-44 -118q6 -7 13 -1" fill="none" stroke="#E08A0B" stroke-width="4" stroke-linecap="round"/>`,
  strap: `<path d="M-15 -113C-22 -98 -22 -82 -27 -70" fill="none" stroke="#FFB21F" stroke-width="7" stroke-linecap="round"/><path d="M-17 -110C-23 -96 -23 -84 -28 -72" fill="none" stroke="#FFDD7E" stroke-width="2" stroke-linecap="round"/>`,
  /** wheel: true draws the same child in a sporty wheelchair */
  art(wheel, look) {
    this.look = look === 'g' ? 'g' : 'b';
    const k = 'k' + (++this.n);
    if (!wheel) return `${this.defs(k)}<g class="kd"><ellipse class="kd-shadow" cx="2" cy="4" rx="38" ry="7" fill="#0B1A3A" opacity=".28"/>${this.leg('lb', 12, k, true)}<g class="kd-body">${this.arm('ab', 25, -103, k, true)}${this.bag(k)}</g>${this.leg('la', -10, k)}<g class="kd-body">${this.torso(k)}${this.strap}${this.head(k)}${this.arm('af', -23, -103, k)}</g></g>`;
    const spokes = [0, 30, 60, 90, 120, 150].map(a => `<path d="M0 -32V32" transform="rotate(${a})"/>`).join('');
    return `${this.defs(k)}<g class="kd kd-w"><ellipse class="kd-shadow" cx="8" cy="4" rx="52" ry="7" fill="#0B1A3A" opacity=".28"/>
<g transform="translate(4 -37)" opacity=".9"><circle r="34" fill="none" stroke="#0B1734" stroke-width="6"/></g>
<path d="M-46 -122H-36V-66H26L38 -22H54" fill="none" stroke="#0B3F8F" stroke-width="6.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M-50 -122h9" stroke="#14254A" stroke-width="9" stroke-linecap="round"/>
<g class="kd-body"><g transform="translate(-4 -20)">${this.arm('ab', 25, -103, k, true)}</g></g>
<path d="M4 -76H31Q38 -76 39 -68L42 -42" fill="none" stroke="#2650A6" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
<g transform="translate(44 -27)">${this.shoe(k)}</g><rect x="33" y="-40" width="21" height="8" rx="4" fill="#5C82D2" transform="rotate(-6 43 -36)"/>
<path d="M-6 -73H26Q33 -73 34 -65L36 -40" fill="none" stroke="#3767C9" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
<g transform="translate(38 -25)">${this.shoe(k)}</g><rect x="26" y="-39" width="21" height="8" rx="4" fill="#8DB0F2" transform="rotate(-6 36 -35)"/>
<rect x="-42" y="-120" width="11" height="52" rx="5.500" fill="#14254A"/>
<g class="kd-body"><g transform="translate(-4 -20)">${this.torso(k)}${this.head(k)}</g></g>
<g transform="translate(-10 -37)"><g class="kd-wheel"><circle r="36" fill="#fff" opacity=".1"/><g stroke="#B9C8E6" stroke-width="1.800">${spokes}</g><circle r="35.500" fill="none" stroke="#14254A" stroke-width="7"/><circle r="29" fill="none" stroke="#FFC93C" stroke-width="3.500"/><circle r="6.500" fill="#0059C1"/><circle r="2.600" fill="#fff"/></g></g>
<g transform="translate(40 -8)"><circle r="8.500" fill="#14254A"/><circle r="3.500" fill="#B9C8E6"/></g>
<g class="kd-body"><g transform="translate(-4 -20)">${this.arm('af', -23, -103, k)}</g></g></g>`;
  },
  /** a finished picture, h pixels tall. look: 'b' boy, 'g' girl */
  svg(o = {}) {
    const H = o.h || 110; const w = Math.round(H * 150 / 266); return `<svg class="kid ${o.cls || ''}" viewBox="-75 -256 150 266" width="${w}" height="${H}" aria-hidden="true" focusable="false">${this.art(o.wheel, o.look)}</svg>`;
  },
};
