/* Himma's agent: about 115,000 grains drawn by the phone's graphics chip.
   Waiting: a happy star that juggles three balls. Thinking: the same star, faster, with a green light.
   Listening: one ear, with waves of sound. Speaking: a heart that beats clearly, inside a thin ring.
   The canvas and the microphone have separate lifetimes. */
const grainSky = (() => {
  const VS = `precision highp float;
attribute vec4 a; attribute vec3 k,st; attribute vec4 er,cc;   /* cc: the grain's own colour in another look (Look), alpha 0 = the star */
uniform float T,B,L,Q,W,P,H,Z,D,S,G,E,I,J,K; uniform vec3 M; uniform float Y; varying vec4 c; varying float s;
vec4 m4(vec4 x){return mod(((x*34.)+1.)*x,289.);}
float sn(vec3 v){const vec2 C=vec2(1./6.,1./3.);vec3 i=floor(v+dot(v,C.yyy)),x0=v-i+dot(i,C.xxx),g=step(x0.yzx,x0.xyz),l=1.-g,i1=min(g.xyz,l.zxy),i2=max(g.xyz,l.zxy),x1=x0-i1+C.xxx,x2=x0-i2+C.yyy,x3=x0-.5;i=mod(i,289.);
 vec4 p=m4(m4(m4(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));float n=.142857142857;vec3 ns=n*vec3(0.,.5,1.)*vec3(1.);ns=vec3(n*2.,n*.5-1.,n);
 vec4 j=p-49.*floor(p*ns.z*ns.z),x_=floor(j*ns.z),y_=floor(j-7.*x_),x=x_*ns.x+ns.y,y=y_*ns.x+ns.y,h=1.-abs(x)-abs(y),b0=vec4(x.xy,y.xy),b1=vec4(x.zw,y.zw),s0=floor(b0)*2.+1.,s1=floor(b1)*2.+1.,sh=-step(h,vec4(0.)),a0=b0.xzyw+s0.xzyw*sh.xxyy,a1=b1.xzyw+s1.xzyw*sh.zzww;
 vec3 p0=vec3(a0.xy,h.x),p1=vec3(a0.zw,h.y),p2=vec3(a1.xy,h.z),p3=vec3(a1.zw,h.w);vec4 r=1.79284291400159-.85373472095314*vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3));p0*=r.x;p1*=r.y;p2*=r.z;p3*=r.w;
 vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m*=m;return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}
vec3 fl(vec3 p,float t){return vec3(sin(p.y*1.3+t)+cos(p.z*1.1-t*.7),sin(p.z*1.2+t*.8)+cos(p.x*1.4+t*.5),sin(p.x*1.1-t*.6)+cos(p.y*1.5+t*.9));}
void main(){
 vec3 d=a.xyz; float u=a.w, v=k.x, w=k.y, soft=k.z;
 float rho=length(d.xy), t=atan(d.x,d.y), si=sin(t);   /* three shapes from the same grains: I = star, J = ear, the rest = heart */
 vec2 hc=vec2(16.*si*si*si,13.*cos(t)-5.*cos(2.*t)-2.*cos(3.*t)-cos(4.*t))/17.;
 float skin=.030*sn(d*1.6+vec3(1.7,T*.22,4.2))+L*.055*sn(d*2.6+vec3(0.,T*1.5,2.));
 vec3 p=vec3(hc*rho*.66,d.z*.36*(.55+.45*smoothstep(0.,.5,rho)+.22*E*(1.-rho))); p.y+=.095; p=(p*(1.-I-J)+st*I+er.xyz*J)*(1.+skin*(1.-.85*J)+(u-.5)*.035*(1.-.9*J));
 float chg=1.-max(max(I,J),1.-I-J); p+=fl(p*2.4,T*.8)*chg*.09;   /* a little whirl while one shape becomes the next */
 p.xy=mat2(cos(K),sin(K),-sin(K),cos(K))*p.xy;
 float e=(.34-.10*I-.12*J)*sin(T*.42); p.xz=mat2(cos(e),-sin(e),sin(e),cos(e))*p.xz; float back=0.;
 vec3 o=p; vec3 z0=d*.80+vec3(T*.09,-T*.06,5.+T*.05); float way=sn(z0*1.25), arm=pow(max(0.,sn(z0*1.12+11.)+.08),1.15), v2=mix(v,.5,.45);
 float g=B*(.50+.42*way+.34*v2), F=2.1, A=.150*g; p*=1.-.34*B*(1.-min(1.,arm*1.6));
 p+=normalize(o)*arm*B*(.22+.78*v)*1.15;
 for(int i=0;i<5;i++){p+=fl(p*F+float(i)*1.9,T*.42+float(i)*2.1)*A;F*=1.66;A*=.52;}
 vec3 mv=p-o-M; float far=length(mv);
 p+=B*mv*w*w*w*.45;                          /* long plumes */
 p+=(vec3(fract(u*91.7),fract(v*57.3),fract(w*73.1))-.5)*far*far*.20*step(.55,w);   /* loose grains at the edge */
 p-=M; p*=(1.+.05*P)*S; float l=length(p.xy); p.xy*=mix(l>.50?(.50+.33*(1.-exp(-(l-.50)*2.6))) /l:1.,1.,cc.a*I);
 float q=1./(1.-p.z*.28); vec2 xy=p.xy*q;
 gl_Position=vec4(xy*.94,0.,1.); if(Y*(p.z+M.z)<0.)gl_Position=vec4(3.,3.,0.,1.);
 float rim=1.-abs(normalize(o).z), side=smoothstep(-.32,.34,o.x*.9-o.y*.35+.10*sn(d*1.4+T*.1));
 side=max(side,back*.9); vec3 cream=vec3(.93,.89,.70), sea=vec3(.38,.66,.76), sage=vec3(.60,.74,.66), dust=vec3(.80,.72,.64);
 cream=mix(cream,vec3(.72,.69,.60),B); sage=mix(sage,vec3(.52,.66,.62),B); vec3 col=mix(cream,sea,side); col=mix(col,mix(vec3(1.,.86,.46),vec3(1.,.66,.36),side*.8),I*.92); col=mix(col,cc.rgb*1.06,I*cc.a); col=mix(col,mix(mix(vec3(.10,.27,.42),vec3(.42,.66,.72),smoothstep(.05,.45,er.w)),vec3(1.,.90,.78),smoothstep(.40,.95,er.w)),J); col=mix(col,mix(vec3(1.,.66,.60),vec3(.98,.42,.56),side),(1.-I-J)*.78); col=mix(col,mix(dust,sage,smoothstep(-.25,.30,xy.x)),B*.85);
 float band=exp(-pow((o.x*.8+o.y*.55-W)*4.2,2.)); col=mix(col,vec3(.25,.90,.80),band*Q*.85);
 float pulse=exp(-pow((rho-(1.-E)*1.05)*3.6,2.))*E; col=mix(col,vec3(1.,.66,.50),min(.80,pulse*.62+E*.40*(1.-rho*rho))); col=mix(col,vec3(.62,.98,.94),L*.45*smoothstep(.35,1.,rho));
 float core=exp(-dot(xy-vec2(.07,-.06),xy-vec2(.07,-.06))*7.5); vec3 hot=mix(vec3(.24,.80,.72),vec3(.95,.62,.27),H);
 col=mix(col,hot,core*P*B*.95); col=mix(col,vec3(.84,.85,.82),B*smoothstep(.22,.60,far)*.60);
 col=mix(col,vec3(.50,.93,.84),G*.55); float hair=step(.2,soft)*step(soft,.4); float front=smoothstep(-.35,.25,p.z/.5); float al=soft>.5?mix(.115*(.50+.50*front),.046*(1.-.50*smoothstep(.12,.60,far)),B)*(1.-.70*side*(1.-B)*(1.-.75*I)):mix(mix(.42,.30,side)*(.95-.15*rim)*(1.-hair),mix(.44,.40,hair),B)*(.40+.85*u);
 al*=1.-.72*step(.5,soft)*cc.a*I;
 al=mix(al,soft>.5?.022*er.w:(.30+.60*er.w)*(1.-hair),J);
 c=vec4(col*(1.+.16*E+.14*L)*(soft>.5?.93:.80+.34*u)*(1.-.10*B),al*D); s=soft;
 gl_PointSize=Z*(soft>.5?mix(34.,20.+14.*v+5.,B):(1.25+.75*u*u+J*(.35+1.5*step(.86,u))+.55*B*smoothstep(.2,.6,far))*q);
}`;
  const FS = `precision mediump float; varying vec4 c; varying float s;
void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;float m=s>.5?(1.-r)*(1.-r):1.-smoothstep(.45,1.,r);gl_FragColor=vec4(c.rgb*c.a*m,c.a*m);}`;
  const RV = `attribute vec2 x; varying vec2 p; void main(){p=x;gl_Position=vec4(x,0.,1.);}`;
  const RF = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
 varying vec2 p; uniform float O,G,N;
void main(){float r=length(p),h=atan(p.x,p.y)/6.2831853; h=fract(h+.62); float w=smoothstep(N*1.6,N*.35,abs(r-.955));
 float on=smoothstep(G*1.03,G*1.03-.03,h); float tail=exp(-abs(G-h)*7.)*step(h,G)*(1.-step(.999,G)*.0); float a=w*on*O*(.42+.58*tail); gl_FragColor=vec4(vec3(.80,.86,.84)*a,a);}`;
  let g = null, tries = 0;
  /** a real ear as a small relief: rim, inner fold with its fork, bowl, the bump in front of it and the lobe. Light comes from the top left.
      Gives points [x, y, z, light]: more grains where the light falls. */
  const earShape = (() => { let make = null; return () => {
    if (make) return make;
    const W = 120, H = 170, X = i => -.42 + i / (W - 1) * 1.0, Y = j => -.76 + j / (H - 1) * 1.52, Z = new Float32Array(W * H), IN = new Uint8Array(W * H), B = new Float32Array(W * H);
    const line = (p) => { const o = []; for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < 8; j++) { const u = j / 8, a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; o.push(b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3))); } o.push(p.at(-1)); return o; };   // [x, y, height, width]
    const ridges = [
      line([[-.04, .04, .02, .035], [-.15, .10, .08, .040], [-.245, .20, .14, .045], [-.25, .38, .17, .050], [-.13, .555, .19, .056], [.08, .625, .20, .062], [.28, .555, .20, .064], [.405, .37, .19, .060], [.42, .13, .17, .054], [.36, -.08, .14, .050], [.27, -.25, .09, .050], [.20, -.38, .04, .055]]),
      line([[-.005, -.235, .12, .050], [.10, -.19, .13, .050], [.185, -.06, .15, .052], [.215, .10, .16, .056], [.18, .25, .15, .056], [.11, .38, .10, .050], [.05, .47, .05, .045]]),
      line([[.18, .25, .13, .045], [.05, .275, .12, .040], [-.08, .27, .09, .036], [-.17, .26, .05, .034]])];
    const edge = line([[-.29, .16], [-.315, .38], [-.18, .61], [.08, .70], [.34, .62], [.48, .39], [.49, .11], [.425, -.12], [.33, -.31], [.245, -.45], [.15, -.60], [.01, -.685], [-.12, -.635], [-.185, -.50], [-.20, -.33], [-.245, -.20], [-.275, -.08], [-.255, .04], [-.29, .16]]);
    const hill = (x, y, a, b, r, q, z) => z * Math.exp(-(((x - a) / r) ** 2 + ((y - b) / q) ** 2));
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const x = X(i), y = Y(j); let z = 0, inside = false, near = 9;
      for (let n = 0; n < edge.length - 1; n++) { const [a, b] = edge[n], [c, d] = edge[n + 1]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) inside = !inside; near = Math.min(near, Math.hypot(x - a, y - b)); }
      if (!inside) continue; IN[j * W + i] = 1;
      for (const r of ridges) { let top = 0; for (const [a, b, h, w] of r) { const d = ((x - a) ** 2 + (y - b) ** 2) / (w * w); if (d < 9) top = Math.max(top, h * Math.exp(-d * .8)); } z = Math.max(z, top); }
      z += hill(x, y, .035, .02, .15, .19, -.24) + hill(x, y, -.085, -.04, .06, .08, -.12) + hill(x, y, .0, .40, .10, .07, -.05) + hill(x, y, -.205, -.075, .062, .095, .19) + hill(x, y, .02, -.45, .19, .17, .13) + hill(x, y, -.095, -.235, .035, .05, -.07);
      Z[j * W + i] = z - .10 * Math.max(0, 1 - near / .05) ** 2;
    }
    const at = (i, j) => Z[Math.max(0, Math.min(H - 1, j)) * W + Math.max(0, Math.min(W - 1, i))], cells = [];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (IN[j * W + i]) {
      const gx = (at(i + 1, j) - at(i - 1, j)) / (2 / (W - 1)), gy = (at(i, j + 1) - at(i, j - 1)) / (2 * 1.52 / (H - 1)), sx = gx * .5, sy = gy * .5, l = Math.hypot(sx, sy, 1), light = Math.max(0, (sx * .52 - sy * .54 + .66) / l), z = at(i, j);
      const deep = Math.max(.12, Math.min(1, 1 + z * 3.4)); B[j * W + i] = Math.min(1, (.12 + .80 * light ** 1.5) * (z < 0 ? deep : 1) + Math.max(0, z) * 1.1); cells.push(j * W + i);
    }
    return make = rnd => { for (let n = 0; n < 40; n++) { const q = cells[Math.floor(rnd() * cells.length)], b = B[q]; if (rnd() < .34 + .66 * b) return [X(q % W + rnd() - .5) - .085, Y(Math.floor(q / W) + rnd() - .5), Z[q] * 1.1, b]; } return [0, 0, 0, 0]; };
  }; })();
  // Every circle on every page is drawn on this one hidden canvas and copied, so the phone keeps one set of grains.
  function setup() {
    const canvas = document.createElement('canvas'); const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false }); if (!gl) return null;
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); g = null; });
    const prog = (v, f) => { const p = gl.createProgram(); for (const [t, x] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const q = gl.createShader(t); gl.shaderSource(q, x); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q)); gl.attachShader(p, q); } gl.linkProgram(p); return p; };
    const P = prog(VS, FS), R = prog(RV, RF); let seed = 7; const rnd = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
    const grains = 68000, soft = 11000, hairs = 1500, per = 24, n = grains + soft + hairs * per, D = new Float32Array(n * 14); let o = 0;
    // Spread the grains evenly around the heart. Without this they pile up in a line down the middle.
    const X = t => 16 * Math.sin(t) ** 3, Y = t => 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t), turn = new Float32Array(1025);
    for (let i = 0, j = 0; i <= 1024; i++) { const want = Math.PI * i / 1024; while (j < 8192 && Math.atan2(X(Math.PI * j / 8192), Y(Math.PI * j / 8192)) < want) j++; turn[i] = Math.PI * j / 8192; }
    // The star: five round, fat points. The ear: see earShape.
    const ear = earShape();
    const shapes = (x, y, z) => {
      const r = Math.hypot(x, y), t = Math.atan2(x, y), R = .53 * (1 + .215 * Math.cos(5 * t) + .035 * Math.cos(10 * t)); D[o++] = Math.sin(t) * R * r; D[o++] = Math.cos(t) * R * r - .17; D[o++] = z * .34;
      for (const q of ear(rnd)) D[o++] = q;
    };
    const add = (y, h, v, w, k) => { const q = Math.sqrt(Math.max(0, 1 - y * y)), x = Math.cos(h) * q, r = Math.hypot(x, y), a = Math.atan2(x, y), t = turn[Math.round(Math.abs(a) / Math.PI * 1024)] * Math.sign(a); D[o++] = Math.sin(t) * r; D[o++] = Math.cos(t) * r; D[o++] = Math.sin(h) * q; D[o++] = rnd(); D[o++] = v; D[o++] = w; D[o++] = k; shapes(x, y, Math.sin(h) * q); };
    // Each next grain falls into the largest gap. So any first part of the list covers the whole ball evenly, and a slow phone draws only that part.
    const spot = (i) => [1 - 2 * ((.5 + i * .7548776662) % 1), ((i * .5698402910) % 1) * 6.2832];
    for (let i = 0; i < soft; i++) { const [y, h] = spot(i); add(y, h, rnd(), rnd(), 1); }
    for (let i = 0, k = 0; i < grains; i++) {
      const [y, h] = spot(i); add(y, h, rnd(), rnd(), 0);
      if (i * hairs / grains >= k && k < hairs) { const [q, r] = spot(k++ + .37), w = rnd(); for (let j = 0; j < per; j++) add(q, r, (j + rnd()) / per, w, .3); }   // one hair: the same place, opened further and further
    }
    for (; o < D.length;) add(0, 0, 0, 0, .3);
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, D, gl.STATIC_DRAW);
    const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const U = {}; for (const x of 'TBLQWPHZDMYSGEIJK') U[x] = gl.getUniformLocation(P, x); const V = {}; for (const x of 'OGN') V[x] = gl.getUniformLocation(R, x);
    return { canvas, gl, P, R, vb, qb, n, soft, U, V, a: gl.getAttribLocation(P, 'a'), k: gl.getAttribLocation(P, 'k'), st: gl.getAttribLocation(P, 'st'), er: gl.getAttribLocation(P, 'er'), cc: gl.getAttribLocation(P, 'cc'), looks: {}, x: gl.getAttribLocation(R, 'x') };
  }
  const probe = Array.from({ length: 90 }, (_, i) => { const y = 1 - 2 * (i + .5) / 90, q = Math.sqrt(1 - y * y), h = i * 2.39996323; return [Math.cos(h) * q * .5, y * .5, Math.sin(h) * q * .5]; });
  /** where the middle of the smoke goes, so it can stay in the ring */
  function middle(T, B) {
    const m = [0, 0, 0], S = Math.sin, C = Math.cos; for (const o of probe) { let [x, y, z] = o, F = 2.1, A = .150 * B * .67; { const q = 1 - .20 * B; x *= q; y *= q; z *= q; } for (let i = 0; i < 5; i++) { const t = T * .42 + i * 2.1, k = i * 1.9, a = x * F + k, b = y * F + k, c = z * F + k; x += (S(b * 1.3 + t) + C(c * 1.1 - t * .7)) * A; y += (S(c * 1.2 + t * .8) + C(a * 1.4 + t * .5)) * A; z += (S(a * 1.1 - t * .6) + C(b * 1.5 + t * .9)) * A; F *= 1.66; A *= .52; } m[0] += x - o[0]; m[1] += y - o[1]; m[2] += z - o[2]; } return m.map(q => q / probe.length);
  }
  /** without 3D graphics: the same ball and colours, with few grains */
  function simple(c, W, v) {
    c.save(); c.translate(W / 2, W / 2); c.scale(W / 2 * (v.S ?? 1), W / 2 * (v.S ?? 1)); c.globalAlpha = Math.min(1, v.D ?? 1);
    const star = (v.I ?? 1) > .5, ear = (v.J || 0) > .5, own = star && Look.key !== 'star' && Look.image(Look.key);
    if (own) c.drawImage(own, -Look.SIZE, -Look.SIZE + Look.DOWN, Look.SIZE * 2, Look.SIZE * 2);
    else if (ear) { let seed = 7; const pick = earShape(), rnd = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296); for (let i = 0; i < 3200; i++) { const [x, y, , b] = pick(rnd); c.fillStyle = `rgba(${Math.round(70 + 185 * b)},${Math.round(125 + 105 * b)},${Math.round(150 + 50 * b)},${(.25 + .7 * b).toFixed(2)})`; c.beginPath(); c.arc(x, -y, .009, 0, 6.2832); c.fill(); } }
    else for (let i = 0; i < 1500; i++) {
      const y = 1 - 2 * (i + .5) / 1500, q = Math.sqrt(1 - y * y), h = i * 2.39996323, x = Math.cos(h) * q, z = Math.sin(h) * q;
      const rho = Math.hypot(x, y), a = Math.atan2(x, y), k = .66 * rho * (1 + .025 * Math.sin(x * 5 + v.T) + .05 * v.L * Math.sin(y * 9 + v.T * 5)) / 17, px = 16 * Math.sin(a) ** 3 * k, py = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * k - .095;
      if (star) { const R = .53 * rho * (1 + .215 * Math.cos(5 * a) + .035 * Math.cos(10 * a)); c.fillStyle = `rgba(255,${Math.round(214 - 34 * (x + 1) / 2)},112,${(.4 + .4 * (z + 1) / 2).toFixed(2)})`; c.beginPath(); c.arc(Math.sin(a) * R, .17 - Math.cos(a) * R, .014 + .006 * (z + 1), 0, 6.2832); c.fill(); continue; }
      const near = Math.min(.8, (v.E || 0) * (.35 + .45 * (1 - rho * rho))), side = (x + 1) / 2, mixc = (l, r, w) => Math.round((l + (r - l) * side) * (1 - near) + w * near);
      c.fillStyle = `rgba(${mixc(236, 97, 255)},${mixc(226, 168, 168)},${mixc(178, 194, 128)},${(.35 + .4 * (z + 1) / 2).toFixed(2)})`; c.beginPath(); c.arc(px, py, .011 + .006 * (z + 1), 0, 6.2832); c.fill();
    }
    if (v.ring > .01) { c.strokeStyle = `rgba(204,219,214,${(.5 * v.ring).toFixed(2)})`; c.lineWidth = .006; c.beginPath(); c.arc(0, 0, .955 / (v.S || 1), -2.4, -2.4 + 6.2832 * v.turn); c.stroke(); }
    c.restore(); extras(c, W, v);
  }
  /** drawn on top: the star's happy face and its three balls, and the sound that goes into the ear */
  function extras(c, W, v) {
    const u = W / 2, soft = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, star = soft((v.I - .45) / .5), ear = soft((v.J - .6) / .4);
    c.save(); c.translate(u, u); c.scale(u * .94, u * .94); c.lineCap = 'round';
    if (star > .01 && Look.key !== 'star' && Look.image(Look.key)) {   // another look: its face, without the balls
      const f = LOOK_ART[Look.key], z = f.k * .873, X = f.x * Look.SIZE - Math.sin(.24 * Math.sin(v.T * .42)) * .28, Y = f.y * Look.SIZE + Look.DOWN + .06 * z, nap = v.nap || 0;
      c.save(); c.rotate(-(v.K || 0)); c.translate(X, Y); c.scale(z, z); c.globalAlpha = star; const ink = '#3b2410', blink = nap > .5 || v.jug % 4.2 < .13;
      for (const x of [-.135, .135]) { c.beginPath(); c.fillStyle = c.strokeStyle = ink; if (blink) { c.lineWidth = .026; c.arc(x, -.075, .045, .15 * Math.PI, .85 * Math.PI); c.stroke(); } else { c.ellipse(x, -.06, .038, .054, 0, 0, 6.2832); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + .012, -.08, .014, 0, 6.2832); c.fill(); } }
      const low = f.beak ? .085 : 0; if (f.beak) { c.fillStyle = c.strokeStyle = '#f6b040'; c.lineJoin = 'round'; c.lineWidth = .03; c.beginPath(); [[-.062, -.01], [.062, -.01], [.04, .055], [.006, .098], [-.03, .058]].forEach(p => c.lineTo(...p)); c.closePath(); c.fill(); c.stroke(); }
      c.strokeStyle = ink; c.lineWidth = .028; c.beginPath(); c.arc(0, .015 + low, .10, .12 * Math.PI, .88 * Math.PI); c.stroke(); c.fillStyle = 'rgba(255,120,110,.5)'; for (const x of [-.225, .225]) { c.beginPath(); c.ellipse(x, .035, .046, .03, 0, 0, 6.2832); c.fill(); } c.restore();
    } else if (star > .01) {
      const dim = Math.min(1, v.D ?? 1), nap = v.nap || 0, side = -.24 * Math.sin(v.T * .42) * .34;
      c.save(); c.translate(0, .17); c.rotate(v.K || 0); c.translate(side, 0); c.globalAlpha = star; c.fillStyle = c.strokeStyle = '#3b2410';
      const blink = nap > .5 || v.jug % 4.2 < .13; for (const x of [-.135, .135]) { c.beginPath(); if (blink) { c.lineWidth = .026; c.arc(x, -.075, .045, .15 * Math.PI, .85 * Math.PI); c.stroke(); } else { c.ellipse(x, -.06, .038, .054, 0, 0, 6.2832); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + .012, -.08, .014, 0, 6.2832); c.fill(); c.fillStyle = '#3b2410'; } }
      c.lineWidth = .028; c.beginPath(); c.arc(0, .015, .10, .12 * Math.PI, .88 * Math.PI); c.stroke();
      c.fillStyle = 'rgba(255,120,110,.45)'; for (const x of [-.225, .225]) { c.beginPath(); c.ellipse(x, .035, .046, .03, 0, 0, 6.2832); c.fill(); } c.restore();
      ['120,226,255', '255,150,170', '150,240,180'].forEach((col, i) => {   // a real juggling pattern: every ball flies from hand to hand, one after the other
        const b = (v.jug / .46 - i) / 3, n = Math.floor(b), f = b - n, s = (3 * n + i) & 1 ? 1 : -1, q = f / .68; let x, y;
        if (q < 1) { x = s * .50 + (-s * .66 - s * .50) * q; y = -.10 - 4 * q * (1 - q) * .72; } else { const w = (f - .68) / .32; x = -s * (.66 - .16 * soft(w)); y = -.10 + .055 * Math.sin(Math.PI * w); }
        const g = c.createRadialGradient(x - .02, y - .025, .008, x, y, .15); g.addColorStop(0, '#fff'); g.addColorStop(.28, `rgba(${col},1)`); g.addColorStop(.46, `rgba(${col},.95)`); g.addColorStop(.52, `rgba(${col},.28)`); g.addColorStop(1, `rgba(${col},0)`);
        c.globalAlpha = star * dim; c.fillStyle = g; c.beginPath(); c.arc(x, y, .15, 0, 6.2832); c.fill();
      });
    }
    if (ear > .01) for (let i = 0; i < 3; i++) { const f = (v.jug * .75 + i / 3) % 1, x = -.90 + .40 * f; c.globalAlpha = ear * Math.sin(Math.PI * f) * (.18 + .8 * Math.min(1, v.L || 0)); c.strokeStyle = '#a9f3ec'; c.lineWidth = .022; c.beginPath(); c.arc(x + .12, .06, .30 - .14 * f, Math.PI * .74, Math.PI * 1.26); c.stroke(); }
    c.restore();
  }
  /** another look: every grain gets a place inside the picture and the colour it has there. Made once for each look, when its picture is loaded. */
  function lookGrains(key) {
    if (g.looks[key]) return g.looks[key]; const im = Look.image(key); if (!im) return null;
    const N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N; const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, N, N); const px = x.getImageData(0, 0, N, N).data;
    const small = document.createElement('canvas'); small.width = small.height = 18; const y = small.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(cv, 0, 0, 18, 18); x.clearRect(0, 0, N, N); x.imageSmoothingQuality = 'high'; x.drawImage(small, 0, 0, N, N); const round = x.getImageData(0, 0, N, N).data;   // a soft copy = how far the body comes forward
    const cells = []; for (let i = 0; i < N * N; i++) if (px[i * 4 + 3] > 130) cells.push(i); if (!cells.length) return null;
    const pos = new Float32Array(g.n * 3), col = new Uint8Array(g.n * 4); let seed = 11; const rnd = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
    for (let n = 0; n < g.n; n++) { const i = cells[Math.floor(((n * .6180339887 + rnd() * .004) % 1) * cells.length)], u = (i % N + rnd()) / N * 2 - 1, v = 1 - (Math.floor(i / N) + rnd()) / N * 2, c = px.subarray(i * 4, i * 4 + 3), light = .88 + .24 * rnd();
      pos[n * 3] = u * Look.SIZE; pos[n * 3 + 1] = v * Look.SIZE - Look.DOWN; pos[n * 3 + 2] = .05 + .25 * Math.sqrt(round[i * 4 + 3] / 255); for (let k = 0; k < 3; k++) col[n * 4 + k] = Math.min(255, c[k] * light); col[n * 4 + 3] = 255; }
    const { gl } = g, pb = gl.createBuffer(), cb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, cb); gl.bufferData(gl.ARRAY_BUFFER, col, gl.STATIC_DRAW); return g.looks[key] = { pb, cb };
  }
  /** v: T time, B open 0-1, L voice level, Q squeeze, W light position, P glow, H 0 green 1 orange, ring 0-1, turn 0-1. share: which part of the grains */
  return function draw(target, v, share = 1) {
    const c = target.getContext('2d'), W = target.width; if (!c) throw new Error('2D drawing unavailable');
    if (!g && tries < 3) { tries++; try { g = setup(); } catch (e) { g = null; } }
    c.clearRect(0, 0, W, W); if (!g) { simple(c, W, v); return; }
    const { gl, U, V, canvas } = g; const px = Math.max(240, Math.min(W, Math.round((target.clientWidth || W) * Math.min(3, devicePixelRatio || 1) / 40) * 40)); if (canvas.width !== px) canvas.width = canvas.height = px;
    gl.viewport(0, 0, px, px); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(g.P); gl.bindBuffer(gl.ARRAY_BUFFER, g.vb); gl.enableVertexAttribArray(g.a); gl.vertexAttribPointer(g.a, 4, gl.FLOAT, false, 56, 0); gl.enableVertexAttribArray(g.k); gl.vertexAttribPointer(g.k, 3, gl.FLOAT, false, 56, 16); gl.enableVertexAttribArray(g.st); gl.vertexAttribPointer(g.st, 3, gl.FLOAT, false, 56, 28); gl.enableVertexAttribArray(g.er); gl.vertexAttribPointer(g.er, 4, gl.FLOAT, false, 56, 40);
    const own = Look.key !== 'star' && lookGrains(Look.key); if (own) { gl.bindBuffer(gl.ARRAY_BUFFER, own.pb); gl.vertexAttribPointer(g.st, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, own.cb); gl.enableVertexAttribArray(g.cc); gl.vertexAttribPointer(g.cc, 4, gl.UNSIGNED_BYTE, true, 0, 0); } else { gl.disableVertexAttribArray(g.cc); gl.vertexAttrib4f(g.cc, 0, 0, 0, 0); }
    for (const x of 'TBLQWPHIJK') gl.uniform1f(U[x], v[x] || 0);  gl.uniform1f(U.D, v.D ?? 1); gl.uniform1f(U.S, v.S ?? 1); gl.uniform1f(U.G, v.G || 0); gl.uniform1f(U.E, v.E || 0); gl.uniform3fv(U.M, middle(v.T, v.B || 0));
    for (const y of v.B > .985 ? [0] : [-1, 1]) { gl.uniform1f(U.Y, y); gl.uniform1f(U.Z, px / 780 * Math.pow(share, -.5)); gl.drawArrays(gl.POINTS, 0, Math.round(g.soft * share)); gl.uniform1f(U.Z, px / 780 * Math.pow(share, -.3)); gl.drawArrays(gl.POINTS, g.soft, Math.round((g.n - g.soft) * share)); }   // the back first, then the front
    gl.disableVertexAttribArray(g.k); gl.disableVertexAttribArray(g.cc); gl.disableVertexAttribArray(g.st); gl.disableVertexAttribArray(g.er); if (v.ring > .003) { gl.useProgram(g.R); gl.bindBuffer(gl.ARRAY_BUFFER, g.qb); gl.enableVertexAttribArray(g.x); gl.vertexAttribPointer(g.x, 2, gl.FLOAT, false, 0, 0); gl.uniform1f(V.O, v.ring); gl.uniform1f(V.G, v.turn); gl.uniform1f(V.N, 2.4 / px); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    if (gl.isContextLost()) { g = null; simple(c, W, v); return; }
    const base = own && Look.image(Look.key); if (base) {   // the same picture softly behind the grains, so small details (feathers, dates) stay clear, also on a slow phone with few grains
      const s = Math.max(0, Math.min(1, (v.I - .55) / .4)) * Math.min(1, v.D ?? 1); if (s > .01) { const e = .24 * Math.sin(v.T * .42), z = W / 2 * .94 * (v.S ?? 1), q = 1 / (1 - .2 * .28); c.save(); c.translate(W / 2, W / 2); c.rotate(-(v.K || 0)); c.scale(z * q * Math.cos(e), z * q); c.globalAlpha = s * .96; c.drawImage(base, -Look.SIZE - Math.sin(e) * .2, -Look.SIZE + Look.DOWN, Look.SIZE * 2, Look.SIZE * 2); c.restore(); } }
    c.drawImage(canvas, 0, 0, W, W); extras(c, W, v);
  };
})();

/* The mood of the agent follows what Himma does, and every change is soft.
   The glow changes colour at most once in 0.8 seconds, so nothing flashes. */
const agentMood = { T: 3.2, B: 0, Q: 0, W: -1, L: 0, P: 0, H: 1, ring: 0, turn: 0, last: 0, hue: 1, low: true, flip: 0, think: 0, D: 1, S: 1, G: 0, nap: 0, since: 0, at: -9, big: 0, job: 0, beat: 0, pace: 1, E: 0, I: 1, J: 0, K: 0, jug: 0 };
/** one soft swell. size 0-1; job 1 = with a light, for a finished job */
function swell(size, job) { const m = agentMood; if (m.last - m.at < 1.3) return; m.at = m.last; m.big = size; m.job = job; }
/* what is drawn: the grains, or in 5.0 the orb (aurora.js) and the cube (cube.js). gap(mode) = the time between two pictures, or null for the usual one */
const Figure = { draw: grainSky, gap: () => null };
const NAP = 25;   // seconds without a touch or a word before it dozes off
function drawVoiceOrb(canvas, seconds, mode, level, still = false, share = 1) {
  const m = agentMood, dt = still ? 0 : Math.min(.1, Math.max(0, seconds - m.last)); m.last = seconds;
  const go = (k, to, speed) => { m[k] += (to - m[k]) * (still ? 1 : 1 - Math.exp(-dt * speed)); };
  const talk = mode === 'speaking', hear = mode === 'listening', think = mode === 'thinking';
  // Quiet for a while: it dozes off, dimmer and slower. A touch or a word wakes it with one soft swell. A finished job gives one soft pulse.
  if (still) { m.nap = 0; m.at = -9; } else {
    if (seconds < m.since || seconds - m.since > 1e5) m.since = seconds;
    if (mode !== 'ready') { if (m.nap > .25) swell(.75, 0); m.since = seconds; }
    go('nap', seconds - m.since > NAP ? 1 : 0, seconds - m.since > NAP ? .8 : 2.4);
  }
  const x = (seconds - m.at) / 1.3, up = x > 0 && x < 1 ? Math.sin(Math.PI * x) ** 2 * m.big : 0;
  // The heart beats all the time: slow while it sleeps, a little faster while it listens, thinks and speaks. Light and warmth beat, not the size.
  go('pace', m.nap > .5 ? .55 : talk ? 1.25 : hear || think ? 1.05 : .85, 1.5); m.beat = (m.beat + dt * m.pace) % 1;
  const knock = (c, w) => Math.exp(-(((m.beat - c) / w) ** 2)); m.E = still ? .25 : Math.min(1, (knock(.20, .1) + .62 * knock(.47, .11)) * (talk ? .52 : 1) * (1 - .45 * m.nap) + up * (talk ? .27 : .5));
  // Waiting and thinking = a happy star that juggles. Listening = an ear. Speaking = a heart that beats, clearly.
  go('I', talk || hear ? 0 : 1, 4.2); go('J', hear ? 1 : 0, 4.2); m.jug += dt * (think ? 1.45 : 1 - .65 * m.nap);
  const heart = Math.max(0, 1 - m.I - m.J); m.K = still ? 0 : m.I * .07 * Math.sin(m.jug * 2.28) + m.J * (.05 * Math.sin(m.T * 1.3) + .05 * m.L * Math.sin(m.T * 3.1));
  m.S = 1 + .15 * m.E * heart; m.E *= 1 - .8 * (m.I + m.J); m.D = 1 - .48 * m.nap; m.G = up * m.job;
  m.T += dt * (talk ? 1.7 : hear ? 1.1 + 1.6 * m.L : .6 - .36 * m.nap);
  m.B = 0;   /* always a heart: it never opens into smoke */ go('Q', think ? 1 : 0, 5); go('L', hear ? level : talk ? level * .9 : 0, 12);
  if (think) { m.think += dt; m.W = still ? .3 : -.8 + (m.think % 1.25) / 1.25 * 1.7; } else { m.think = 0; m.W += dt * 1.4; }
  if (talk) { if (level > .42 && m.low && seconds - m.flip > .8) { m.low = false; m.flip = seconds; m.hue = 1 - m.hue; } else if (level < .3) m.low = true; }
  go('H', m.hue, 7); go('P', talk ? still ? .6 : Math.min(1, .15 + level) : 0, level > m.P ? 12 : 5);
  go('ring', talk ? 1 : 0, talk ? 4 : 3); if (talk) m.turn = still ? 1 : Math.min(1, m.turn + dt * 1.15); else if (m.ring < .02) m.turn = 0;
  Figure.draw(canvas, still ? { ...m, T: talk ? 8.9 : 4.4 } : m, share, mode, still);
}

/* Small hearts that fly out of the heart with every word, float up, and burst softly into dots.
   They have a see-through canvas of their own over the whole screen. It takes no taps, and it is removed when the last heart is gone. */
const Hearts = (() => {
  const COLORS = ['255,150,170', '255,184,150', '255,120,160', '214,160,255', '255,205,214'], sprites = []; let list = [], cv = null, frame = 0, last = 0;
  function sprite(i) {
    if (sprites[i]) return sprites[i]; const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.translate(48, 50); g.scale(1.75, 1.75);
    g.beginPath(); for (let k = 0; k <= 60; k++) { const t = k / 60 * 6.2832; g.lineTo(16 * Math.sin(t) ** 3, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))); }
    g.closePath(); g.shadowColor = `rgba(${COLORS[i]},.9)`; g.shadowBlur = 14; g.fillStyle = `rgb(${COLORS[i]})`; g.fill(); g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-7.5, -6, 3.6, 2.4, -.6, 0, 6.2832); g.fill(); return sprites[i] = c;
  }
  function clear() { if (frame) cancelAnimationFrame(frame); frame = 0; list = []; cv?.remove(); cv = null; }
  function step(now) {
    frame = 0; const dt = Math.min(.05, (now - last) / 1000); last = now; if (!cv) return;
    const r = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight; if (cv.width !== Math.round(W * r) || cv.height !== Math.round(H * r)) { cv.width = Math.round(W * r); cv.height = Math.round(H * r); }
    const g = cv.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H);
    list = list.filter(p => (p.age += dt) < p.life + .5);
    for (const p of list) {
      const slow = Math.exp(-dt * 1.5); p.vx *= slow; p.vy = p.vy * slow - 16 * dt; p.x += (p.vx + Math.sin(p.age * 3 + p.turn) * 10) * dt; p.y += p.vy * dt;
      if (p.age < p.life) { const q = Math.min(1, p.age / .22), s = p.size * (q * (2 - q)); g.globalAlpha = .92 * q; g.save(); g.translate(p.x, p.y); g.rotate(Math.sin(p.age * 2.2 + p.turn) * .28); g.drawImage(sprite(p.c), -s, -s, s * 2, s * 2); g.restore(); }
      else { const b = (p.age - p.life) / .5, e = 1 - (1 - b) ** 2; g.fillStyle = `rgb(${COLORS[p.c]})`; g.globalAlpha = .9 * (1 - b); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832 + p.turn, d = p.size * (.35 + 1.25 * e); g.beginPath(); g.arc(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, Math.max(.5, p.size * .13 * (1 - b * .6)), 0, 6.2832); g.fill(); } }
    }
    g.globalAlpha = 1; if (list.length) frame = requestAnimationFrame(step); else clear();
  }
  /** one word: one to three small hearts leave the big one */
  function word(from, few) {
    const box = from.getBoundingClientRect(); if (!box.width || list.length > (few ? 10 : 34)) return;
    if (!cv) { cv = document.createElement('canvas'); cv.className = 'hm-hearts'; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = `position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:${from.closest('#onboard') ? 61 : 31}`; document.body.append(cv); last = performance.now(); }
    const R = box.width / 2, n = few ? 1 : 2 + (Math.random() < .3 ? 1 : 0);
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 4.6, v = (.75 + Math.random() * .9) * Math.max(95, R * .95); list.push({ x: box.left + R + Math.cos(a) * R * .42, y: box.top + R + Math.sin(a) * R * .36, vx: Math.cos(a) * v, vy: Math.sin(a) * v, size: 8 + Math.random() * 9, life: 1.1 + Math.random() * .9, age: 0, turn: Math.random() * 6.28, c: Math.floor(Math.random() * COLORS.length) }); }
    if (!frame) frame = requestAnimationFrame(step);
  }
  return { word, clear, get count() { return list.length; } };
})();

const HimmaFace = (() => {
  'use strict';
  // The loudness of the two recorded greetings, 30 numbers per second.
  // No device audio is captured by this renderer.
  const samples = [[0,2,2,2,1,2,2,2,2,4,9,38,90,96,48,16,25,49,65,69,56,39,42,77,100,87,30,7,14,32,54,59,45,32,25,19,10,4,2,0],[0,5,8,6,16,49,75,80,82,86,84,82,81,75,66,52,30,11,4,4,4,4,4,3,3,23,70,99,85,56,54,78,86,54,20,11,16,32,52,59,58,58,59,56,42,21,7,3,2,2,2,2,1,1,2,2,2,13,49,79,62,20,7,34,91,100,100,85,63,77,94,83,51,25,17,28,42,32,24,46,72,71,45,21,23,35,41,51,71,76,64,51,36,22,14,7,5,4,2,0]];
  const loudness = () => samples[clip.hmAnswer ? 1 : 0][Math.floor(clip.currentTime * 30)] || 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Easy mode means bigger buttons and fewer words. It does not stop Himma: only "moving pictures" off, or the phone's own setting, does.
  const still = () => reduced.matches || document.body.classList.contains('nomove');
  // A small phone starts with fewer grains. When the pictures come too slowly, a phone gets fewer still.
  let share = (navigator.deviceMemory && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency || 8) <= 4 ? .5 : 1, slow = 0, before = 0;
  function pace(time) { const d = time - before; before = time; if (d > 1500 || d <= 0) return; slow = d > 46 ? slow + 1 : Math.max(0, slow - .34); if (slow > 9 && share > .1) { share = Math.max(.1, share * .6); slow = 0; } }
  let canvas, clip, frame, visible = true, drawn = 0, beat = 0, micLevel = 0, lastLevel = 0, levelAt = 0, held = false;
  function strength(time, mode) {
    if (mode === 'listening') {
      const sensed = time - levelAt < 550;
      // Real loudness when there is any. A phone's browser only says "talking" or "quiet": then it moves in a talking rhythm.
      const to = sensed ? micLevel : held ? .5 + .4 * Math.abs(Math.sin(time * .0061) * Math.sin(time * .0023)) : .12;
      lastLevel += (to - lastLevel) * (to > lastLevel ? .6 : .28);
      return lastLevel;
    }
    if (mode !== 'speaking') return 0;
    if (clip) return loudness() / 100;
    const dt = (time - beat) * .001;
    // Device speech has no raw audio stream. A pulse at each word, with a gentle
    // cadence between events, keeps voices without boundaries responsive too.
    return Math.min(1,.42 + .18*Math.sin(dt*26) + .13*Math.sin(dt*15) + .31*Math.exp(-dt*6));
  }
  // A word = the phone's own word signal, or the voice getting loud again, or else a talking rhythm.
  let wordAt = 0, quiet = true, gap = 340, signalAt = -9999;
  function words(time, level) {
    let now = false; if (clip) { if (level < .3) quiet = true; else if (level > .45 && quiet) { quiet = false; now = true; } } else if (time - signalAt > 900) now = time - wordAt > gap;
    if (now && time - wordAt > 170) word(time);
  }
  function word(time) { wordAt = time; gap = 280 + Math.random() * 220; Hearts.word(canvas, share < .35); }
  function pause() { if (frame) cancelAnimationFrame(frame); frame = 0; }
  function paint(time, force = false) {
    if (!canvas || document.hidden || document.body.matches('.fs-open, .board-open, .phone-locked') || !visible || !canvas.isConnected) return;
    const mode = canvas.dataset.mode, fixed = still();
    if (force || time - drawn >= (Figure.gap(mode) ?? (mode === 'ready' ? agentMood.nap > .9 ? 80 : 40 : 32))) {
      drawn = time;
      try {
        const loud = strength(time, mode); drawVoiceOrb(canvas, time / 1000, mode, loud, fixed, share); if (mode === 'speaking' && !fixed) words(time, loud);
      } catch (_) {
        // Keep a tappable control even on a device without a drawing context.
        canvas.parentElement.classList.add('hm-no-canvas'); pause(); return;
      }
    }
    if (!frame && !fixed) frame = requestAnimationFrame(t => { frame = 0; pace(t); paint(t); });
  }
  function refresh() { pause(); paint(performance.now(), true); }
  const observer = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
    for (const e of entries) if (e.target === canvas) {
      visible = e.isIntersecting;
      refresh();
    }
  }) : null;
  function stop() {
    pause(); Hearts.clear(); observer?.disconnect(); canvas?.removeEventListener('contextrestored',restore);
    canvas = clip = null; levelAt = lastLevel = micLevel = 0;
  }
  function mount(root) {
    const next = root.querySelector('.hm-orb');
    if (!next || next === canvas) return;
    stop(); drawn = 0; canvas = next; visible = true;
    canvas.addEventListener('contextrestored', restore);
    observer?.observe(canvas);
  }
  function restore(e) {
    if (canvas !== e.target) return;
    canvas.parentElement.classList.remove('hm-no-canvas'); refresh();
  }
  function update(mode, recording) {
    if (!canvas) return;
    const changed = canvas.dataset.mode !== mode;
    if (changed) {
      canvas.dataset.mode = mode;
      if (mode === 'speaking') beat = performance.now();
      if (mode !== 'listening') { micLevel = lastLevel = levelAt = 0; held = false; }
    }
    clip = recording;
    if (changed || !frame && !drawn) refresh();
  }
  function cue(kind) {
    if (kind !== 'end') beat = performance.now();
    if (kind === 'boundary' && canvas?.dataset.mode === 'speaking' && frame && !still()) { signalAt = beat; if (beat - wordAt > 120) word(beat); }
    if (kind !== 'boundary' && canvas) Himma.paintVoice();
  }
  function level(value, hold) {
    if (hold !== undefined) held = !!hold;
    if (canvas?.dataset.mode !== 'listening' || !Number.isFinite(value)) return;
    levelAt = performance.now(); micLevel = Math.max(0, Math.min(1, value));
  }
  reduced.addEventListener?.('change',refresh);
  new MutationObserver(() => {
    if (!canvas) return;
    // Prevent animation frame work while a full screen dialog covers Ask.
    const covered = document.body.matches('.fs-open, .board-open, .phone-locked');
    if (covered) pause();
    else if (still() || !frame) refresh();
  }).observe(document.body, {attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',refresh);
  /** someone touches the screen, or a job is finished */
  function stir() { if (!canvas) return; if (agentMood.nap > .25 && !still()) swell(.75, 0); agentMood.since = performance.now() / 1000; }
  function done() { if (canvas && !still()) { agentMood.since = performance.now() / 1000; swell(1, 1); } }
  document.addEventListener('pointerdown', stir, { passive: true }); document.addEventListener('keydown', stir);
  return { mount, stop, update, cue, level, stir, done, get share() { return share; } };
})();
