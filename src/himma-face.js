/* Original two-tone voice indicator. One frame is pure, with no audio or app access. */
function drawVoiceOrb(canvas,seconds,mode,level,still=false) {
  const ctx=canvas.getContext("2d"), sz=canvas.width;
  const pi=Math.PI, tau=pi*2,cos=Math.cos,sin=Math.sin;
  const t=still ? 0 : seconds, live=mode==='speaking', hearing=mode==='listening', thinking=mode==='thinking', rest=mode==='ready';
  const power=still ? .1 : live ? level : hearing ? .1+.69*level+.08*sin(4*t) : thinking ? .15 : 0;
  ctx.setTransform(sz/320,0,0,sz/320,sz/2,sz/2);
  ctx.clearRect(-161,-161,322,322);ctx.lineCap='round';ctx.lineJoin='round';
  const radial=(x,y,r,stops,dx=x,dy=y)=>{let g=ctx.createRadialGradient(x,y,0,dx,dy,r);for(let [j,c] of stops)g.addColorStop(j,c);return g};
  const circle=(x,y,r,fill)=>{ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=fill;ctx.fill()};
  const arc=(r,a,b,w,color)=>{ctx.beginPath();ctx.arc(0,0,r,a,b);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()};
  const dot=(a,r,w,c)=>circle(cos(a)*r,sin(a)*r,w,c);
  const grad=ctx.createLinearGradient(-100,-60,70,90);
  grad.addColorStop(0,'#009da5');grad.addColorStop(.46,'#0eabd2');grad.addColorStop(1,'#146fec');
  ctx.save();ctx.scale(1,.20);
  circle(0,650,99,radial(0,650,100,[[0,'#2575a042'],[.43,'#335e9e20'],[1,'#31789300']]));
  ctx.restore();
  const size=1+.013*sin(t*1.68)+power*.033;
  ctx.save();ctx.scale(size,size);
  circle(0,0,152,radial(0,0,152,[[.5,'#1884d881'],[.7,'#2aaff572'],[.84,'#36bdff28'],[1,'#52daff00']]));
  for(let r of [120,134]) arc(r,0,tau,.75,r===120?'#ffffffec':'#0b619b50');
  for(let i=0;i<120;i++){
    const a=tau*i/120;
    arc(124+(i%5===0?1:0),a,a+.001,(i%5===0?1.65:1.1),i%5===0?'#236aa58f':'#14689f67');
  }
  let phase=t*.26-.6;
  for(let k=0;k<2;k++){
    const a=phase+k*pi;
    arc(134,a,a+.88,2.2,grad);
    arc(134,a+1.03,a+1.07,2.2,grad);
    dot(a,134,4.5,'#fff');dot(a,134,2.95,k===0?'#0675ce':'#00988d')
  }
  if(hearing||live) {
    const r=140+5*power;
    arc(r,0,tau,1+power*1.9,'rgba(0,137,178,'+(.21+.4*power)+')');
  }
  arc(115.5,0,tau,1.5,'#efffff');
  arc(112,0,tau,1.1,'#0b9bc1aa');
  circle(0,0,110,radial(-30,-38,125,[[0,'#116194'],[.43,'#064b82'],[.72,'#053069'],[.78,'#053b80'],[.86,'#0779ac'],[.92,'#0cb7cb'],[1,'#8cf7f2']],0,0));
  ctx.save();ctx.beginPath();ctx.arc(0,0,109.9,0,tau);ctx.clip();
  ctx.globalCompositeOperation="screen";
  // Layered contours slide around each other. Their height follows the sound.
  for(let k=0;k<3;k++){
    const alpha=t*(.49+.065*k)+k*tau/3;
    const x=98*cos(alpha),y=99*sin(alpha);
    let color=['28a4ff','03f1cd','2f6cfe'][k];
    circle(x,y,102,radial(x,y,102,[[0,'#'+color+'fe'],[.44,'#'+color+'64'],[1,'#'+color+'00']]));
  }
  for(let family=0;family<2;family++){
    ctx.save();ctx.rotate(family===0?-.39-.13*sin(t*.84):.47+.17*cos(t*.73));
    let c=family===0?'94fff1':'4cafff';
    for(let j=0;j<19;j++){
      let q=j/18;
      const a=t*(.93+family*.15)+q*1.5+family*2.8;
      let r=73+q*33;
      ctx.beginPath();
      for(let i=0;i<=100;i++){
        const u=i*tau/100, wave=sin(u*3+a)*(6+power*5)+cos(2*u+a*.82+q)*(10+power*4);
        const xy=r+(wave+sin(4*u+t+q)*3)*(1.23-.5*q);
        const x=(xy+6)*cos(u),y=(xy-7)*sin(u);
        i?ctx.lineTo(x,y):ctx.moveTo(x,y);
      }
      ctx.closePath();ctx.lineWidth=j===11?1.4:.72;
      ctx.strokeStyle='#'+c+(j===11?'b4':j%6===0?'75':'39');ctx.stroke();
    }
    ctx.restore()
  }
  // Clear, stable center with a moving waveform.
  ctx.globalCompositeOperation="source-over";
  circle(0,0,97,radial(0,0,97,[[0,'#002655cc'],[.50,'#012764ae'],[.73,'#012c7144'],[1,'#032b6400']]));
  ctx.restore();
  // Let the sky through the blue glass. The edge highlights and waveform stay solid.
  ctx.save();
  ctx.globalCompositeOperation='destination-out';
  circle(0,0,110,radial(0,0,110,[[0,'#0000002a'],[.39,'#0000002f'],[.68,'#00000043'],[.91,'#00000030'],[1,'#0000001d']]));
  ctx.restore();
  arc(109.4,0,tau,1.2,'#efffffee');
  let start=-.42+t*.26;
  arc(107,start,start+.84,2,'#b7f8ffcc');arc(107,start+pi,start+pi+.93,2.3,'#bdfffba8');
  ctx.restore();
  ctx.save();
  if(thinking){
    for(let i=-1;i<=1;i++){
      let m=still ? .4 : .5+.5*sin(t*5.7-i*1.1);
      circle(i*20,-4*m,4.7+m*1.2,'rgba(255,255,255,'+(.63+.37*m)+')');
    }
  }else{
    let n=live?11:7;
    for(let j=0;j<n;j++){
      let i=j-(n-1)/2,d=Math.abs(i);
      let amp=rest?[39,23,31,12][d]:hearing?[44,29,20,11][d]:9;
      let vari=still?0:sin(t*(rest?2.8:5.9)+1.42*i)
      let length=rest?amp+vari*3.3:hearing?amp*(.75+power+.35*vari):amp+(1-d/6.2)*(66+19*vari)*power;
      if(still&&live)length=[40,29,46,22,15,10][d];
      let w=live?6:7.5,mid=0;
      ctx.beginPath();ctx.moveTo(i*(live?9.7:12),-length/2+mid);ctx.lineTo(i*(live?9.7:12),length/2+mid);
      ctx.lineWidth=w;ctx.strokeStyle=d===((n-1)/2)?'#9ffcfb':'#fff';ctx.stroke();
    }
  }
  ctx.restore();
}

const HimmaFace = (() => {
  'use strict';
  // Timing is derived once from the bundled demo greeting (one level every 33 ms).
  // Other voices give us start, word and end events. Never keep their words or recordings.
  const greeting = [2,4,5,7,8,11,14,24,59,78,85,92,98,100,100,100,100,99,93,88,84,81,80,82,84,86,83,77,73,68,64,60,56,51,45,37,27,18,12,8,6,5,4,6,8,11,30,61,78,82,87,97,99,91,79,91,97,90,78,70,59,50,45,39,31,21,14,10,9,7,6,7,7,8,8,7,6,8,10,10,14,34,57,69,68,54,37,35,69,87,84,74,67,55,38,31,46,53,46,33,22,19,29,33,30,24,17,12,17,35,32,28,29,29,28,25,22,19,14,10,8,7];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => reduced.matches || document.body.classList.contains('still');
  let canvas, clip, frame, visible = true, drawn = 0, beat = 0, micLevel = 0, lastLevel = 0, levelAt = 0;
  function strength(time, mode) {
    if (mode === 'listening') {
      const sensed = time - levelAt < 550;
      lastLevel += ((sensed ? micLevel : .35) - lastLevel) * .55;
      return lastLevel;
    }
    if (mode !== 'speaking') return 0;
    if (clip) return (greeting[Math.round(clip.currentTime * 30)] || 0) / 100;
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
        drawVoiceOrb(canvas,time/1000,mode,strength(time,mode),fixed);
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
