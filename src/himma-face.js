/* Himma's portrait uses the bundled picture. It has no access to the microphone,
   the conversation, family data or the network. Speech supplies an on/off cue.
   If the phone has no hardware WebGL, the picture and light rings still work. */
const HimmaFace = (() => {
  const clamp = (x, min = 0, max = 1) => Math.max(min, Math.min(max, x));
  let current = null;

  // A relief mesh with separate lip edges, a hinged jaw and a strip between
  // the lips for the mouth. Coordinates refer to the 1254 x 1254 original.
  const vertexSource=`
  precision highp float;
  attribute vec3 a;
  attribute vec4 shape;
  attribute vec3 bone;
  uniform float jaw,rounding,yaw,tilt,nod,breath,tm,release;
  uniform vec2 resolution;
  varying vec2 uv;
  varying vec3 lip;
  varying float cloud;
  void main(){
   vec3 v=a;
   uv=a.xy/1254.;
   lip=vec3(shape.y,shape.z,bone.y);
   float depth=a.z;
   float x=a.x-625.;
   float y=a.y-505.;
   float head=shape.w;
   float amount=jaw*shape.x;
   float push=rounding*bone.x;
   v.x-=x*push*.115;
   v.z+=push*12.;
   v.y+=amount;
   v.z-=amount*.19;
   float ny=nod*head;
   float nx=yaw*head;
   float sn=sin(nx),cs=cos(nx);
   float localZ=v.z-145.;
   v.x=625.+(v.x-625.)*cs+localZ*sn;
   v.z=145.+localZ*cs-x*sn;
   v.y+=ny*(v.z-80.) + tilt*x*head + (1.-.62*head)*breath;
   v.z-=y*ny;
   v.x+=yaw*34.*head-tilt*y*head;
   float p=3500./(3500.-(v.z-depth));
   vec2 uvP=vec2((v.x-627.)/627.,(627.-v.y)/627.)*p;
   cloud=bone.z;
   if(bone.z>0.){
    float s=bone.z;
    float f=fract(0.14*tm+s*27.5);
    float wind=f*(.14+release*1.15);
    uvP.x+=sign(x)*wind*(.12+.48*s)+wind*.14*sin(tm*1.15+29.*s);
    uvP.y+=wind*(.16+.39*s);
    cloud=.4+sin(f*3.14159)*(.24+release*.46);
    gl_PointSize=resolution.x/500.*(.55+1.4*s+release*.6);
   }
   gl_Position=vec4(uvP,0.,1.);
  }`;
  const fragmentSource=`
  precision highp float;
  varying vec2 uv;
  varying vec3 lip;
  varying float cloud;
  uniform float tm,jaw,blink,release;
  uniform vec2 resolution;
  uniform sampler2D tex;
  float n(vec2 f){return fract(sin(dot(f,vec2(27.13,61.97)))*4383.87);}
  vec3 lid(vec3 col,vec2 p,vec2 origin,float slope,float width){
   float x=(p.x-origin.x)/width;
   if(abs(x)>=1. || blink<.001)return col;
   float y=p.y-origin.y-x*slope;
   float r=max(0.,1.-x*x);
   float up=-16.*r,down=14.*r;
   float edge=up+(down-up)*blink;
   float inside=smoothstep(up-5.,up+3.,y)*(1.-smoothstep(edge,edge+2.,y))*smoothstep(0.,.28,r)*smoothstep(.0,.25,blink);
   vec3 fold=texture2D(tex,vec2(p.x,p.y-20.-(y-up)*.73)/1254.).rgb;
   fold=fold*.22+vec3(.06,.39,.54)*(.7+.14*n(floor(p*1.3)));
   col=mix(col,fold,inside);
   float line=(1.-smoothstep(1.,4.6,abs(y-edge)))*smoothstep(0.,.20,r);
   return mix(col,vec3(.006,.055,.119),line*blink);
  }
  void main(){
   vec2 p=uv*1254.;
   vec3 color=texture2D(tex,uv).rgb;
   float brightness=max(max(color.g,color.b),color.r);
   if(cloud>0.){
     if(brightness<.14)discard;
     float disc=1.-smoothstep(.06,.51,length(gl_PointCoord-.5));
     gl_FragColor=vec4(color*1.75,disc*min(1.,brightness*cloud));return;
   }
   color=lid(color,p,vec2(552.,376.5),12.,51.);
   color=lid(color,p,vec2(734.,404.),4.7,48.);
   if(lip.z>.5){
    float x=lip.x,v=lip.y;
    float curve=v+.085*x*x;
    float teeth=smoothstep(.01,.17,curve)*(1.-smoothstep(.23,.35,curve))*smoothstep(.07,.46,jaw);
    vec3 mouth=vec3(.002,.039,.092)+vec3(.025,.13,.195)*smoothstep(.65,.99,v);
    mouth+=vec3(.29,.62,.78)*teeth*(1.-.75*x*x);
    color=mix(color,mouth,smoothstep(0.,.12,v)*smoothstep(0.,.115,1.-v)*smoothstep(.02,.26,jaw));
   }
   float lines=sin(gl_FragCoord.y*6.283185/(resolution.x/110.)-tm*1.5);
   color*=.945+.062*lines;
   color+=vec3(.02,.12,.18)*pow(max(lines,0.),4.)*brightness;
   float band=exp(-pow(abs(uv.y-fract(tm*.108))/.032,2.));
   color+=vec3(.055,.13,.14)*band*brightness;
   float side=smoothstep(.23,.49,abs(uv.x-.49)+uv.y*.055);
   float grain=n(floor(p*.59));
   float scattered=smoothstep(.08,.78,side*release+smoothstep(.59,.89,uv.y)*release*.52);
   color*=1.-.8*scattered*step(grain,.75);
   float alpha=smoothstep(.008,.17,brightness);
   gl_FragColor=vec4(color,alpha);
  }`;

  function makeMesh() {
    const lip = [[0,547],[537,547],[554,557],[573,564],[598,570],[626,576],
      [638,577],[652,576],[676,576],[686,574],[705,568],[1255,568]];
    function lipY(x) {
      for (let i = 1; i < lip.length; i++) {
        if (x > lip[i][0]) continue;
        const [x0, y0] = lip[i - 1], [x1, y1] = lip[i];
        return y0 + (y1 - y0) * (x - x0) / (x1 - x0);
      }
      return 568;
    }
    function smooth(a, b, x) {
      const z = clamp((x - a) / (b - a));
      return z * z * (3 - 2 * z);
    }
    // Nose, cheeks, sockets and cloth follow the same head rotation.
    function depth(x, y) {
      const d = (a, b, c, e) => Math.exp(-(((x - a) / c) ** 2 + ((y - b) / e) ** 2));
      const r = ((x - 632) / 295) ** 2 + ((y - 402) / 356) ** 2;
      return 32 + 185 * Math.sqrt(Math.max(0, 1 - r)) + 41*d(630,420,32,90)
        + 36*d(626,493,42,37) + 17*d(625,563,87,57) + 19*d(625,662,75,57)
        + 21*d(515,477,62,67) + 22*d(745,488,63,59) - 12*d(552,377,66,38)
        - 13*d(733,401,60,40) + 90*d(630,795,259,186) + 45*d(632,1100,565,165);
    }

    const columns = 120, half = 49, stride = columns + 1, samples = 6100;
    const surface = (2 * half + 2) * stride;
    const coords = new Float32Array((surface + 2 * stride + samples) * 10);
    const triangles = new Uint16Array((2 * half + 1) * columns * 6);
    let vertex = 0, index = 0;
    function point(x, y, edge, strip, seed = 0) {
      const delta = y - lipY(x), f = (x - 622) / 84;
      const lipWeight = Math.pow(Math.max(0, 1 - f * f), 1.38);
      let jaw;
      if (delta < -.00001) jaw = -5.7 * lipWeight * Math.exp(delta / 21);
      else if (delta <= .00001) jaw = (-5.7 + 32 * edge) * lipWeight;
      else jaw = 26.3 * lipWeight * Math.exp(-delta / 40);
      jaw += 14 * smooth(0, 58, delta) * (1 - smooth(93, 193, delta)) * Math.exp(-(((x - 622) / 126) ** 2));
      const offset = vertex++ * 10;
      coords.set([x, y, depth(x, y), jaw, f, edge, 1 - smooth(668, 904, y),
        Math.exp(-f * f * .94 - Math.abs(delta) / 51), strip, seed], offset);
    }
    // Denser around the centreline and mouth to keep the smile smooth.
    function columnX(i) {
      const a = i / columns * 2 - 1;
      return 627 + 627 * (.51 * a + .49 * a ** 3);
    }
    for (let j = 0; j < 2 * half + 2; j++) {
      const above = j <= half, f = (above ? half - j : j - half - 1) / half;
      for (let i = 0; i <= columns; i++) {
        const x = columnX(i), mid = lipY(x);
        point(x, mid + (above ? -mid : 1254 - mid) * (.45 * f + .55 * f * f), above ? 0 : 1, 0);
        if (!j || j === half + 1 || !i) continue;
        const k = j * stride + i;
        triangles.set([k-stride-1, k-1, k, k, k-stride, k-stride-1], index);
        index += 6;
      }
    }
    for (let i = 0; i <= columns; i++) {
      const x = columnX(i), k = vertex;
      point(x, lipY(x), 0, 1);
      point(x, lipY(x), 1, 1);
      if (i) {
        triangles.set([k-2, k-1, k, k, k-1, k+1], index);
        index += 6;
      }
    }
    const cloud = vertex;
    let seed = 4267;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < samples; i++) {
      const s = random(), x = random() * 1254, y = 50 + random() * 1080;
      if (Math.abs(x - 634) > 180 || y > 718) point(x, y, 0, 0, s);
    }
    return { coords: coords.subarray(0, vertex * 10), triangles, cloud, count: vertex - cloud };
  }

  // Keep one drawing surface across Ask re-renders. Recreating a WebGL
  // context for every answer can quickly exhaust a phone's context limit.
  let renderer = null;
  function createRenderer(canvas, image) {
    const gl = canvas.getContext('webgl', {
      alpha: true, depth: false, antialias: false, premultipliedAlpha: false,
      powerPreference: 'low-power', failIfMajorPerformanceCaveat: true
    });
    if (!gl || gl.isContextLost()) return null;
    const program = gl.createProgram();
    for (const [kind, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]]) {
      const shader = gl.createShader(kind);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return null;
    }
    gl.useProgram(program);
    const loc = {};
    for (const name of 'jaw rounding yaw tilt nod breath tm blink release resolution'.split(' ')) {
      loc[name] = gl.getUniformLocation(program, name);
    }
    const { coords, triangles, cloud, count } = makeMesh();
    const triangleCount = triangles.length;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, coords, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, triangles, gl.STATIC_DRAW);
    for (const [name, size, offset] of [['a', 3, 0], ['shape', 4, 3], ['bone', 3, 7]]) {
      const input = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(input);
      gl.vertexAttribPointer(input, size, gl.FLOAT, false, 40, offset * 4);
    }
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    if (gl.getError() !== gl.NO_ERROR) return null;
    gl.clearColor(0, 0, 0, 0);
    let size = 0;
    function draw(height, t, amp, turn, drag) {
      const w = Math.round(Math.min(800, height * clamp(window.devicePixelRatio || 1, 1.45, 2.1)));
      if (w !== size) {
        canvas.width = canvas.height = size = w;
        gl.viewport(0, 0, w, w);
        gl.uniform2f(loc.resolution, w, w);
      }
      gl.uniform1f(loc.jaw, amp);
      gl.uniform1f(loc.rounding, amp * (.42 + .41 * Math.sin(t * 18)));
      gl.uniform1f(loc.yaw, .057 * Math.sin(t * .86) + .15 * turn + .14 * drag);
      gl.uniform1f(loc.tilt, .016 * Math.sin(t * .78) + turn * .032);
      gl.uniform1f(loc.nod, .015 * Math.sin(t * .89) + .018 * amp + .04 * turn);
      gl.uniform1f(loc.breath, 5 * Math.sin(t * 1.56));
      gl.uniform1f(loc.tm, t);
      gl.uniform1f(loc.blink, Math.exp(-(((t % 5.9 - 4.63) / .061) ** 2)));
      gl.uniform1f(loc.release, Math.abs(turn) * .87 + Math.abs(drag) * .4);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.disable(gl.BLEND);
      gl.drawElements(gl.TRIANGLES, triangleCount, gl.UNSIGNED_SHORT, 0);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE);
      gl.drawArrays(gl.POINTS, cloud, count);
    }
    return { canvas, draw, lost: () => gl.isContextLost() };
  }

  // Rings, waves and fading particles also work without WebGL.
  function lightLayers(dust, wave) {
    const sky = dust.getContext('2d'), rings = wave.getContext('2d');
    if (!sky || !rings) return null;
    let seed = 7, width = 0, color, glow;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const stars = Array.from({ length: 480 }, () => [rand(), rand(), rand(), rand(), rand()]);
    function prepare(canvas, ctx) {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      const dpr = clamp(window.devicePixelRatio || 1, 1.25, 2);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalCompositeOperation = 'lighter';
      }
      ctx.clearRect(0, 0, w, h);
      return [w, h];
    }
    function point(ctx, x, y, size, light, alpha) {
      ctx.globalAlpha = Math.min(1, alpha);
      ctx.fillStyle = light;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
    return function paint(t, amplitude, burst) {
      const [w, h] = prepare(dust, sky);
      for (const [i, j, k, b, l] of stars) {
        const f = (k + t * (.039 + .078 * i)) % 1, side = i > .5 ? 1 : -1;
        const rho = w * (.16 + .37 * j + .215 * f * burst);
        const x = w * .5 + side * rho + Math.sin(t * .7 + 37 * i + f * 3) * 8;
        const y = h * (.96 - .82 * f) + Math.cos(22 * l + t) * 9;
        const opacity = (.15 + .5 * l) * Math.sin(Math.PI * f) ** 1.6 * (.45 + .45 * Math.sin(b * 47 + t * 2) ** 2 + burst);
        point(sky, x, y, .2 + b ** 5 * .95 + burst * .45, l < .45 ? '#308fff' : '#87fbff', opacity);
      }
      const [ww, hh] = prepare(wave, rings), mid = hh * .54;
      if (!ww || !hh) return;
      if (ww !== width) {
        width = ww;
        color = rings.createLinearGradient(0, 0, ww, 0);
        color.addColorStop(0, '#1262ff00');
        color.addColorStop(.16, '#2482ff');
        color.addColorStop(.41, '#39d4fe');
        color.addColorStop(.56, '#46f7ff');
        color.addColorStop(.84, '#316fff');
        color.addColorStop(1, '#3561ef00');
        glow = rings.createRadialGradient(0, 0, 0, 0, 0, ww * .45);
        glow.addColorStop(0, 'rgba(40,185,255,.35)');
        glow.addColorStop(.42, 'rgba(0,154,255,.20)');
        glow.addColorStop(1, 'rgba(0,77,246,0)');
      }
      rings.globalAlpha = 1;
      rings.save();
      rings.translate(ww / 2, mid + 4);
      rings.scale(1, .13);
      rings.fillStyle = glow;
      rings.fillRect(-ww / 2, -ww / 2, ww, ww);
      rings.restore();
      rings.strokeStyle = color;
      const strength = .82 + .18 * Math.sin(t * .8);
      for (let j = 0; j < 21; j++) {
        const s = j / 20, q = (s - .5) * 2, phase = 1.8 * s + t * 1.14;
        rings.beginPath();
        rings.globalAlpha = j % 5 === 0 ? .44 : .14;
        rings.lineWidth = j % 5 === 0 ? .91 : .58;
        for (let x = -2; x < ww + 4; x += Math.max(2.5, ww / 180)) {
          const n = x / ww * 2 - 1;
          const env = Math.min(1, Math.pow(Math.abs(n) * 1.48, .79)) * strength;
          const y = mid + q * 8 + env * (Math.sin(n * 5.4 + phase) * 12 + Math.sin(n * 4.2 - phase * .8 + q) * 9)
            + Math.cos(6 * n - phase) * 3 + amplitude * 9 * Math.sin(n * 17 - phase * 3) * Math.exp(-n * n * 2);
          if (x < 0) rings.moveTo(x, y);
          else rings.lineTo(x, y);
        }
        rings.stroke();
      }
      for (let j = 0; j < 5; j++) {
        rings.globalAlpha = [.19, .51, .16, .24, .16][j];
        rings.lineWidth = j === 1 ? 1.3 : .73;
        rings.beginPath();
        rings.ellipse(ww * .5, mid + 4 + j * 1.7, ww * (.297 + .024 * j + .018 * amplitude), hh * (.07 + j * .013), 0, 0, Math.PI * 2);
        rings.stroke();
      }
      for (const [i, j, k, b, l] of stars) {
        const angle = i * Math.PI * 2 + t * (.08 + .13 * l), sin = Math.sin(angle);
        const x = ww * .5 + ww * (.31 + b * .125 + burst * .1) * Math.cos(angle);
        const y = mid + 7 + hh * .13 * sin + (j - .5) * 13 + (burst + .07) * (k - .5) * 56;
        point(rings, x, y, .22 + .74 * k * k + burst * .29, b < .38 ? '#a4fbff' : '#2fafff',
          (.12 + .405 * (1 + sin)) * (.3 + .62 * l));
      }
    };
  }

  function stop() {
    if (!current) return;
    const old = current;
    current = null;
    old.dispose();
  }

  function mount(root) {
    const hero = root?.matches?.('.hm-hero') ? root : root?.querySelector('.hm-hero');
    if (current?.hero === hero && hero?.isConnected && hero.contains(current.art)) {
      current.update();
      return;
    }
    const speaking = !!current?.speaking, listening = !!current?.listening;
    stop();
    if (!hero?.isConnected) return;
    const art = hero.querySelector('.hm-art'), dust = hero.querySelector('.hm-dust');
    const wave = hero.querySelector('.hm-ripple');
    let canvas = hero.querySelector('.hm-avatar');
    if (!art || !canvas || !dust || !wave) return;
    if (renderer?.lost()) renderer = null;
    if (renderer && renderer.canvas !== canvas) {
      canvas.replaceWith(renderer.canvas);
      canvas = renderer.canvas;
    }
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const origin = performance.now(), cleanup = [];
    let raf = 0, last = -1000, pose = 0, aim = 0, burstAt = -10000;
    let pointer = null, inView = !window.IntersectionObserver, moving = false;
    let layers, didTry = false, level = 0;
    const session = { hero, art, dispose, update, speaking, listening, turnAt: -10000 };
    current = session;
    function on(target, event, fn) {
      target.addEventListener(event, fn);
      cleanup.push(() => target.removeEventListener(event, fn));
    }
    function staticImage() {
      art.hidden = false;
      canvas.hidden = true;
    }
    function release() {
      if (pointer !== null && hero.hasPointerCapture?.(pointer)) hero.releasePointerCapture(pointer);
      pointer = null;
      aim = 0;
    }
    function move(event) {
      if (event.pointerId !== pointer) return;
      const box = hero.getBoundingClientRect();
      aim = clamp((event.clientX - box.left) / Math.max(box.width, 1) * 2 - 1, -1, 1);
    }
    function down(event) {
      if (event.target.closest('button,a,input') || event.button !== 0 || pointer !== null) return;
      pointer = event.pointerId;
      try { hero.setPointerCapture(pointer); } catch {}
      burstAt = performance.now();
      move(event);
    }
    function pause() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      release();
      pose = level = 0;
      moving = false;
      hero.removeEventListener('pointerdown', down);
      hero.removeEventListener('pointermove', move);
      for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) hero.removeEventListener(name, release);
    }
    function dispose() {
      pause();
      for (const off of cleanup) off();
      staticImage();
      // The cache may retain only the WebGL canvas, never the old page.
      if (canvas === renderer?.canvas && canvas.parentNode) canvas.replaceWith(canvas.cloneNode(false));
    }
    function attached() {
      if (session !== current) return false;
      if (hero.isConnected && hero.contains(art) && hero.contains(canvas)) return true;
      stop();
      return false;
    }
    function update() {
      if (!attached()) return;
      if (document.hidden || !inView || !hero.clientHeight) {
        pause();
        return;
      }
      if (layers === undefined) {
        try { layers = lightLayers(dust, wave); } catch { layers = null; }
      }
      if (media.matches || document.body.classList.contains('still')) {
        pause();
        staticImage();
        layers?.(1, 0, 0);
        return;
      }
      if (!moving) {
        moving = true;
        hero.addEventListener('pointerdown', down);
        hero.addEventListener('pointermove', move);
        for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) hero.addEventListener(name, release);
      }
      if (!raf) raf = requestAnimationFrame(tick);
    }
    function tick(now) {
      raf = 0;
      if (!attached()) return;
      if (document.hidden || !inView || !hero.clientHeight) return pause();
      if (!moving) return;
      const elapsed = Math.max(0, now - session.turnAt) / 1000, t = Math.max(0, now - origin) / 1000;
      const active = session.speaking || session.listening || elapsed < 1.55 || pointer !== null || now - burstAt < 1200;
      if (now - last >= (active ? 32 : 54)) {
        last = now;
        if (!didTry && !renderer && art.complete && art.naturalWidth) {
          didTry = true;
          try { renderer = createRenderer(canvas, art); } catch { staticImage(); }
        }
        pose += (aim - pose) * .23;
        // On-device speech gives start/end events, not audio samples.
        // Vary the jaw with an approximate rhythm only while speech is active.
        const syllable = .5 + .24 * Math.cos(t * 32) + .26 * Math.sin(t * 17);
        const target = session.speaking ? syllable * (.72 + .25 * Math.sin(t * 6)) : 0;
        level += (target - level) * (target > level ? .74 : .51);
        if (level < .014) level = 0;
        const amp = level * (.84 + .11 * Math.sin(t * 29) + .055 * Math.sin(t * 48));
        const turn = elapsed < 1.55 ? Math.sin(4.09 * elapsed) * Math.exp(-1.5 * elapsed) * 1.83 : 0;
        const burst = clamp(Math.abs(turn) + Math.abs(pose) * .4 + Math.exp(-(now - burstAt) / 500));
        if (renderer && !renderer.lost()) {
          try {
            renderer.draw(hero.clientHeight, t, amp, turn, pose);
            if (canvas.hidden) {
              canvas.hidden = false;
              art.hidden = true;
            }
          } catch {
            renderer = null;
            didTry = true;
            staticImage();
          }
        }
        if (layers) {
          const pulse = session.listening ? .52 + .31 * Math.sin(8 * t) : 0;
          layers(t, Math.max(pulse, amp), burst);
        }
      }
      raf = requestAnimationFrame(tick);
    }
    staticImage();
    on(canvas, 'webglcontextlost', event => {
      event.preventDefault();
      renderer = null;
      didTry = true;
      staticImage();
    });
    on(canvas, 'webglcontextrestored', () => { didTry = false; update(); });
    on(document, 'visibilitychange', update);
    if (media.addEventListener) on(media, 'change', update);
    else {
      media.addListener(update);
      cleanup.push(() => media.removeListener(update));
    }
    if (window.IntersectionObserver) {
      const visibility = new IntersectionObserver(entries => {
        inView = entries[entries.length - 1].isIntersecting;
        update();
      });
      visibility.observe(hero);
      cleanup.push(() => visibility.disconnect());
    }
    if (window.ResizeObserver) {
      const size = new ResizeObserver(update);
      size.observe(hero);
      cleanup.push(() => size.disconnect());
    } else on(window, 'resize', update);
    const changes = new MutationObserver(update);
    // Watch only the direct ancestors. Also catch app page replacement when
    // the animation is paused, e.g. on a phone with reduced motion enabled.
    for (let el = art.parentElement; el; el = el.parentElement) {
      changes.observe(el, {
        childList: true, attributes: true, attributeFilter: ['class', 'hidden']
      });
    }
    cleanup.push(() => changes.disconnect());
    update();
  }

  return {
    mount, stop,
    turn() { if (current) current.turnAt = performance.now(); },
    setSpeaking(active) { if (current) current.speaking = !!active; },
    setListening(active) { if (current) current.listening = !!active; }
  };
})();
