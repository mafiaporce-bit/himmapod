/* A small moving sky drawn from points. The canvas and microphone have separate lifetimes. */
const nightSky = (() => {
  const pi=Math.PI, tau=2*pi, cos=Math.cos, sin=Math.sin, abs=Math.abs;
  let seed=73647;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const gauss=()=>rand()+rand()+rand()+rand()-2;
  const clamp=n=>Math.min(1,Math.max(0,n));
  const colors=['#4273ff','#5798ff','#62baff','#59dfff','#65ffef','#bffffb','#f0fcff','#a4a4ff'];
  // A round, sharp grain and a second, softly diffused grain for the brighter stars.
  const atlas=document.createElement('canvas');
  atlas.width=colors.length*32; atlas.height=64;
  const ink=atlas.getContext('2d');
  if(!ink) return () => { throw new Error('2D drawing unavailable'); };
  for(let j=0;j<colors.length;j++){
    for(let k=0;k<2;k++){
      const x=j*32+16,y=k*32+16,g=ink.createRadialGradient(x,y,0,x,y,16);
      for(const [pos,a] of (k?[[0,'ff'],[.14,'ff'],[.25,'78'],[.42,'32'],[1,'00']]:[[0,'ff'],[.46,'ff'],[.68,'ce'],[1,'00']]))g.addColorStop(pos,colors[j]+a);
      ink.fillStyle=g;ink.fillRect(x-16,y-16,32,32);
    }
  }
  const surface=[];
  for(let i=0;i<3300;i++){
    const v=(i+.5)/3300, y=1-2*v, r=Math.sqrt(1-y*y),a=i*2.39996323+.055*gauss();
    surface.push([cos(a)*r,y,sin(a)*r,gauss()*2.3,.28+rand()**3*.85,rand()]);
  }
  const dust=[];
  for(let i=0;i<1750;i++){
    const a=rand()*tau, q=rand()**2, scale=rand();
    dust.push([a,q,gauss(),scale,.22+rand()**4*.89,rand()]);
  }
  // Point ribbons curve around the front, roll towards the back, and disappear into the rim.
  const lanes=[];
  for(let layer=0;layer<2;layer++)for(let j=0;j<17;j++){
    const row=[],v=j/16;
    const count=layer===0?156:138;
    for(let i=0;i<count;i++){
      const a=(i+rand()*.43+.23*j)*tau/count;
      row.push([a,gauss()*.82,.48+rand()**2*.59,.42+.58*rand()]);
    }
    lanes.push({v,layer,row});
  }
  const jewels=Array.from({length:19},(_,i)=>[i*2.39996, rand()*20+109,rand()*tau,.44+.75*rand()]);
  const current=[];
  for(let i=0;i<1740;i++){
    const f=rand(),a=-.64+2.85*f;
    current.push([a,i%2,Math.sin(pi*f)**1.35,gauss(),rand(),.31+rand()**2*.99]);
  }
  function draw(canvas,seconds,mode,level,fixed,bands) {
    const c=canvas.getContext('2d'),S=canvas.width/320;
    const t=fixed?0:seconds,active=mode==='speaking'||mode==='listening',p=fixed?0:active?level:mode==='thinking'?.12:0;
    const r=112+1.2*sin(.73*t)+3*p;
    c.setTransform(S,0,0,S,160*S,160*S);c.clearRect(-160,-160,320,320);
    c.lineCap='round';
    function halo(x,y,radius,stops) {
      const g=c.createRadialGradient(x,y,0,x,y,radius);
      for(let i=0;i<stops.length;i+=2)g.addColorStop(stops[i],stops[i+1]);
      c.fillStyle=g;c.fillRect(x-radius,y-radius,radius*2,radius*2);
    }
    function dot(x,y,radius,color,alpha=1,haze=0){
      c.globalAlpha=clamp(alpha);
      c.drawImage(atlas,color*32,haze*32,32,32,x-radius,y-radius,2*radius,2*radius);
    }
    function jewel(x,y,d,alpha){
      dot(x,y,d*7.9,3,alpha*.65,1);
      dot(x,y,d*1.65,6,alpha);
      c.fillStyle='#d9fcff';
      c.beginPath(); c.moveTo(x,y-4*d);c.quadraticCurveTo(x+.15*d,y-.28*d,x+3*d,y);
      c.quadraticCurveTo(x+.15*d,y+.28*d,x,y+4*d);c.quadraticCurveTo(x-.15*d,y+.28*d,x-3*d,y);
      c.quadraticCurveTo(x-.15*d,y-.28*d,x,y-4*d);c.fill();
    }
    // Blue glass in the negative space. No opaque disc or hard outline.
    halo(0,0,157,[0,'#031b4ad1',.43,'#041a4990',.62,'#0948829d',.713,'#168fc281',.85,'#176af626',1,'#247cfd00']);
    c.globalCompositeOperation='lighter';
    halo(-56,-66,76,[0,'#0098926e',.52,'#007c9e33',1,'#00416800']);
    halo(71,52,74,[0,'#1158ea80',.62,'#103cbd2d',1,'#0c22a700']);
    const rot=.105*t, u=cos(rot), w=sin(rot);
    const axis=.51+.14*sin(.22*t), ct=cos(axis), st=sin(axis);
    for(const [sx,sy,sz,n,size,f] of surface) {
      const q=sx*u+sz*w,z=sz*u-sx*w;
      const R=r+n+sin(sy*8+z*3+t*.47)*(2.0+p*2.3);
      const x=(q*ct-sy*st)*R,y=(q*st+sy*ct)*R;
      const edge=1-z*z;
      const lum=clamp((edge-.16)*1.6)*(.25+.7*f)*(z<0?.64:.88);
      if(lum<.05) continue;
      const k=clamp(.54-.00265*(x+y)+.18*(f-.5));
      dot(x,y,size*(1.03+.16*z),f>.94?6:Math.floor(k*4.94),lum);
    }
    for(const {v,layer,row} of lanes){
      const phase=.32*t+.88*v+2.6*layer, base=layer?.24:.08;
      const shift=(layer?-.062:.076)*t+v*.07;
      for(const [a,n,size,f] of row){
        const b=a+shift, A=cos(b),B=sin(b);
        const ripple=sin(2*b+phase+.7*sin(3*b-.24*t))*.30+cos(3*b+v*2.6-.22*t+layer)*.12;
        const lat=base+v*(layer?.62:.75)+ripple;
        const radius=r*cos(lat)+n+3.7*sin(b*3+phase*.9+v*1.1)+(layer?-3:2)+p*3.8*sin(a*6+v);
        const x=A*radius,y=B*radius;
        const shape=.5+.5*cos(b*2+phase*.7-1.1+layer*2.45);
        const att=clamp((radius-42)/31)*(.61+.39*sin(v*pi))*(.49+.51*shape);
        const shade=clamp(.54-.26*(A+B)+.13*sin(b*3+phase));
        const tint=f>.907?6:layer&&B>0&&A<0?7:Math.floor(4.96*shade);
        if(att<.03)continue;
        dot(x,y,size*(1+.09*p),tint,f*att);
      }
    }
    // Two soft concentrations of dust bend in and out of the shell.
    for(const [a,depth,reach,n,k,size] of current){
      const angle=a + depth*pi + .24*sin(t*.27 + depth);
      const rad=85 + 23*sin(1.65*a+.4 +.37*sin(t*.38+depth)) + 4*sin(3*a+.5*t) + n*(1.2+reach*3.9)+2*p;
      const x=rad*cos(angle), y=rad*sin(angle);
      const amount=reach*(.38+k*.62);
      dot(x,y,size, k>.86?6:depth?7:4,amount);
    }
    // Star dust escapes at two opposite crests. Continuous paths avoid flicker.
    for(const [a,q,n,k,size,b] of dust){
      const phase=a+.044*t*(1-.44*q), x=cos(phase),y=sin(phase);
      const ridge=.5+.5*cos(2*phase-1.64+.37*sin(t*.19));
      const R=r+q*(10+27*ridge)+n*(2+5*q)+sin(phase*3+.27*t+q)*3;
      const fade=(1-q*.87)*(.25+.75*k)*(.48+.52*ridge);
      dot(x*R,y*R,size*(1.11-.28*q),b>.84?6:x+y<0?4:(b>.46?7:2),fade);
    }
    for(const [a,R,b,m] of jewels){
      const k=a+t*.033, d=m*(.76+.15*sin(t*.59+b));
      jewel(cos(k)*R,sin(k)*R,d,.59+.17*sin(t*.6+b));
    }
    c.globalCompositeOperation='source-over';c.globalAlpha=1;
    halo(0,0,91,[0,'#031534c9',.46,'#031637a0',.76,'#071a472c',1,'#05194500']);
    // Five columns of separate grains. Draw a fractional end grain as it fades
    // in instead of switching the entire height on and off at the next beat.
    const speaking=mode==='speaking', listening=mode==='listening', thinking=mode==='thinking';
    for(let i=-2;i<=2;i++){
      const distance=abs(i),x=i*13.2, side=1-distance*.176;
      const breathe=.5+.5*sin(t*1.63-i*1.5);
      const voice=bands ? bands[i+2]/100 : clamp(p*(.96+.25*sin(t*8.6+i*1.88)));
      let amount=[3.75,2.15,1.04][distance]+.36*breathe;
      if(speaking || listening)amount=.48+side*(1.1+4.55*voice);
      if(thinking)amount=.38+1.42*(.5+.5*sin(t*4-i*1.21));
      if(fixed)amount=thinking?.05:speaking?[4,3,2][distance]:[3,2,1][distance];
      c.globalCompositeOperation='lighter';
      for(let j=-6;j<=6;j++){
        const f=clamp(amount-abs(j)+1);
        if(!f)continue;
        const y=j*6.9, brightness=f*(.88+.1*breathe);
        const color=distance===2?4:distance===1?3:6;
        dot(x,y,9.1,color,.32*brightness,1);
        // Main particle and two much smaller grains give the crest a dusty edge.
        dot(x,y,3.09,color,brightness);
        dot(x,y,2.34,6,brightness*.82);
        const a=i*4.17+j*1.71+t*.53, spread=4.4+1.2*sin(a*2)+p*.44;
        dot(x+cos(a)*spread,y+sin(a)*2.1,.65,4,.8*brightness);
        dot(x-sin(a)*spread,y+cos(a)*2.8,.61,6,.54*brightness);
      }
    }
    c.globalCompositeOperation='source-over';
    c.globalAlpha=1;
  }
  return draw;
})();
function drawVoiceOrb(canvas,seconds,mode,level,still=false,bands) {
  nightSky(canvas,seconds,mode,level,still,bands);
}

const HimmaFace = (() => {
  'use strict';
  // The offline sample clips have five energy bands at 30 frames per second.
  // No device audio is captured by this renderer.
  const samples = [[[4,2,2,2,3,5],[7,3,3,3,5,7],[9,4,5,4,6,13],[10,6,7,6,11,27],[10,6,6,7,13,23],[13,7,7,11,23,26],[28,22,26,30,45,36],[61,56,73,74,80,58],[85,76,96,96,96,82],[93,83,97,98,98,92],[89,86,85,90,88,77],[62,61,51,55,53,45],[27,24,24,24,36,36],[31,30,35,33,55,62],[77,77,57,54,70,72],[99,99,70,56,61,61],[100,100,79,58,61,62],[99,100,83,80,81,86],[94,98,75,82,80,92],[88,95,58,67,72,87],[70,76,39,52,67,81],[38,41,29,37,56,80],[31,32,35,36,55,77],[51,55,53,45,61,65],[68,70,81,68,73,55],[67,70,86,75,71,48],[46,50,55,48,40,30],[18,20,20,16,19,25],[14,15,13,10,32,58],[19,18,15,12,33,73],[29,30,29,15,24,60],[47,50,59,24,27,52],[54,59,68,31,36,56],[51,58,64,32,40,55],[41,49,53,24,37,53],[28,35,40,16,30,41],[16,19,23,9,17,21],[6,6,6,3,5,8],[1,1,1,1,1,2],[0,0,0,0,0,0],[0,0,0,0,0,0],[0,0,0,0,0,0],[0,0,0,0,0,0],[0,0,0,0,0,0],[0,0,0,0,0,0]],[[1,1,1,1,1,0],[4,2,2,3,4,4],[11,7,9,9,16,21],[26,22,21,20,39,48],[52,49,43,42,57,69],[87,77,84,83,78,82],[100,85,100,100,95,95],[100,94,100,100,99,100],[100,98,98,100,100,100],[100,94,92,100,97,100],[97,87,88,96,86,97],[85,76,92,77,70,88],[75,69,90,59,56,75],[72,73,85,56,52,68],[66,69,76,49,48,61],[51,53,52,31,34,42],[37,36,28,20,21,23],[16,17,9,8,8,9],[14,12,7,9,12,12],[48,36,27,38,49,45],[83,67,51,74,87,81],[92,83,65,90,94,90],[85,86,62,71,73,68],[78,91,57,50,53,44],[84,93,65,70,67,49],[92,86,79,92,86,59],[78,55,73,84,81,51],[46,31,47,52,41,30],[20,15,17,18,14,14],[24,13,15,14,20,25],[42,35,34,29,33,52],[67,77,43,47,48,77],[78,89,54,71,64,82],[76,70,64,84,73,88],[76,65,67,86,80,89],[77,69,70,85,80,89],[73,69,70,80,72,90],[70,68,74,70,62,84],[64,66,75,49,51,71],[54,61,62,31,34,51],[43,56,44,20,23,33],[30,41,22,12,16,20],[12,15,7,5,7,8],[3,3,2,1,2,2],[1,1,1,1,1,1],[1,0,0,0,1,1],[1,0,0,0,0,1],[1,0,0,0,0,0],[1,0,0,0,0,0],[7,8,5,4,3,3],[30,38,25,21,12,11],[54,65,52,45,22,24],[80,85,81,76,43,47],[96,96,96,93,75,76],[94,97,98,80,78,90],[85,94,88,51,66,87],[85,95,68,38,54,88],[89,97,58,35,47,92],[89,97,57,35,58,96],[85,96,60,38,78,90],[80,95,67,41,68,68],[79,94,73,49,54,47],[72,86,70,51,37,35],[62,72,64,51,25,26],[65,68,67,61,31,31],[73,72,57,80,57,49],[78,80,50,84,85,63],[85,87,56,84,96,77],[87,88,60,89,97,91],[80,81,57,82,88,85],[59,65,45,55,58,56],[43,54,34,28,28,27],[29,40,21,13,12,12],[13,17,8,6,6,7],[15,9,8,7,10,15],[28,17,19,15,22,37],[36,34,31,18,25,43],[36,43,35,19,21,35],[24,32,20,11,11,17],[19,21,14,8,13,20],[34,36,33,15,31,45],[59,61,69,28,49,65],[78,78,91,37,61,67],[85,82,96,42,65,61],[85,80,96,44,64,62],[76,76,88,40,59,62],[54,61,63,28,41,46],[23,28,26,12,16,17],[15,14,14,10,9,14],[31,19,28,24,22,38],[35,28,29,23,26,42],[42,50,34,25,25,35],[36,48,26,20,17,21],[39,39,31,23,23,29],[74,64,73,56,51,60],[82,75,80,85,65,71],[75,73,68,86,65,72],[74,74,64,83,67,78],[74,76,64,83,69,83],[71,71,62,79,68,82],[62,63,57,68,62,76],[54,60,54,51,51,67],[44,56,44,29,36,51],[30,41,27,14,20,28],[14,21,13,6,10,12],[6,7,4,3,4,5],[2,2,1,1,1,2],[1,1,1,0,1,1],[1,1,0,0,0,1],[1,0,0,0,0,0],[0,0,0,0,0,0],[0,0,0,0,0,0]]];
  const frameLevels=()=>clip ? samples[clip.hmAnswer ? 1:0][Math.floor(clip.currentTime*30)] : null;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => reduced.matches || document.body.matches('.still, .simple');
  let canvas, clip, frame, visible = true, drawn = 0, beat = 0, micLevel = 0, lastLevel = 0, levelAt = 0;
  function strength(time, mode) {
    if (mode === 'listening') {
      const sensed = time - levelAt < 550;
      lastLevel += ((sensed ? micLevel : .35) - lastLevel) * .55;
      return lastLevel;
    }
    if (mode !== 'speaking') return 0;
    if (clip) return (frameLevels()?.[0]||0)/100;
    const dt = (time - beat) * .001;
    // Device speech has no raw audio stream. A pulse at each word, with a gentle
    // cadence between events, keeps voices without boundaries responsive too.
    return Math.min(1,.42 + .18*Math.sin(dt*26) + .13*Math.sin(dt*15) + .31*Math.exp(-dt*6));
  }
  function pause() { if (frame) cancelAnimationFrame(frame); frame = 0; }
  function paint(time, force = false) {
    if (!canvas || document.hidden || document.body.matches('.fs-open, .board-open, .phone-locked') || !visible || !canvas.isConnected) return;
    const mode = canvas.dataset.mode, fixed = still();
    if (force || time - drawn >= (mode === 'ready' ? 65 : 32)) {
      drawn = time;
      try {
        drawVoiceOrb(canvas,time/1000,mode,strength(time,mode),fixed,mode==="speaking" ? frameLevels()?.slice(1) : null);
      } catch (_) {
        // Keep a tappable control even on a device without a drawing context.
        canvas.parentElement.classList.add('hm-no-canvas'); pause(); return;
      }
    }
    if (!frame && !fixed) frame = requestAnimationFrame(t => { frame = 0; paint(t); });
  }
  function refresh() { pause(); paint(performance.now(), true); }
  const observer = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
    for (const e of entries) if (e.target === canvas) {
      visible = e.isIntersecting;
      refresh();
    }
  }) : null;
  function stop() {
    pause(); observer?.disconnect(); canvas?.removeEventListener('contextrestored',restore);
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
      if (mode !== 'listening') micLevel = lastLevel = levelAt = 0;
    }
    clip = recording;
    if (changed || !frame && !drawn) refresh();
  }
  function cue(kind) {
    if (kind !== 'end') beat = performance.now();
    if (kind !== 'boundary' && canvas) Himma.paintVoice();
  }
  function level(value) {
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
  return { mount, stop, update, cue, level };
})();
