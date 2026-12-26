/* The portrait runs locally using the bundled image and playback timing.
   No camera, microphone, server, message history or persistent speech data.
   The canvas renderer is used if 3D graphics are unavailable or lost. */
const HimmaFace = (() => {
  const clamp = (x, min = 0, max = 1) => Math.max(min, Math.min(max, x));
  let current = null;

  // A relief mesh with separate lip edges, a hinged jaw and a strip between
  // the lips for the mouth. Coordinates refer to the 1254 x 1254 original.
 const vertexSource=`precision highp float;
attribute vec3 a;
attribute vec4 shape;
attribute vec3 bone;
uniform float jaw,rounding,yaw,tilt,nod,breath,tm,teeth,lower,tongue,smile,voice,leftB,rightB,blink,chin,nearby,sway,attention;
uniform vec2 resolution;
varying vec2 uv;
varying vec4 lip;
varying vec3 lit;
float sq(float x){return x*x;}
float g(vec2 xy,vec2 origin,vec2 spread){
 vec2 d=(xy-origin)/spread;
 return exp(-dot(d,d));
}
void main(){
 vec3 v=a;
 uv=a.xy/1254.;
 float x=a.x-625.;

 float head=shape.w;
 float sd=sign(x);
 float f=shape.y, af=abs(f), dy=bone.x;
 float bell=exp(-sq(f*.7)-sq(dy/83.));
 float puck=max(rounding,0.);
 float spread=max(-rounding,0.);
 float edge=shape.z;
 float isLower=step(.5,edge);
 float low=1.-smoothstep(.05,.99,af);
 float muscle=exp(-sq((af-1.0)/.61)-sq(dy/62.));
 // A hinged mandible (back of the jaw), lower cheek and soft lip attachments
 float jw=exp(-sq(x/178.))*(1.-smoothstep(675.,783.,v.y))*smoothstep(-12.,80.,dy);
 float hinge=chin*.123*jw;
 float hypo=v.y-425., hypz=v.z+8.;
 v.y+=hypo*(cos(hinge)-1.)+hypz*sin(hinge);
 v.z+=hypz*(cos(hinge)-1.)-hypo*sin(hinge);
 float tissue=exp(-sq(dy/69.));
 float taper=pow(max(0.,1.-f*f),.80+.48*puck);
 float opening=(43.0*jaw+2.3*teeth)*taper;
 float upper=(6.8*jaw+4.4*teeth+.9*smile)*taper;
 float corner=voice*6.8+5.*puck+2.0*chin-6.9*smile;
 float tighten=voice*0.045+puck*.45-spread*.18-smile*.071;
 float dX=-(a.x-622.)*tighten*exp(-.37*f*f-sq(dy/60.));
 v.x+=dX + muscle*.55*smile;
 // Orbicularis oris, cheek and mouth corners
 v.y+=muscle*corner*(.985-.125*f) + bell*(puck*4.5-1.*teeth);
 float upperSoft=exp(-sq(dy/26.));
 float lowerSoft=exp(-sq(dy/45.));
 float curve=1.8*jaw*cos(f*4.9)*taper;
 float height=opening*edge-upper+curve;
 v.y+=height*mix(upperSoft,lowerSoft,isLower);
 v.z+=bell*(17.*puck-2.*spread)+(upper*0.38)*upperSoft;
 v.z-=(lower*12.+jaw*5.2)*lowerSoft*isLower*low;
 v.y-=lower*5.1*lowerSoft*isLower*low;
 v.y+=chin*3.3*tissue*exp(-sq(f*.53));
 // The zygomatic muscles also lift the cheek and outer lower eyelid.
 float cheek=g(a.xy,vec2(523.,455.),vec2(79.,73.))+g(a.xy,vec2(743.,479.),vec2(77.,72.));
 v.y+=cheek*(2.75*voice-7.6*smile);
 v.z+=cheek*(6.8*smile-2.*voice);
 float nostril=g(a.xy,vec2(637.,504.),vec2(58.,30.));
 v.x+=(x-10.)*nostril*.045*(chin+.65*smile);
 v.y-=nostril*1.88*(smile+.46*teeth);
 // Independent brows with slight asymmetric lifts and a soft lid response
 float bL=g(a.xy,vec2(556.,322.),vec2(83.,46.));
 float bR=g(a.xy,vec2(739.,347.),vec2(80.,45.));
 float brows=leftB*bL+rightB*bR;
 v.y+=-17.4*brows+2.7*(bR+bL)*blink;
 v.x+=2.3*sd*brows;
 v.z+=2.2*brows;
 float eyelid=g(a.xy,vec2(552.,367.),vec2(52.,15.))+g(a.xy,vec2(734.,395.),vec2(48.,16.));
 v.y-=eyelid*2.35*attention;
 // Perspective turn about the upper spine, with a slight follow-through in the scarf
 float nx=yaw*head,ny=nod*head,nz=tilt*head;
 float dx=v.x-631.,dz=v.z-67.;
 v.x=631.+dx*cos(nx)+dz*sin(nx);
 v.z=67.+dz*cos(nx)-dx*sin(nx);
 float ry=v.y-498.,rz=v.z-52.;
 v.y=498.+ry*cos(ny)+rz*sin(ny);
 v.z=52.+rz*cos(ny)-ry*sin(ny);
 vec2 roll=v.xy-vec2(630.,519.);
 v.xy=vec2(630.,519.)+mat2(cos(nz),sin(nz),-sin(nz),cos(nz))*roll;
 v.y+=(1.-head*.63)*breath + nod*head*19.;
 v.x+=sway*(.23+.77*head)+yaw*26.*head;
 float dist=3700.;
 float scale=dist/(dist-(v.z-a.z)-nearby*head);
 vec2 proj=vec2((v.x-627.)/627.,(627.-v.y)/627.)*scale;
 gl_Position=vec4(proj,0.,1.);
 lip=vec4(f,edge,bone.y,opening);
 lit=vec3(1.+(.28*yaw*clamp(x/230.,-1.,1.)-.23*nod)*head+.032*cheek*smile,
            exp(-sq(dy/19.))*taper,dy);
}
`;
const fragmentSource=`precision highp float;
varying vec2 uv;
varying vec4 lip;
varying vec3 lit;
uniform float jaw,rounding,yaw,tilt,nod,breath,tm,teeth,lower,tongue,smile,voice,leftB,rightB,blink,chin,nearby,sway,attention,ex,ey;
uniform vec2 resolution;
uniform sampler2D tex;
float sq(float x){return x*x;}
float n(vec2 f){return fract(sin(dot(f,vec2(27.13,61.97)))*4383.87);}
vec3 eye(vec3 color,vec2 p, vec2 center, vec2 iris, float slope, float width, float side){
 float x=(p.x-center.x)/width;
 if(abs(x)>1.25 || abs(p.y-center.y)>74.)return color;
 float curve=max(0.,1.-x*x);
 float y=p.y-center.y-x*slope;
 float up=-25.7*curve*(1.-.08*x*side);
 float bottom=curve*(5.15+1.5*side*x);
 float close=clamp(blink*(1.+.015*side)+.073*smile+.09*clamp(ey,0.,1.1)+.022*max(0.,ey-1.1)+.013*max(0.,-attention),0.,1.);
 float edge=mix(up,bottom,close);
 float openMask=smoothstep(-.8,2.25,y-up)*(1.-smoothstep(-1.1,1.4,y-bottom))*smoothstep(0.,.23,curve);
 if(openMask>.0001) {
   // Eye rotations compensate for the turn of the head. The corner stays anchored.
   float lim=smoothstep(0.,.4,curve);
   vec2 rotate=vec2(ex-yaw*28.+side*.97,ey-nod*23.);
   vec2 local=p-iris-rotate;
   vec2 irisUV=iris+local;
   float radius=length(local);
   // Sampling the iris radially keeps the pupil circular when it moves under the lids.


   if(irisUV.y<iris.y-10.)irisUV.y=iris.y-10.-(irisUV.y-iris.y+10.)*.36;
   if(irisUV.y>iris.y+13.6)irisUV.y=iris.y+13.6-(irisUV.y-iris.y-13.6)*.4;
   vec3 irisCol=texture2D(tex,irisUV/1254.).rgb;
   vec3 sclera=vec3(.166,.612,.765)*(.90+.12*clamp(local.x/24.,-1.,1.));
   sclera*=.47+.53*smoothstep(.0,.91,curve);
   float rim=smoothstep(17.8,21.1,radius);
   float spec=length(local-vec2(4.7-yaw*6.,-4.+nod*6.));
   irisCol+=vec3(.59,.73,.92)*exp(-spec*spec*.149);
   vec3 globe=mix(irisCol,sclera,rim)*(.59+.41*smoothstep(0.,10.,y-edge));
   color=mix(color,globe,openMask*.93*lim);
 }
 float del=(edge-up);
 if(del>.02 && y>up-37. && y<bottom+3.) {
   // Lashes and the natural lid creases travel with the top eyelid.
   float mixEdge=(1.-smoothstep(-.8,1.62,y-edge))*smoothstep(-29.,-5.,y-up)*smoothstep(.04,.56,curve);
   float de=edge-y;
   float src=de*(.42+.58*exp(-close*3.1));
   vec2 q=vec2(p.x,center.y+slope*x+up-src);
   vec3 lid=texture2D(tex,q/1254.).rgb;
   vec3 skin=texture2D(tex,vec2(p.x,center.y+slope*x+up-23.-de*.225)/1254.).rgb;
   float lash=1.-smoothstep(1.4,7.4,de);
   float hot=1.-pow(max(.0,x*x),2.);
   float line=pow(max(.0,cos(1.4*(p.y-7.*curve))*cos(1.51*p.x)),5.);
   skin=mix(skin,vec3(.055,.366,.502)+.098*line*vec3(.38,.87,1.),.87);
   skin*=.80+.32*hot+.11*smoothstep(0.,16.,de);
   vec3 shadow=mix(lid,skin,close*(1.-lash)*.98);
   shadow=mix(shadow,vec3(.003,.036,.075),lash*(.48+.37*close));
   float lashes=pow(max(.0,sin(1.6*(p.x-side*de*.36)+sin(p.x))),4.)*(1.-smoothstep(4.,16.,de));
   shadow=mix(shadow,vec3(.0,.039,.068),lashes*close*.6);
   color=mix(color,shadow,mixEdge*smoothstep(.01,.205,close));
 }
 if(close>.12&&curve>.0){
   float lowY=y-edge;
   float fr=abs(x);
   float line=1.-smoothstep(1.0,4.4,abs(lowY));
   float fringes=(1.-smoothstep(0.,8.+8.*fr,lowY))*smoothstep(-2.,.2,lowY);
   float curl=pow(max(.0,sin(1.75*(p.x-x*lowY*.51)+.55*cos(1.2*p.x))),6.);
   float lashMask=smoothstep(.06,.52,curve)*smoothstep(.14,.95,close);
   color=mix(color,vec3(.004,.035,.074),lashMask*min(1.,.96*line+fringes*(.27+.57*curl)));
 }
 return color;
}

vec3 mouth(vec3 color){
 float x=lip.x, v=lip.y, h=lip.w;
 float q=abs(x);
 float pos=v*h;
 float puck=max(rounding,.0);
 // Arch of the incisors. Side teeth are rounded and progressively darker.
 float xx=x*(1.-.3*puck)-yaw*.13;
 float angle=abs(xx);
 float tooth=angle*(4.22+.88*angle);
 float sep=pow(abs(2.*fract(tooth)-1.),6.);
 float height=(2.9+teeth*11.9+2.9*lower)*(1.-.51*angle*angle)-1.1*sep;
 float edge=smoothstep(-.77,1.0,height-pos)*smoothstep(.00,2.55,pos);
 float intensity=(.86+.10*smoothstep(.35,.96,pos/(height+.1))-.13*sep-.46*angle*angle);
 vec3 enamel=vec3(.552,.828,.966)*intensity;
 float lateral=1.-smoothstep(.47,.93,angle);
 float ambient=(.58+.42*min(1.,h/12.));
 vec3 cavity=vec3(.008,.033,.074)+vec3(.010,.062,.105)*smoothstep(.31,.94,v);
 float tongueTop=.74-.49*tongue+.34*angle*angle;
 float tissue=smoothstep(tongueTop-.08,tongueTop+.04,v)*(1.-smoothstep(.91,1.02,v));
 float shade=exp(-sq(angle*2.)-sq((v-tongueTop-.17)*3.));
 cavity+=tissue*vec3(.13,.32,.48)*(.36+.47*tongue+.21*jaw)*(.2+.8*shade);
 float reflected = min(1.,h*.11)*exp(-sq((v-.84)*8.7)-sq(2.35*angle))*(.55*teeth+.21*jaw)*(1.-tongue);
 cavity+=vec3(.17,.367,.495)*reflected;
 float enamelAmount=edge*lateral*smoothstep(.03,.56,teeth)*ambient*(1.-smoothstep(.82,1.0,v));
 cavity=mix(cavity,enamel,enamelAmount);
 float fade=smoothstep(.35,2.4,pos)*smoothstep(.29,1.64,h-pos);
 return mix(color,cavity,fade);
}
void main(){
 vec2 p=uv*1254.;
 vec3 color=texture2D(tex,uv).rgb;
 float brightness=max(max(color.g,color.b),color.r);
 float a=smoothstep(.01,.19,brightness);
 if(p.x>412. && p.x<853. && p.y>277. && p.y<638.)a=1.;
 if(p.y>300.&&p.y<466.){
  color=eye(color,p,vec2(555.,385.),vec2(550.4,374.),11.5,47.,-1.);
  color=eye(color,p,vec2(735.,412.5),vec2(733.4,400.),1.65,47.4,1.);
 }
 if(lip.z>.5){
   color=mouth(color);
 }else if(lit.y>.01){
   // Upper lip occlusion increases on round shapes, the lower edge catches light.
   color*=1.+lit.y*(.092*teeth-.16*max(rounding,.0)+.18*smoothstep(7.,22.,lit.z));
 }
 // Subtle shifting key light on the face, static hologram texture on the scarf.
 float lines=sin(gl_FragCoord.y*6.283185/(resolution.x/118.)-tm*.83);
 float grain=pow(max(lines,.0),3.);
 color*=lit.x*(.992+.017*lines);
 color+=vec3(.01,.028,.052)*grain*brightness;
 color*=vec3(.985,1.014,1.022);
 gl_FragColor=vec4(color,a);
}
`;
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
      return 32 + 177 * Math.sqrt(Math.max(.014, 1 - r))+36*d(628,415,316,414) + 49*d(630,420,32,90)
        + 42*d(626,493,42,37) + 17*d(625,563,87,57) + 19*d(625,662,75,57)
        + 21*d(515,477,62,67) + 22*d(745,488,63,59) - 12*d(552,377,66,38)
        - 13*d(733,401,60,40) + 90*d(630,795,259,186) + 45*d(632,1100,565,165);
    }

    const columns = 144, half = 61, stride = columns + 1;
    const surface = (2 * half + 2) * stride;
    const coords = new Float32Array((surface + 2 * stride) * 10);
    const triangles = new Uint16Array((2 * half + 1) * columns * 6);
    let vertex = 0, index = 0;
    function point(x, y, edge, strip) {
      const delta = y - lipY(x), f = (x - 622) / 84;
      const offset = vertex++ * 10;
      coords.set([x, y, depth(x, y), 0, f, edge, (1 - smooth(685, 1010, y))*(1-.6*smooth(315,465,Math.abs(x-631))),
        delta, strip, 0], offset);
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
        point(x, mid + (above ? -mid : 1254 - mid) * (.290 * f + .710 * f * f), above ? 0 : 1, 0);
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
    return {coords, triangles};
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
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader));gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program));
      return null;
    }
    gl.useProgram(program);
    const loc = {};
    for (const name of 'jaw rounding yaw tilt nod breath tm teeth lower tongue smile voice leftB rightB blink chin nearby sway attention ex ey resolution'.split(' ')) {
      loc[name] = gl.getUniformLocation(program, name);
    }
    const { coords, triangles } = makeMesh();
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
    function draw(height,t,amp,pose) {
      const w = Math.round(clamp(height * Math.min(2.25, window.devicePixelRatio || 1.6), 320, 736));
      if (w !== size) {
        canvas.width = canvas.height = size = w;
        gl.viewport(0, 0, w, w);
        gl.uniform2f(loc.resolution, w, w);
      }
      gl.uniform1f(loc.jaw, amp);

      gl.uniform1f(loc.rounding,pose.round);
      gl.uniform1f(loc.tm,t);
      for(const key of 'yaw tilt nod breath teeth lower tongue smile voice leftB rightB blink chin nearby sway attention ex ey'.split(' '))gl.uniform1f(loc[key],pose[key]);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.disable(gl.BLEND);
      gl.drawElements(gl.TRIANGLES, triangleCount, gl.UNSIGNED_SHORT, 0);
    }
    return { canvas, draw, lost: () => gl.isContextLost() };
  }



  // Small software mesh for phones without WebGL. The only texture is the bundled portrait.
  function createFallback(canvas, image) {
    const c = canvas.getContext('2d',{willReadFrequently:true});
    if (!c) return null;
    const texture = document.createElement('canvas'); texture.width = texture.height = 628;
    texture.getContext('2d',{willReadFrequently:true}).drawImage(image,0,0,628,628);
    const columns = [0,335,444,504,537,554,573,598,626,652,676,686,705,743,814,925,1254];
    const seam = [547,547,547,547,547,557,564,570,576,576,576,574,568,568,568,568,568];
    const rows = [0,186,365,488,-30,0,0,32,78,710,870,1254];
    const points = rows.map((row,j) => columns.map((u,i) => {
      const v = j >= 4 && j <= 8 ? seam[i] + row : row;
      const z = 145 * Math.sqrt(Math.max(0,1-((u-630)/292)**2-((v-430)/355)**2)) +
        58 * Math.exp(-(((u-631)/52)**2 + ((v-493)/68)**2));
      return {u,v,z,f:(u-622)/84,x:0,y:0};
    }));
    // Project a small triangular patch of the textured face.
    function tri(a,b,d) {
      const dx = b.u-a.u, dy = b.v-a.v, du = d.u-a.u, dv = d.v-a.v, det = dx*dv-dy*du;
      const m = ((b.x-a.x)*dv-(d.x-a.x)*dy)/det, n = ((b.y-a.y)*dv-(d.y-a.y)*dy)/det;
      const p = ((d.x-a.x)*dx-(b.x-a.x)*du)/det, q = ((d.y-a.y)*dx-(b.y-a.y)*du)/det;
      c.save();
      c.beginPath();
      c.moveTo(a.x,a.y); c.lineTo(b.x,b.y); c.lineTo(d.x,d.y); c.closePath();
      c.clip();
      c.transform(m,n,p,q,a.x-m*a.u-p*a.v,a.y-n*a.u-q*a.v);
      c.drawImage(texture,0,0,1254,1254);
      c.restore();
    }
    function draw(height,t,amp,pose) {
      const size = Math.round(Math.max(256,Math.min(460,height*1.8)));
      if (canvas.width !== size || canvas.height !== size) canvas.width = canvas.height = size;
      const {yaw=0, nod=0, tilt=0, round=0, teeth=0, smile=0, blink=0, chin=amp, sway=0} = pose;
      const k = size/1254, cx = Math.cos(yaw), sx = Math.sin(yaw), cy = Math.cos(nod), sy = Math.sin(nod);
      c.setTransform(k,0,0,k,0,0); c.clearRect(0,0,1254,1254);
      c.translate(628+sway+38*yaw,518+Math.sin(t*1.5)*2+37*nod);
      c.rotate(tilt); c.translate(-628,-518);
      for (let j=0; j<rows.length; ++j) for (const a of points[j]) {
        const f = a.f, fall = Math.max(0,1-f*f)**(.86 + .45*Math.max(0,round));
        const lip = j===5 || j===6, jaw = j>=7 && j<=9 ? chin*Math.exp(-f*f*.24) : 0;
        let x = a.u-630, y = a.v-470, z = a.z;
        if (j>=4 && j<=7) {
          const shape = lip ? 1 : .6;
          x -= f*84*round*.45*Math.exp(-f*f*.4)*shape;
          y += shape*(amp*6 + round*4-smile*5)*Math.exp(-((Math.abs(f)-1)**2)*3);
          z += Math.max(0,round)*14*fall*shape;
        }
        if (lip) y += ((j===6 ? 43 : 0)*amp-7*amp-4*teeth)*fall;
        y += jaw*(j===7 ? 34 : j===8 ? 25 : 15);
        z -= jaw*15;
        a.x = 630+x*cx+z*sx;
        a.y = 470+y*cy+(z*cx-x*sx)*sy;
      }
      // Backing under the fine mesh also keeps the outside of the scarf continuous.
      c.drawImage(texture,0,0,1254,1254);
      for (let j=1; j<rows.length; ++j) if (j!==6) {
        const prev = points[j-1], line = points[j];
        const ids = [0,2,4,6,7,8,9,10,12,14,16];
        for (let k=1; k<ids.length; ++k) {
          const i=ids[k-1], h=ids[k];
          tri(prev[i],prev[h],line[h]); tri(prev[i],line[h],line[i]);
        }
      }
      if (amp>.018) {
        const u = points[5], l = points[6];
        c.save(); c.beginPath(); c.moveTo(u[4].x,u[4].y);
        for (let i=5;i<=12;++i) c.lineTo(u[i].x,u[i].y);
        for (let i=12;i>=4;--i) c.lineTo(l[i].x,l[i].y);
        c.closePath(); c.fillStyle='#031329'; c.fill(); c.clip();
        c.translate(u[8].x,u[8].y); c.rotate(.126-yaw*nod);
        c.fillStyle='#174467'; c.beginPath(); c.ellipse(0,amp*43+5,48,14,0,0,Math.PI*2); c.fill();
        c.fillStyle='rgba(134,201,232,'+Math.min(.92,teeth*1.33)+')';
        c.beginPath(); c.moveTo(-62,-18); c.lineTo(-62,-4);
        c.quadraticCurveTo(0,7+teeth*24,62,-4); c.lineTo(62,-17); c.fill(); c.restore();
      }
      if (blink>.03) for (const [x,y,slope] of [[555,385,.24],[735,412,.04]]) {
        c.save(); c.translate(630+(x-630)*cx+119*sx, 470+(y-470)*cy+(119*cx-(x-630)*sx)*sy);
        c.rotate(slope);
        const edge = -54+blink*67;
        c.globalAlpha = Math.min(1,blink*4);
        const lid = c.createLinearGradient(0,-41,0,8);
        lid.addColorStop(0,'#16507300'); lid.addColorStop(.48,'#205f81'); lid.addColorStop(.85,'#29789a'); lid.addColorStop(1,'#195471');
        c.fillStyle=lid; c.beginPath(); c.moveTo(-49,0);
        c.quadraticCurveTo(0,-87,49,0); c.quadraticCurveTo(0,edge,-49,0); c.fill();
        c.beginPath(); c.moveTo(-49,0); c.quadraticCurveTo(0,edge,49,0);
        c.lineWidth=5; c.strokeStyle='#021729'; c.stroke(); c.restore();
      }
    }
    return {canvas,draw,software:true,lost:()=>false};
  }

  // Mouth poses in the bundled demo, timed to its own audio clock. Each row is
  // milliseconds, opening, rounding, teeth, lower lip, tongue (percentages).
  const greeting = [
    [0,0,0,0],
    [105,0,0,0],
    [180,34,-10,28],
    [275,95,-17,69],
    [322,85,-24,75],
    [395,43,-35,78],
    [454,0,-11,0],
    [527,0,0,0],
    [608,78,-11,63],
    [672,69,10,51],
    [731,44,21,43],
    [811,36,-36,85],
    [905,61,-15,53],
    [962,49,-5,41],
    [1030,0,0,0],
    [1190,0,-9,0],
    [1280,0,-4,0],
    [1440,0,0,0],
    [1510,47,-7,42],
    [1570,86,-19,69],
    [1631,51,-32,74],
    [1688,0,-10,0],
    [1740,0,-5,0],
    [1808,46,-35,80],
    [1844,43,-36,83],
    [1911,0,-8,0],
    [1960,0,0,0],
    [2037,65,-6,50],
    [2110,48,0,32],
    [2195,18,-8,10],
    [2275,0,-12,0],
    [2410,0,-4,0],
    [2595,0,0,0],
    [2670,49,6,30],
    [2733,91,8,52],
    [2792,63,50,37],
    [2830,32,77,13],
    [2876,24,15,28],
    [2935,42,-5,61],
    [2961,31,-8,57,0,35],
    [3021,67,-20,63],
    [3084,39,-32,75],
    [3124,37,-30,65],
    [3181,74,-23,70],
    [3222,45,-8,52,0,62],
    [3273,0,0,0],
    [3330,0,19,0],
    [3385,35,62,20],
    [3452,34,96,6],
    [3515,24,80,13],
    [3567,20,23,44,0,46],
    [3628,38,56,25],
    [3674,19,6,60,0,38],
    [3741,61,-27,79],
    [3815,45,-40,80],
    [3888,30,-38,60],
    [3965,8,-26,13],
    [4025,0,-21,0],
    [4200,0,-9,0],
    [4410,0,0,0]
  ];
  const quiet = [0,0,0,0,0,0];
  const shape = (row, i) => (row[i] || 0) / 100;
  function sample(track, ms) {
    let lo = 0, hi = track.length - 1;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (track[mid][0] > ms) hi = mid;
      else lo = mid;
    }
    const a = track[lo], b = track[hi];
    let k = clamp((ms - a[0]) / Math.max(1,b[0] - a[0]));
    k *= k * (3 - 2 * k);
    return [1,2,3,4,5].map(i => (1-k)*shape(a,i) + k*shape(b,i));
  }

  // Device voices generally report words, not individual sounds. Turn characters
  // into local pose targets and offsets, discard the text and resync on each word.
  // On engines without word callbacks we can only estimate the rhythm.
  function speechTrack(value, rate) {
    const frames = [quiet], offsets = [];
    let ms = 0, last = '', alternate = false;
    const speed = clamp(Number(rate) || 1,.45,2.5);
    for (const letter of String(value || '').slice(0,10000)) {
      const c = letter.toLowerCase();
      offsets.push(ms);
      if (letter.length === 2) offsets.push(ms);
      if (/[\u064b-\u065f\u200c\u200d\u094d\u0d4d]/.test(c)) continue;
      const gap = /[\s.,;:!?،؛؟।…۔]/.test(c);
      if (c === last && !gap) continue;
      last = c;
      let target, span = 59;
      if (gap) { target = [0,0,0]; span = /\s/.test(c) ? 46 : 185; }
      else if (/[bmpبمپمबभमपफപബമ]/.test(c)) { target = [0,0,0]; span = 70; }
      else if (/[fvفवവഫ]/.test(c)) target = [14,-4,88,88];
      else if (/[ouqwوؤूुौोउऊओऔഉഊഒഓുൂൊോൗ]/.test(c)) { target = [46,87,14]; span = 94; }
      else if (/[aāأإاآعआअाഅആാ]/.test(c)) { target = [89,3,61]; span = 104; }
      else if (/[ieyیيےئिीेैइईएऐഇഈഎഏിീെേ]/.test(c)) { target = [49,-34,80]; span = 83; }
      else if (/[szجسصشزषसശസ]/.test(c)) target = [16,c === 'ش' ? 52 : -21,87];
      else if (/[tdlnثذدلتنٹतथदनलതടദനല]/.test(c)) target = [31,-6,55,0,57];
      else { alternate = !alternate; target = alternate ? [58,4,55] : [27,-14,48]; span = 82; }
      ms += span/speed;
      frames.push([ms,...target]);
    }
    frames.push([ms+65,0,0,0]);
    return {frames,offsets};
  }
  function cue(kind, text, index, rate) {
    const s = current;
    if (!s || s.clip) return;
    if (kind === 'end') { setSpeaking(false); return; }
    if (kind === 'start' || !s.track) {
      s.track = speechTrack(text, rate);
      s.started = performance.now();
      s.offset = 0;
    }
    if (kind === 'boundary' && Number.isFinite(s.track.offsets[index]))
      s.offset = s.track.offsets[index] - (performance.now()-s.started);
    s.speaking = true;
  }
  function setSpeaking(active, clip) {
    const s = current;
    if (!s) return;
    if (active && (!s.speaking || (clip || null) !== s.clip)) s.started = performance.now();
    s.clip = clip || null;
    s.speaking = !!active;
    if (!active) { s.track = null; s.offset = 0; }
  }
  function facialPose(s, now, t, turn, drag) {
    const live = s.speaking;
    const time = s.clip ? s.clip.currentTime : (now - s.started)/1000;
    let mouth = [0,0,0,0,0];
    if (live) {
      const offset = time*1000 + s.offset;
      if (s.clip) mouth = sample(greeting, time*1000);
      else if (s.track && offset <= s.track.frames[s.track.frames.length-1][0]+70)
        mouth = sample(s.track.frames,offset);
      else {
        // No samples or timing data. This clock runs only while a voice is active.
        const rhythm = .45+.27*Math.sin(time*24)+.22*Math.sin(time*14+.3);
        mouth = [clamp(rhythm),.24+.44*Math.sin(time*12),.59,0,0];
      }
    }
    const [amp,round,teeth,lower,tongue] = mouth;
    const dt = Math.min(.13, Math.max(0,(now-s.drawn)/1000));
    s.drawn = now;
    const approach = (from,to,speed) => from + (to-from)*(1-Math.exp(-dt*speed));
    s.chin = approach(s.chin,amp,19);
    s.voice = approach(s.voice,live ? 1 : 0,10);
    const sin = Math.sin, v = s.voice;
    // A short, gentle acknowledgement, an asymmetric brow lift and a pause.
    const first = live ? Math.exp(-(((time-.26)/.245)**2)) : 0;
    const osc = sin(2.06*t+.19*sin(4.11*t));
    const nod = v*(.051*sin(5.27*t)+.024*sin(3.45*t)+.02*s.chin)-.041*first;
    const lift = v*(.25+.20*sin(4.22*t+.3)+.19*s.chin)+.29*first;
    const blinkAt = (t+2.13)%5.43;
    const blink = Math.max(...[1.782,4.97].map(p => Math.exp(-(((blinkAt-p)/(blinkAt < p ? .047 : .082))**2))));
    return {
      amp,round,teeth,lower,tongue,chin:s.chin,voice:v,
      yaw:(.025+.097*v)*sin(t*1.71)+.102*turn+.18*drag,
      nod:nod+.014*sin(2.13*t)+.068*turn,
      tilt:(.014+.043*v)*osc+.036*drag-.017*first,
      breath:4.7*sin(t*1.53), sway:(2+4*v)*sin(1.51*t), nearby:14+13*v*(1.+sin(t*2.68)),
      smile:.51-.39*v+.12*sin(t*2.1), leftB:lift+.09*osc,rightB:lift-.09*osc,
      ex:1.52*Math.tanh(5*sin(t*2.3)),ey:.97+.5*sin(1.94*t),blink,attention:lift
    };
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
    let layers, didTry = false;
    const session = { hero, art, dispose, update, speaking, listening, turnAt: -10000,
      track:null, clip:null, started:origin, offset:0, drawn:origin, chin:0, voice:0 };
    current = session;
    function on(target, event, fn) {
      target.addEventListener(event, fn);
      cleanup.push(() => target.removeEventListener(event, fn));
    }
    function staticImage() {
      art.hidden = false;
      canvas.hidden = true;
    }
    function fallback() {
      staticImage();
      renderer = null;
      didTry = true;
      // A canvas bound to WebGL cannot switch to 2D. Replace just that surface.
      const replacement = canvas.cloneNode(false);
      canvas.replaceWith(replacement);
      canvas = replacement;
      try { renderer = createFallback(canvas,art); } catch { /* leave the image visible */ }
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
      pose = 0;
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
      if (layers === undefined && wave.offsetWidth) {
        try { layers = lightLayers(dust, wave); } catch { layers = null; }
      }
      if (media.matches || document.body.classList.contains('still')) {
        pause();
        staticImage();
        if (wave.offsetWidth) layers?.(1, 0, 0);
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
      if (now - last >= (active ? (renderer?.software ? 39 : 31) : 95)) {
        last = now;
        if (!didTry && !renderer && art.complete && art.naturalWidth) {
          didTry = true;
          try { renderer = createRenderer(canvas, art); } catch { renderer = null; }
          if (!renderer) fallback();
        }
        pose += (aim - pose) * .23;
        const turn = elapsed < 1.55 ? Math.sin(4.09 * elapsed) * Math.exp(-1.5 * elapsed) * 1.83 : 0;
        const burst = clamp(Math.abs(turn) + Math.abs(pose) * .4 + Math.exp(-(now - burstAt) / 500));
        const face = facialPose(session,now,t,turn,pose);
        if (renderer?.lost()) fallback();
        if (renderer) {
          try {
            renderer.draw(Math.max(hero.clientHeight, canvas.parentElement.clientHeight), t, face.amp, face);
            if (canvas.hidden) {
              canvas.hidden = false;
              art.hidden = true;
            }
          } catch {
            if (renderer?.software) { renderer = null; staticImage(); }
            else fallback();
          }
        }
        if (layers && wave.offsetWidth) {
          const pulse = session.listening ? .52 + .31 * Math.sin(8 * t) : 0;
          layers(t, Math.max(pulse, face.amp), burst);
        }
      }
      raf = requestAnimationFrame(tick);
    }
    staticImage();
    on(canvas, 'webglcontextlost', event => {
      event.preventDefault();
      if (event.target === canvas && attached()) { fallback(); update(); }
    });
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
    cue, setSpeaking,
    setListening(active) { if (current) current.listening = !!active; }
  };
})();
