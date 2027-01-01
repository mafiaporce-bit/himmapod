/* Himmapod: the two styles (settings.style) and the sky behind every page.
   star   = fun and cute: the star or one of the other characters, as always. In the light look with the morning sky (day.css).
   aurora = cool and calm: Himma is a floating orb of light, with slow northern lights behind the pages (a soft sunrise in the light look).
            No faces, hearts, balls or little stars: a calm glow instead.
   Only the look changes: she is the same helper. The logo stays the star. Never call a style "for boys", "for adults" and so on: everybody chooses freely.
   The orb keeps the moods of agentMood (himma-face.js) and its safety rules: slow colours, nothing flashes, still with "moving pictures" off. */
Object.assign(STR.en, { syT: 'Style', syStar: 'Star', syStarS: 'Fun and cute', syAur: 'Aurora', syAurS: 'Cool and calm' });

const Style = {
  ALL: ['star', 'aurora'],
  get() { return State.get()?.settings?.style === 'aurora' ? 'aurora' : 'star'; },
  get aurora() { return document.documentElement.dataset.style === 'aurora'; },
  get light() { const r = document.documentElement; return r.dataset.theme === 'light' && r.dataset.contrast !== 'high'; },
  set(v) { if (!this.ALL.includes(v)) return; State.get().settings.style = v; State.save(); this.apply(); buzz(20); },
  /** puts the style on the page. Cheap: it may run again and again */
  apply() {
    const r = document.documentElement, v = this.get(), now = v + r.dataset.theme + r.dataset.contrast; if (this.now === now) return; this.now = now;
    r.dataset.style = v; r.style.setProperty('--orb', `url("${this.orb(this.light)}")`);
    $$('[data-act=style-set]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === v)));
    Look.paint(); Look.redraw(); Lights.wake();
  },
  /** two picture cards, for Settings and for the first start */
  cards() {
    const now = this.get(), one = (k, pic, a, b) => `<button type="button" class="sycard sy-${k}" data-act="style-set" data-k="${k}" aria-pressed="${k === now}"><span class="sypic" aria-hidden="true">${pic}</span><b>${h(t(a))}</b><span>${h(t(b))}</span><em aria-hidden="true">${ICON.check}</em></button>`;
    return `<div class="sygrid" role="group" aria-label="${h(t('syT'))}">${one('star', '<i class="lkstar"></i>', 'syStar', 'syStarS')}${one('aurora', `<img src="${this.orb(false)}" alt="">`, 'syAur', 'syAurS')}</div>`;
  },
  /** the orb as a small picture: for the bottom bar, the cards, and phones that cannot draw */
  orbs: {},
  orb(light) {
    if (this.orbs[light]) return this.orbs[light]; let seed = 5, lines = ''; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, C = light ? ['#fff', '#d9fbff', '#ffe9f4'] : ['#7ff3e4', '#8fbcff', '#d0a6ff', '#ffb3cf'];
    for (let i = 0; i < 15; i++) { const ry = 82 * (.12 + .84 * rnd()), len = 60 + 130 * rnd(); lines += `<ellipse rx="83" ry="${ry.toFixed(0)}" transform="rotate(${(rnd() * 180).toFixed(0)})" stroke="${C[i % C.length]}" stroke-width="${(1.6 + 1.8 * rnd()).toFixed(1)}" stroke-dasharray="${len.toFixed(0)} 600" stroke-dashoffset="${(-rnd() * 400).toFixed(0)}" opacity="${(.45 + .5 * rnd()).toFixed(2)}"/>`; }
    const stop = (o, c, a) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 200 200" width="200" height="200"><defs><radialGradient id="b">${light ? stop(0, '#eaf6ff', 1) + stop(.45, '#8fc0ff', 1) + stop(.8, '#5c7fe8', 1) + stop(1, '#6a5fd6', 1) : stop(0, '#3c78d8', .75) + stop(.6, '#2a47a8', .6) + stop(.93, '#4f86e8', .6) + stop(1, '#b8ecff', .95)}</radialGradient><radialGradient id="c">${stop(0, '#fff', 1) + stop(.2, '#d9f4ff', .85) + stop(.5, '#8fc0ff', .35) + stop(1, '#7a9cff', 0)}</radialGradient></defs><circle r="86" fill="url(#b)"/><g fill="none" stroke-linecap="round">${lines}</g><circle r="52" fill="url(#c)"/></svg>`;
    return this.orbs[light] = 'data:image/svg+xml,' + encodeURIComponent(svg);
  },
};
Act['style-set'] = el => Style.set(el.dataset.k);

/* ---------- the orb of light ----------
   54 fine lines run around a ball. Each line is one thin ribbon; the graphics chip moves it, so a picture costs the phone almost nothing.
   v = agentMood: T time, L loudness, J listening (an ear of light inside the ball), V speaking, G the glow of a finished job, D dimmer while she sleeps. */
const orbSky = (() => {
  const HUE = `vec3 hue(float u){u=fract(u)*5.;vec3 a=vec3(.435,.941,.863),b=vec3(.361,.627,1.),c=vec3(.745,.471,1.),d=vec3(1.,.588,.725),e=vec3(1.,.804,.451);
 return u<1.?mix(a,b,u):u<2.?mix(b,c,u-1.):u<3.?mix(c,d,u-2.):u<4.?mix(d,e,u-3.):mix(e,a,u-4.);}`;
  const VS = `precision highp float; attribute vec4 a,b; attribute float s; uniform float T,R,L,C,Z,Y,A,N; varying vec4 c; varying float e; varying float w; ${HUE}
vec3 at(float t){float x=cos(t),y=sin(t)*cos(a.y),z=sin(t)*sin(a.y),k=a.x+T*1.047;return vec3(x*cos(k)-y*sin(k),(x*sin(k)+y*cos(k))*.35+z*.937,(x*sin(k)+y*cos(k))*.937-z*.35);}
void main(){float g=sign(a.w),hd=a.z+T*1.047*a.w,t=hd-g*b.z*b.w,r=b.x*(1.+L*.05*sin(t*3.+T*5.));vec3 p=at(t),q=at(t-g*.03);float d=(p.z+1.)*.5,f=1.-b.w;
 vec2 m=q.xy-p.xy;m=vec2(-m.y,m.x)/max(length(m),.0001);float h=max(R*(.0030+.0062*f*d)*N,Z*.75);gl_Position=vec4((p.xy*r*R+m*s*(h+Z))*vec2(1.,-1.)+vec2(0.,Y),0.,1.);
 vec3 col=hue(b.y+.12*b.w+C);col=mix(col,vec3(1.),A*.72);float al=(.10+.75*d)*f*f*.95;c=vec4(col*al,al);e=s*(h+Z)/Z;w=h/Z;}`;
  const FS = `precision highp float; varying vec4 c; varying float e; varying float w; uniform float D; void main(){gl_FragColor=c*clamp(w+.5-abs(e),0.,1.)*D;}`;
  // the heads of the lines, and the fine dust: kind 0 = dust at x y z, 1 = the head of a line
  const PV = `precision highp float; attribute vec4 a,b; uniform float T,R,C,Z,Y,A,L; varying vec4 c; ${HUE}
vec3 at(float t){float x=cos(t),y=sin(t)*cos(a.y),z=sin(t)*sin(a.y),k=a.x+T*1.047;return vec3(x*cos(k)-y*sin(k),(x*sin(k)+y*cos(k))*.35+z*.937,(x*sin(k)+y*cos(k))*.937-z*.35);}
void main(){vec3 p;float al,z;vec3 col;if(b.w>.5){float t=a.z+T*1.047*a.w;p=at(t);float d=(p.z+1.)*.5;p*=b.x*(1.+L*.05*sin(t*3.+T*5.));al=.25+.75*d;z=.0055+.0105*d;col=vec3(1.);}
 else{float k=T*1.047;p=vec3(a.x*cos(k)+a.z*sin(k),a.y,-a.x*sin(k)+a.z*cos(k));float d=(p.z+1.)*.5;p*=b.x;al=(.12+.6*d)*(b.x<1.?1.:.7);z=.0052+.006*d;col=hue(b.y+C);col=mix(col,b.x<1.?vec3(1.):col*.62,A*.8);}
 gl_Position=vec4(p.xy*R*vec2(1.,-1.)+vec2(0.,Y),0.,1.);gl_PointSize=max(2.,z*R*2./Z);c=vec4(col*al,al);}`;
  const PF = `precision mediump float; varying vec4 c; uniform float D; void main(){vec2 p=gl_PointCoord*2.-1.;gl_FragColor=c*(1.-smoothstep(.45,1.,dot(p,p)))*D;}`;
  // the ball itself: the soft light around it, the thin glass edge, the bright middle, and the waves while she speaks
  const BV = `attribute vec2 x; varying vec2 p; void main(){p=x;gl_Position=vec4(x,0.,1.);}`;
  const BF = `precision highp float; varying vec2 p; uniform float T,R,Y,D,L,H,S,G,A;
float up(float a,float b,float x){return clamp((x-a)/(b-a),0.,1.);} void add(inout vec4 o,vec3 c,float a){o+=vec4(c*a,a);} void over(inout vec4 o,vec3 c,float a){o=vec4(c*a,a)+o*(1.-a);}
void main(){vec2 q=p-vec2(0.,Y);float d=length(q),r=d/R,px=1.-up(.94,1.,length(p));vec4 o=vec4(0.);
 float far=(1.-up(1.08,1.5,r))*.15+(1.-up(.2,1.08,r))*.19; vec3 fog=mix(vec3(.35,.67,1.),vec3(.43,.47,1.),up(.2,1.08,r)); fog=mix(fog,vec3(.42,.95,.82),G*.6);
 if(A<.5)add(o,fog,far*(1.+.55*G+.35*S*L));
 else{over(o,vec3(.42,.56,.96),(1.-up(1.,1.5,r))*(1.-up(1.,1.5,r))*.34);vec3 b=mix(vec3(.80,.92,1.),vec3(.36,.56,.95),up(.05,.78,r));b=mix(b,vec3(.45,.38,.86),up(.72,1.,r));b=mix(b,vec3(.30,.72,.80),G*.35);b=mix(b,mix(vec3(.17,.30,.74),vec3(.27,.36,.88),up(.5,1.,r)),H*.88);b+=.10*up(.2,-.9,q.y/R*-1.);over(o,b,(1.-smoothstep(1.-.012/R,1.+.004/R,r))*.96);}
 float g=r<.86?.16*up(.55,.86,r):r<.985?mix(.16,.5,up(.86,.985,r)):.5*(1.-up(.985,1.015,r)); vec3 sh=mix(vec3(.31,.63,1.),vec3(.67,.92,1.),up(.7,.97,r)); add(o,mix(sh,vec3(1.),A*.7),g*(1.+.35*G)*(1.-A*.15));
 for(int i=0;i<3;i++){float f=fract(T*.42+float(i)/3.),k=(r-1.02-f*.42)/.022;add(o,mix(vec3(.55,.80,1.),vec3(.24,.42,.86),A),S*(1.-f)*f*4.*(.16+.44*L)*exp(-k*k)*(1.-.35*A));}
 float cr=.5*(1.+.32*S*L+.14*G),x=r/cr; float co=x<.16?mix(.95,.70,x/.16):x<.45?mix(.70,.26,(x-.16)/.29):.26*(1.-up(.45,1.,x)); vec3 cc=mix(vec3(1.),mix(vec3(.75,.94,1.),vec3(.43,.67,1.),up(.16,.45,x)),up(0.,.16,x)); co*=1.-.93*H;   /* the light in the middle makes room for the ear */
 if(A<.5)add(o,cc,co);else over(o,mix(vec3(1.),vec3(.86,.95,1.),up(.16,.6,x)),co*.95);
 gl_FragColor=min(o,vec4(1.))*D*px;}`;
  // the ear of light: grains on the same small relief as the star's ear (earShape), teal at the top, then blue, violet at the lobe
  const EV = `precision highp float; attribute vec4 a; uniform float T,R,J,Z,Y,N,L,O; varying vec4 c;   /* N how big, O how strong: first a soft glow, then the fine grains */
void main(){float b=a.w,e=.13*sin(T*.8),h=clamp((a.y+.70)/1.38,0.,1.);vec2 p=vec2(a.x*cos(e)+a.z*sin(e),a.y);
 vec3 col=h>.34?mix(vec3(.36,.68,1.),vec3(.40,.97,.90),smoothstep(.36,.86,h)):mix(vec3(.76,.44,1.),vec3(.36,.68,1.),smoothstep(.12,.34,h));
 col=mix(col*(.46+.80*b),vec3(1.),.42*b*b*b);
 float al=(.20+.80*b+.10*L)*J*O;gl_Position=vec4(p*R*1.30*(.90+.10*J)+vec2(0.,Y),0.,1.);gl_PointSize=max(1.6,(.0056+.0052*b)*N/Z);c=vec4(col*al,al);}`;
  const LINES = 54, SEG = 40, DUST = 420, EAR = 15000; let g = null, tries = 0, spare = null;
  function setup() {
    const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false }); if (!gl) return null;
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (g?.canvas === canvas) g = null; });
    const prog = (v, f, un, at) => { const p = gl.createProgram(); for (const [k, x] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const q = gl.createShader(k); gl.shaderSource(q, x); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q)); gl.attachShader(p, q); } gl.linkProgram(p);
      const o = { p }; for (const x of un) o[x] = gl.getUniformLocation(p, x); for (const x of at) o['_' + x] = gl.getAttribLocation(p, x); return o; };
    let seed = 9; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, buf = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); return b; };
    const li = [], pt = [];
    for (let i = 0; i < LINES; i++) {   // mixed, so the first part of the list is a good ball too (a slow phone draws only that part)
      const a = [rnd() * 6.283, Math.acos(2 * rnd() - 1), rnd() * 6.283, (1 + i % 2) * (i % 3 ? 1 : -1)], r = i % 10 < 7 ? .985 + .03 * rnd() : .45 + .45 * rnd(), hu = rnd(), len = 1.5 + 2.4 * rnd();
      const v = (k, s) => li.push(...a, r, hu, len, k / SEG, s); if (i) v(0, -1); for (let k = 0; k <= SEG; k++) { v(k, -1); v(k, 1); } if (i < LINES - 1) v(SEG, 1);
      pt.push(...a, r, hu, len, 1);
    }
    for (let i = 0; i < DUST; i++) { const y = 2 * rnd() - 1, a = rnd() * 6.283, q = Math.sqrt(1 - y * y), far = rnd() > .75, b = rnd(); pt.push(Math.cos(a) * q, y, Math.sin(a) * q, 0, far ? 1.08 + .22 * b : .99, b, 0, 0); }
    const ear = grainSky.ear(), er = []; for (let i = 0; i < EAR; i++) er.push(...ear(rnd));
    return { canvas, gl, ear: prog(EV, PF, 'TRJZYNLOD', 'a'), eb: buf(er), line: prog(VS, FS, 'TRLCZYAND', 'abs'), dot: prog(PV, PF, 'TRCZYALD', 'ab'), ball: prog(BV, BF, 'TRYDLHSGA', 'x'), lb: buf(li), pb: buf(pt), qb: buf([-1, -1, 1, -1, -1, 1, 1, 1]), per: (SEG + 1) * 2 + 2 };
  }
  /** without 3D graphics: the small picture, with the same moods */
  let spareEar = null;
  function simple(c, W, v, light, speak) {
    if (!spare || spare.light !== light) { spare = new Image(); spare.light = light; spare.onload = () => Look.redraw(); spare.src = Style.orb(light); }
    if (!spare.complete || !spare.naturalWidth) return; const u = W / 2; c.save(); c.translate(u, u + u * .03 * Math.sin(v.T * 1.05)); c.globalAlpha = Math.min(1, v.D ?? 1);
    if (speak > .05) for (let i = 0; i < 3; i++) { const f = (v.T * .42 + i / 3) % 1; c.strokeStyle = `rgba(110,160,255,${(speak * (1 - f) * f * 4 * .5).toFixed(2)})`; c.lineWidth = u * .015; c.beginPath(); c.arc(0, 0, u * .66 * (1.02 + f * .42), 0, 6.2832); c.stroke(); }
    c.rotate(v.T * .12); const z = u * .77; c.drawImage(spare, -z, -z, z * 2, z * 2); const q = u * .3 * (1 - .9 * (v.J || 0)) + .01, gr = c.createRadialGradient(0, 0, 0, 0, 0, q); gr.addColorStop(0, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(200,235,255,0)'); c.fillStyle = gr; c.beginPath(); c.arc(0, 0, q, 0, 6.2832); c.fill(); c.restore();
    if (v.J > .02) {
      if (!spareEar) { spareEar = document.createElement('canvas'); spareEar.width = spareEar.height = 320; const x = spareEar.getContext('2d'), pick = grainSky.ear(); let seed = 9; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
        for (let i = 0; i < 4200; i++) { const [px, py, , b] = pick(rnd), s = (py + .7) / 1.38; x.fillStyle = s > .55 ? '#8ffbee' : s > .25 ? '#7cc0ff' : '#cf8cff'; x.globalAlpha = .15 + .8 * b; x.fillRect(160 + px * 160 * .86, 160 - py * 160 * .86, 1.9, 1.9); } }
      c.globalAlpha = v.J * .55; c.fillStyle = '#1c2f80'; c.beginPath(); c.arc(W / 2, W / 2, W * .32, 0, 6.2832); c.fill(); c.globalAlpha = v.J; c.drawImage(spareEar, 0, 0, W, W); c.globalAlpha = 1; waves(c, W, v, light);
    }
  }
  /** the sound that goes into the ear: soft arcs beside the ball */
  function waves(c, W, v, light) {
    c.save(); c.translate(W / 2, W / 2); c.scale(W / 2, W / 2); c.lineCap = 'round'; c.strokeStyle = light ? '#1f62cf' : '#8fd4ff';
    for (let i = 0; i < 3; i++) { const f = (v.jug * .75 + i / 3) % 1; c.globalAlpha = v.J * Math.sin(Math.PI * f) * (.16 + .7 * Math.min(1, v.L || 0)); c.lineWidth = .02; c.beginPath(); c.arc(-.60 + .14 * f, 0, .34 - .08 * f, Math.PI * .78, Math.PI * 1.22); c.stroke(); }
    c.restore();
  }
  /** part: which part of the lines and the dust */
  function draw(target, v, part = 1) {
    const c = target.getContext('2d'), W = target.width, light = Style.light, speak = Math.max(0, Math.min(1, v.V || 0)); if (!c) throw new Error('2D drawing unavailable');
    if (!g && tries < 3) { tries++; try { g = setup(); } catch (e) { console.warn('orb', e); g = null; } }
    if (!g) { simple(c, W, v, light, speak); return; }
    const { gl, canvas, line, dot, ball } = g, k = Figure.small(target), ear = Math.max(0, Math.min(1, v.J || 0)), R = .655 + .065 * k, Y = (1 - k) * .035 * Math.sin(v.T * 1.05), size = R * (1 + .02 * Math.sin(v.T * 2.1)), Z = 2 / W, D = Math.min(1, v.D ?? 1);
    if (canvas.width !== W) canvas.width = canvas.height = W; gl.viewport(0, 0, W, W); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const set = (P, o) => { gl.useProgram(P.p); for (const k in o) if (P[k]) gl.uniform1f(P[k], o[k]); }, all = { T: v.T, R: size, Y, D, L: speak * (v.L || 0), A: light ? 1 : 0, C: v.T * .035, Z, N: 1 + .7 * k };
    const on = (n, k, step, from) => { gl.enableVertexAttribArray(n); gl.vertexAttribPointer(n, k, gl.FLOAT, false, step, from); };
    set(ball, { ...all, L: v.L || 0, H: v.J || 0, S: speak, G: v.G || 0 }); gl.bindBuffer(gl.ARRAY_BUFFER, g.qb); on(ball._x, 2, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disableVertexAttribArray(ball._x);
    if (!light) gl.blendFunc(gl.ONE, gl.ONE);   // light on dark adds up
    const n = Math.round(LINES * part * (1 - .5 * k)), dust = Math.round(DUST * part * (1 - k)); set(line, { ...all, D: D * (1 - .5 * ear) }); gl.bindBuffer(gl.ARRAY_BUFFER, g.lb); on(line._a, 4, 36, 0); on(line._b, 4, 36, 16); on(line._s, 1, 36, 32); gl.drawArrays(gl.TRIANGLE_STRIP, 0, n * g.per - 2); gl.disableVertexAttribArray(line._s);
    set(dot, { ...all, D: D * (1 - .5 * ear) }); gl.bindBuffer(gl.ARRAY_BUFFER, g.pb); on(dot._a, 4, 32, 0); on(dot._b, 4, 32, 16); if (dust) { gl.drawArrays(gl.POINTS, 0, n); gl.drawArrays(gl.POINTS, LINES, dust); } gl.disableVertexAttribArray(dot._a); gl.disableVertexAttribArray(dot._b);
    if (ear > .01) {
      const how = { ...all, J: ear, L: v.L || 0 }, grains = Math.round(EAR * part * (1 - .7 * k)); gl.bindBuffer(gl.ARRAY_BUFFER, g.eb); on(g.ear._a, 4, 16, 0);
      set(g.ear, { ...how, N: 9, O: .05 / part }); gl.drawArrays(gl.POINTS, 0, Math.round(900 * part)); set(g.ear, { ...how, N: (1 + .5 * k) * Math.pow(part, -.4), O: light ? 1 : .66 }); gl.drawArrays(gl.POINTS, 0, grains); gl.disableVertexAttribArray(g.ear._a);
    }
    if (gl.isContextLost()) { g = null; simple(c, W, v, light, speak); return; }
    c.drawImage(canvas, 0, 0, W, W); if (ear > .01) waves(c, W, v, light);
  }
  return Object.assign(draw, { free() { if (!g) return false; const { gl, canvas } = g; g = null; tries = 0; try { gl.getExtension('WEBGL_lose_context')?.loseContext(); canvas.width = canvas.height = 1; } catch (e) { } return true; } });   // the memory is given back, the next picture makes it again
})();

/* The picture of Himma: the grains or the orb. cube.js puts the cube around this. */
{
  const FULL = 824; let part = 1, slow = 0;
  /** a page's canvas has at most 1.5 dots for each point of the screen here; the grains keep their own fine size */
  Figure.size = (canvas, fine) => { const s = Figure.span(canvas, true), w = fine ? s < 170 ? 400 : FULL : Math.max(96, Math.min(FULL, Math.round(s * Math.min(1.5, devicePixelRatio || 1) / 8) * 8)); if (canvas.width !== w) canvas.width = canvas.height = w; };
  /** 0 = a big picture, 1 = a small one, and softly between them: a small one has fewer and thicker lines */
  Figure.small = canvas => Math.max(0, Math.min(1, (185 - Figure.span(canvas)) / 35));
  const grains = Figure.draw;
  Figure.paint = (canvas, v, share) => {   // draws on a clean canvas; may stand inside a turned or smaller space
    if (!Style.aurora) { grains(canvas, v, share); return; }
    const at = performance.now(); orbSky(canvas, v, Math.min(part, share < .3 ? .4 : share < .6 ? .7 : 1)); const cost = performance.now() - at; slow = cost > 12 ? slow + 1 : Math.max(0, slow - .3); if (slow > 8 && part > .4) { part = Math.max(.4, part * .7); slow = 0; }
  };
  Figure.draw = (canvas, v, share) => { Figure.size(canvas, !Style.aurora); const c = canvas.getContext('2d'); c.clearRect(0, 0, canvas.width, canvas.height); Figure.paint(canvas, v, share); };
  Figure.gap = mode => Style.aurora ? agentMood.nap > .9 ? 80 : 30 : null;
}

/* ---------- the northern lights (or the sunrise) behind the pages ----------
   A very small picture (56 x 92 dots) that the browser makes big and soft: about 11 pictures a second are enough, because it moves so slowly. */
const Lights = {
  W: 56, H: 92, T: 0, last: 0, timer: 0, c: null,
  DARK: [[70, 225, 200, .215, .050, 0, .46], [110, 120, 255, .315, .062, 2, .50], [205, 95, 220, .415, .050, 4, .38]], LIGHT: [[132, 200, 255, .16, .075, 0, .55], [255, 190, 160, .33, .075, 2, .62], [206, 178, 250, .50, .085, 4, .52], [255, 214, 170, .84, .10, 5, .5]],
  still() { return matchMedia('(prefers-reduced-motion:reduce)').matches || document.body.matches('.nomove, [data-tab="ask"]'); },
  off() { return !Style.aurora || document.documentElement.dataset.contrast === 'high'; },
  wake() { const sky = $('#sky'); if (!sky) return; if (this.off()) { this.c?.remove(); this.c = null; return; } if (!this.c) { this.c = document.createElement('canvas'); this.c.className = 'au-sky'; this.c.width = this.W; this.c.height = this.H; sky.append(this.c); } this.draw(); this.plan(); },
  plan() { if (this.timer || this.still() || document.hidden || !this.c) return; this.timer = setTimeout(() => { this.timer = 0; if (!this.c || document.hidden) return; if (!document.body.matches('.fs-open,.board-open,.phone-locked')) this.draw(); this.plan(); }, 90); },
  draw() {
    const x = this.c?.getContext('2d'); if (!x) return; const now = performance.now(); if (!this.still()) this.T += Math.min(.2, (now - this.last) / 1000); this.last = now;
    const { W, H } = this, T = this.T * .34, img = this.img ||= x.createImageData(W, H), d = img.data, B = Style.light ? this.LIGHT : this.DARK, n = B.length, top = Style.light ? .85 : .64, yc = new Float32Array(n), hh = new Float32Array(n);
    // never brighter than "top", also where two lights meet: the words in front stay easy to read (4.5:1)
    for (let i = 0; i < W; i++) {
      const u = i / W; for (let k = 0; k < n; k++) { const p = B[k][5]; yc[k] = B[k][3] + .050 * Math.sin(u * 4.8 + T + p) + .023 * Math.sin(u * 9.1 - T * 2 + p); hh[k] = B[k][4] * (.8 + .3 * Math.sin(u * 3.1 - T * .7 + p * 2)); }
      for (let j = 0; j < H; j++) { let r = 0, g = 0, b = 0, a = 0; for (let k = 0; k < n; k++) { const q = (j / H - yc[k]) / hh[k]; if (q > 2.6 || q < -3.6) continue; const e = B[k][6] * Math.exp(-q * q * (q < 0 ? .55 : 1)); r += B[k][0] * e; g += B[k][1] * e; b += B[k][2] * e; a += e; }
        const o = (j * W + i) * 4; if (a > .003) { d[o] = r / a; d[o + 1] = g / a; d[o + 2] = b / a; } d[o + 3] = top * (1 - Math.exp(-a / top)) * 255; }
    }
    x.putImageData(img, 0, 0);
  },
};
document.addEventListener('visibilitychange', () => Lights.plan());
new MutationObserver(() => { if (Lights.c) { if (Lights.still()) Lights.draw(); Lights.plan(); } }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

/* ---------- the morning sky of the light look: one still layer behind the pages, only the clouds move (day.css) ---------- */
{
  const sky = $('#sky'); sky?.insertAdjacentHTML('beforeend', `<div class="mo-sky"><i class="mo-sun"></i><i class="mo-cl mo-a"></i><i class="mo-cl mo-b"></i><i class="mo-cl mo-c"></i><i class="mo-cl mo-d"></i><svg class="mo-hill" viewBox="0 -9 390 134" preserveAspectRatio="none"><path d="M0 24c70-38 130-30 200-8s130 14 190-16v134H0z" fill="#bfe8c6" opacity=".9"/><path d="M0 56c90-26 170-8 240 2s110 0 150-14v90H0z" fill="#98d8ac"/></svg></div>`);
  // the bar with the name stands on the sky itself; it gets a ground only when something slides under it
  const mark = () => document.documentElement.classList.toggle('scrolled', scrollY > 6); addEventListener('scroll', mark, { passive: true }); mark();
}

/* ---------- hooks ---------- */
{ const k = Object.getOwnPropertyDescriptor(Look, 'key').get; Object.defineProperty(Look, 'key', { get() { return Style.aurora ? 'star' : k.call(Look); } }); }   // the orb has no other characters
{ const o = Look.open; Look.open = function () { if (!Style.aurora) return o.apply(this, arguments); }; }
{ const a = UI.applySettings; UI.applySettings = function () { const x = a.apply(this, arguments); Style.apply(); return x; }; }
{ // a place is saved: one calm glow around the button, no little stars
  const s = Magic.save; Magic.save = function (el) {
    if (!Style.aurora) return s.apply(this, arguments); if (!el || document.hidden || Lights.still()) return false; const r = el.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) return false;
    const g = document.createElement('i'); g.className = 'au-glow'; g.setAttribute('aria-hidden', 'true'); g.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${getComputedStyle(el).borderTopLeftRadius}`; g.addEventListener('animationend', () => g.remove()); document.body.append(g); setTimeout(() => g.remove(), 2600); return true;
  };
}
{ // the bars of the phone follow the sky
  const s = Scene.tint; Scene.tint = function () {
    const x = s.apply(this, arguments), r = document.documentElement; if (r.dataset.contrast === 'high') return x; const c = Style.light ? Style.aurora ? '#cfe6fb' : '#64bbf6' : Style.aurora ? '#0c1030' : ''; if (!c) return x;
    const m = $('meta[name=theme-color]'); if (m) m.content = c; try { window.HimmaAndroid?.setSystemBars?.(c, Style.light ? '#ffffff' : '#101434'); } catch (e) { } return x;
  };
}
{ // Settings, Look and text size
  const f = UI.renderFamily; UI.renderFamily = function () {
    const x = f.apply(this, arguments), th = $('#s-family [data-act=set-theme]')?.closest('.field'); if (th && !$('#s-family .sygrid')) th.insertAdjacentHTML('beforebegin', `<div class="field"><span class="lbl">${h(t('syT'))}</span>${Style.cards()}</div>`); return x;
  };
}
if (State.get()) Style.apply();
