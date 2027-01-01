// The far stars are still. The close light moves with the voice.
function paintStarField(root) {
  if (root.querySelector('.hm-sky-dots')) return;
  const canvas = document.createElement('canvas');
  canvas.className='hm-sky-dots';canvas.setAttribute('aria-hidden','true');
  canvas.width=840;canvas.height=1360;const c=canvas.getContext('2d');
  if (!c) return;
  let seed=16106;
  const u=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const g=()=>u()+u()+u()+u()-2;
  const tones=['#98dfff','#97abff','#87d0ff','#c8edff','#b9beff','#b8ffff'];
  c.scale(2,2);
  for(let i=0;i<1890;i++){
    const dust=i>480,x=420*u(),y=dust?458-x*.71+g()*69:u()*680;
    const r=dust?.09+u()**3*.53:.17+u()**5*.97;
    c.fillStyle=tones[Math.floor(u()*tones.length)];
    c.globalAlpha=(dust?.15+.37*u():.18+.7*u())*(y>45&&y<140?.47:1);
    c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fill();
  }
  for(let [x,y,w] of [[46,147,.69],[284,35,.43],[374,212,.65],[25,392,.63],[356,466,.43],[72,539,.38],[92,43,.42],[290,157,.35],[82,382,.6]]){
    let halo=c.createRadialGradient(x,y,0,x,y,11*w);
    halo.addColorStop(0,'#d9faff');halo.addColorStop(.23,'#70d5ff78');halo.addColorStop(1,'#41c6ff00');
    c.globalAlpha=.9;c.fillStyle=halo;c.fillRect(x-12*w,y-12*w,24*w,24*w);
    c.fillStyle='#e2f5ff'; c.beginPath();c.moveTo(x,y-7*w);c.lineTo(x+.84*w,y-.7*w);c.lineTo(x+5*w,y);
    c.lineTo(x+.84*w,y+.7*w);c.lineTo(x,y+7*w);c.lineTo(x-.84*w,y+.7*w);c.lineTo(x-5*w,y);c.lineTo(x-.84*w,y-.7*w);c.fill();
  }
  root.prepend(canvas);
}

/* The agent and conversation share one Ask page, one composer and one microphone.
   A navigation question lasts only while it is on screen. It is never saved or sent. */
const Himma = (() => {
  const words = {
    en: ['Home', 'Hi, I’m', 'Hi {name}, I’m', 'Himma', 'How can I help you today?', 'I help People of Determination and their families find parking, apply for a card and plan the day.', 'Type', 'Talk to Himma', 'More', 'Hear Himma', 'Say yes or no, or tap a button.', 'What else can I help you with?', 'Set up my profile', 'Show me a demo first', 'More ways I can help', 'Back to Himma'],
    ar: ['الرئيسية', 'مرحباً، أنا', 'مرحباً {name}، أنا', 'همّة', 'كيف أساعدك اليوم؟', 'أساعد أصحاب الهمم وأسرهم في العثور على مواقف السيارات وطلب البطاقة وتنظيم اليوم.', 'كتابة', 'تحدّث مع همّة', 'المزيد', 'استمع إلى همّة', 'قل نعم أو لا، أو اختر أحد الزرّين.', 'كيف يمكنني مساعدتك أيضاً؟', 'إعداد ملفي', 'أرني تجربة أولاً', 'طرق أخرى لمساعدتك', 'العودة إلى همّة'],
    ur: ['ہوم', 'سلام، میں ہوں', 'سلام {name}، میں ہوں', 'ہمّہ', 'آج میں آپ کی کیا مدد کر سکتی ہوں؟', 'میں أصحاب الہمم اور ان کے اہل خانہ کو پارکنگ تلاش کرنے، کارڈ کی درخواست دینے اور دن کا منصوبہ بنانے میں مدد دیتی ہوں۔', 'لکھیں', 'ہمّہ سے بات کریں', 'مزید', 'ہمّہ کو سنیں', 'ہاں یا نہیں کہیں یا بٹن دبائیں۔', 'میں اور کس بات میں مدد کر سکتی ہوں؟', 'میری پروفائل بنائیں', 'پہلے ڈیمو دکھائیں', 'مدد کے مزید طریقے', 'ہمّہ کے پاس واپس جائیں'],
    hi: ['होम', 'नमस्ते, मैं हूँ', 'नमस्ते {name}, मैं हूँ', 'हिम्मा', 'आज मैं आपकी कैसे मदद करूँ?', 'मैं दिव्यांग लोगों और उनके परिवारों को पार्किंग खोजने, कार्ड के लिए आवेदन करने और दिन की योजना बनाने में मदद करती हूँ।', 'लिखें', 'हिम्मा से बोलें', 'और', 'हिम्मा को सुनें', 'हाँ या नहीं बोलें या बटन दबाएँ।', 'मैं और कैसे मदद करूँ?', 'मेरी प्रोफ़ाइल बनाएँ', 'पहले डेमो दिखाएँ', 'मदद के और तरीके', 'हिम्मा पर लौटें'],
    tl: ['Home', 'Kumusta, ako si', 'Kumusta {name}, ako si', 'Himma', 'Ano ang maitutulong ko sa iyo ngayon?', 'Tinutulungan ko ang mga taong may kapansanan at ang kanilang pamilya na maghanap ng paradahan, mag-apply ng card at magplano ng araw.', 'Mag-type', 'Kausapin si Himma', 'Iba pa', 'Pakinggan si Himma', 'Sabihin ang oo o hindi, o pumindot ng button.', 'Ano pa ang maitutulong ko?', 'Gawin ang profile ko', 'Ipakita muna ang demo', 'Iba pang maitutulong ko', 'Bumalik kay Himma'],
    ml: ['ഹോം', 'നമസ്കാരം, ഞാൻ', 'നമസ്കാരം {name}, ഞാൻ', 'ഹിമ്മ', 'ഇന്ന് നിങ്ങളെ എങ്ങനെ സഹായിക്കാം?', 'ഭിന്നശേഷിക്കാർക്കും കുടുംബങ്ങൾക്കും പാർക്കിങ് കണ്ടെത്താനും കാർഡിന് അപേക്ഷിക്കാനും ദിവസം ആസൂത്രണം ചെയ്യാനും ഞാൻ സഹായിക്കും.', 'എഴുതുക', 'ഹിമ്മയോട് പറയൂ', 'കൂടുതൽ', 'ഹിമ്മയെ കേൾക്കൂ', 'അതെ അല്ലെങ്കിൽ ഇല്ല എന്ന് പറയുക, അല്ലെങ്കിൽ ബട്ടൺ അമർത്തുക.', 'മറ്റെന്താണ് സഹായം വേണ്ടത്?', 'എന്റെ പ്രൊഫൈൽ സജ്ജമാക്കുക', 'ആദ്യം ഡെമോ കാണിക്കൂ', 'കൂടുതൽ സഹായങ്ങൾ', 'ഹിമ്മയിലേക്ക് മടങ്ങുക']
  };
  const labels = 'Home Hi Named Name Need About Type Talk More Hear Reply Else Setup Demo Options Return'.split(' ');
  for (const [lang, row] of Object.entries(words)) labels.forEach((key, i) => STR[lang]['hm' + key] = row[i]);
  const shortQuestion = {en:"How can I help you?", ar:"كيف أساعدك؟", ur:"میں آپ کی کیا مدد کر سکتی ہوں؟",
    hi:"मैं आपकी कैसे मदद कर सकती हूँ?", tl:"Ano ang maitutulong ko sa iyo?", ml:"എങ്ങനെ സഹായിക്കാം?"};
  for (const [lang, line] of Object.entries(shortQuestion)) STR[lang].hmNeed = line;
const icons={
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 home:'<path d="M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
 lang:'<circle cx="12" cy="12" r="9.6"/><path d="M2.5 12h19M12 2.5c-5 4-5 15 0 19 5-4 5-15 0-19z"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8a5.5 5.5 0 0 1 0 8M19 5a9.6 9.6 0 0 1 0 14"/>',
 off:'<path d="M2 9h4l5-4v14l-5-4H2zM16 9l6 6m0-6-6 6"/>',
 park:'<path d="M20 10c0 5.5-8 12-8 12S4 15.5 4 10a8 8 0 0 1 16 0Z"/><path d="M10.2 14V6.7h2.3a2.18 2.18 0 0 1 0 4.36h-2.3"/>',
 card:'<rect x="2" y="4.5" width="20" height="15" rx="3"/><circle cx="8.5" cy="10.3" r="1.9"/><path d="M5.3 15.4c.45-2.95 5.95-2.95 6.4 0M15 10h4m-4 4h2.6"/>',
 plan:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7.5 3v4m9-4v4M3 10h18M8.5 15.5l2 2 4.5-4"/>',
 key:'<rect x="1.8" y="5" width="20.4" height="14" rx="3"/><path d="M5.7 9h.08m4 0h.08m4 0h.08m4 0h.08M5.7 12h.08m4 0h.08m4 0h.08m4 0h.08M8.7 15.4h6.6"/>',
 more:'<rect x="3" y="3" width="7" height="7" rx="2.1"/><rect x="14" y="3" width="7" height="7" rx="2.1"/><rect x="3" y="14" width="7" height="7" rx="2.1"/><rect x="14" y="14" width="7" height="7" rx="2.1"/>',
 next:'<path d="m9 5 7 7-7 7"/>',back:'<path d="M20 12H4m7-7-7 7 7 7"/>',yes:'<path d="m4 12 5.4 5.5L20 6.8"/>',no:'<path d="M6 6l12 12M6 18 18 6"/>',
 wave:'<path d="M2 10v4m4-8v12m4-15v18m4-14v10m4-12v14m4-9v4" stroke-width="2.1"/>',
 stop:'<rect x="5.9" y="5.9" width="12.2" height="12.2" rx="2.8" fill="currentColor" stroke="none"/>',
 mic:'<rect x="8.3" y="2" width="7.4" height="13" rx="3.7"/><path d="M4.5 10.5a7.5 7.5 0 0 0 15 0M12 18v4M9 22h6"/>',
 up:'<path d="M12 20V4m-7 7 7-7 7 7"/>',letter:'<rect x="2" y="4.5" width="20" height="15" rx="3"/><path d="m3 6 9 7 9-7"/>',
 sign:'<path d="M12 21S2 15 2 8.5a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3C22 15 12 21 12 21Z"/><path d="M4 12h4l2-4 3 7 2-4h5"/>',
 guide:'<path d="M6 4h14v16H6a2.5 2.5 0 0 1-2.5-2.5v-11A2.5 2.5 0 0 1 6 4ZM4 17c0-1.5 1-2 3-2h13M9 8h7M9 11h5"/>',
 lift:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8.5 15V8l-2.6 2.6M8.5 8l2.6 2.6M15.5 8v7l-2.6-2.6M15.5 15l2.6-2.6"/>',
 chat:'<path d="M4 18a3 3 0 0 1-1-2.2V6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-8l-6 3z"/><path d="M7.5 8h9m-9 5H14"/>'
};
function ico(i,cl=''){return '<svg aria-hidden="true" class="'+cl+'" viewBox="0 0 24 24">'+icons[i]+'</svg>'}
  const speechLabels = {
    en: ['Tap to talk', 'Listening…', 'Thinking…', 'Speaking', 'Tap to stop'],
    ar: ['اضغط للتحدث', 'أستمع…', 'أفكّر…', 'أتحدث', 'اضغط للإيقاف'],
    ur: ['بولنے کے لیے دبائیں', 'سن رہی ہوں…', 'سوچ رہی ہوں…', 'بول رہی ہوں', 'روکنے کے لیے دبائیں'],
    hi: ['बोलने के लिए टैप करें', 'सुन रही हूँ…', 'सोच रही हूँ…', 'बोल रही हूँ', 'रोकने के लिए टैप करें'],
    tl: ['Pindutin para magsalita', 'Nakikinig…', 'Nag-iisip…', 'Nagsasalita', 'Pindutin para ihinto'],
    ml: ['സംസാരിക്കാൻ തൊടൂ', 'കേൾക്കുന്നു…', 'ആലോചിക്കുന്നു…', 'സംസാരിക്കുന്നു', 'നിർത്താൻ തൊടൂ']
  };
  // A single, keyboard-accessible action. Before setup it only reads the introduction.
  const orb = first => `<div class="hm-hero">
    <button type="button" class="hm-voice" ${first ? 'data-act="hm-hear"' : 'id="bigMic" data-act="mic"'}>
      <span class="hm-stage" aria-hidden="true"><canvas width="824" height="824" class="hm-orb"></canvas>${ico('wave','hm-fallback')}</span>
      <span class="hm-state"></span><span class="hm-stop"></span>
    </button>
    <span class="sr hm-announcement" role="status" aria-atomic="true"></span>
  </div>`;
  const locked = () => !!window.Lock?.on;
  const inAsk = () => !!State.get()?.onboarded && UI.tab === 'ask';
  const reduced = () => document.body.classList.contains('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  let returned = false, pending = null, front = true, declined = false, editing = false, oldCount = 0;
  let opening = null, demo = null, watch = null, heard = false;
  const name = () => Pro.first(State.get().user.name || '');
  const greetingText={
    en:["Hey, I’m okay.", "What do you want to do today?", "Hi, how are you?", "Play greeting"],
    ar:["أهلاً، أنا بخير.", "ماذا تريد أن تفعل اليوم؟", "مرحباً، كيف حالك؟", "تشغيل التحية"],
    hi:["नमस्ते, मैं ठीक हूँ।", "आज आप क्या करना चाहते हैं?", "नमस्ते, आप कैसी हैं?", "अभिवादन सुनें"],
    ur:["سلام، میں ٹھیک ہوں۔", "آج آپ کیا کرنا چاہتے ہیں؟", "سلام، آپ کیسی ہیں؟", "سلام سنیں"],
    tl:["Kumusta, ayos lang ako.", "Ano ang gusto mong gawin ngayon?", "Kumusta ka?", "Pakinggan ang pagbati"],
    ml:["ഹായ്, എനിക്ക് സുഖമാണ്.", "ഇന്ന് എന്താണ് ചെയ്യാൻ ആഗ്രഹിക്കുന്നത്?", "ഹായ്, സുഖമാണോ?", "അഭിവാദ്യം കേൾക്കൂ"]
  };
  let greetKind='how', greetHow=false;   // which hello it was: she answers "good morning" with a good morning (smalltalk.js)
  const greetingLine=()=>{ const x=Small.lines(greetKind,greetHow); return [x.slice(0,-1).join(' '), x.at(-1), (greetingText[L()]||greetingText.en)[2]]; };
  let greetingOpen=false, optionsShown=false, greetingSpeaking=false;
  // A complete greeting only. Do not consume "hi" followed by a real task.
  const isHello = text => Small.hello(text);
  function revealOptions() {
    if(!greetingOpen || optionsShown || !inAsk() || !front || pending || locked() || document.hidden ||
      UI.sheetOpen || Board.isOpen() || FS.isOpen() || Chat.waiting() || Msg.live() || Agent.busy) return;
    optionsShown=true;
    render();
  }
  function greet(voice, text) {
    greetKind=Small.hello(text)||'how'; greetHow=Small.hasHow(text);
    const message=greetingLine().slice(0,2).join(' ');
    if(!greetingOpen && !Task.step) Overlays.push('hm');
    Task.clear();
    greetingOpen=true; optionsShown=Quiet.on || !(voice || window.Hands?.on);
    returned=front=true;editing=declined=false;
    $('#askInput').blur();
    render();scrollTo(0,0);
    $('#bigMic').focus({preventScroll:true});
    if(voice && !window.Hands?.on && !Quiet.on) hear();
    return {himma:message};
  }
  function tryGreeting() {
    if(!inAsk()||!front||locked()||pending||greetingOpen||Mic.active||document.hidden||UI.sheetOpen||
        FS.isOpen()||Board.isOpen()||Msg.live()||Chat.waiting()||Agent.busy||Overlays.stack.length) return;
    interrupt();
    return request(greetingLine()[2],true);
  }
  Act['hm-sample']=tryGreeting;

  const greeting = first => {
    const user = !first && name();
    return h(user ? t('hmNamed', { name: user }) : t('hmHi')) + ' <span>' + h(t('hmName')) + '</span>';
  };
  const heroButton = (act, pic, title) => `<button class="hm-round" data-act="${act}" aria-label="${h(title)}" title="${h(title)}">${ico(pic)}</button>`;
  const brand = () => `<div class="hm-brand" dir="ltr">${LOGO}<span class="wm"><img src="${NAME_URI}" alt="Himmapod"></span></div><p class="hm-slogan">${h(t('tagline'))}</p>`;
  function welcome() {
    const first = Onboard.step === 0;
    $('#onboard').classList.toggle('hm-start', first);
    const root = $('#obRoot');
    root.classList.toggle('hm-shell', first);
    if (!first) { interrupt(); HimmaFace.stop(); Welcome.stop(); return; }
    const btn = act => root.querySelector('[data-act="' + act + '"]');
    const setup = btn('ob-next'), sample = btn('ob-demo'), tour = btn('tour-start'), join = btn('ob-join');
    setup.textContent = t('hmSetup'); sample.textContent = t('hmDemo');
    const langs = $$('[data-act=set-lang]', root);
    root.innerHTML = `<div class="hm-line">${brand()}</div>
      <div class="hm-copy">${Welcome.copy()}</div>
      ${orb(true)}${Welcome.html()}<div class="hm-welcome-actions"></div><div class="hm-languages langmore" role="group" aria-label="${h(t('chooseLang'))}"></div><div class="hm-links"></div>`;
    $('.hm-welcome-actions',root).append(setup, sample);
    for (const b of langs) {
      b.lang = b.dataset.v; b.setAttribute('aria-pressed', String(b.lang === L()));
      $('.hm-languages',root).append(b);
    }
    for (const b of [tour, join]) if (b) { b.style.marginTop = ''; $('.hm-links',root).append(b); }
    $('#onboard').scrollTop = 0;
    HimmaFace.mount(root); paint(); Welcome.start();
  }
  function shell() {
    let root = $('#hmAgent');
    if (root) return root;
    root = document.createElement('div'); root.id = 'hmAgent'; root.className = 'hm-shell';
    root.innerHTML = `<div class="hm-copy" aria-live="polite" aria-atomic="true"></div>
      ${orb(false)}
      <button class="hm-sample" type="button" data-act="hm-sample">
        <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.25"/><path fill="currentColor" stroke="none" d="M9.5 7.7v8.6L16.7 12z"/></svg>
        <span></span>
      </button>
      <div class="hm-row"><div class="hm-choices"></div>
      <div class="hm-controls">
        <button data-act="hm-type"><span class="hm-round">${ico('key')}</span><span></span></button>
        <button data-act="hm-more"><span class="hm-round">${ico('more')}</span><span></span></button>
      </div></div>`;
    $('#s-ask').prepend(root);
    $('.hm-hero', root).insertAdjacentHTML('beforeend', heroButton('hm-back','back',t('hmReturn')) + heroButton('hm-sos','sign',t('ezEm')));
    paintStarField(root);
    const backButton = document.createElement('button');
    backButton.className = 'hm-back-circle';
    backButton.dataset.act = 'hm-back';
    backButton.innerHTML = ico('back');
    $('.topbar').prepend(backButton);
    return root;
  }
  function text(node,value) { if (node.textContent !== value) node.textContent = value; }
  function html(node,value) { if (node._hm !== value) { node.innerHTML = value; node._hm = value; } }
  function paint() {
    const ask = inAsk(), playing = !!demo || Speech.speaking || !!Speech.reply;
    const recording = demo && !demo.paused && demo.readyState >= 3 ? demo : null;
    const live = !!recording || Speech.voicing;
    const read = $('#readBtn');
    if (read) {
      const local = ask && front;
      if (local) { html(read, Quiet.inside()); Quiet.mark(read); read.title = t(Quiet.on ? 'qOff' : 'qOn'); $('#hmAgent')?.style.setProperty('--vsw', read.offsetWidth + 'px'); }   // her voice off or on
      else { Quiet.unmark(read); read.setAttribute('aria-label', t('readScreen')); read.removeAttribute('title'); }
      read.classList.toggle('hm-playing', local && playing && !Quiet.on);
      Quiet.chat();
    }
    const button = $(ask ? '#bigMic' : '#obRoot .hm-voice');
    if (!button || locked()) return;
    const hands = window.Hands;
    const now = Turn.now(), mode = recording ? 'speaking' : demo && now === 'ready' ? 'thinking' : now;   // one place decides it (Turn in app.js)
    const [tap, listen, think, speak, stop] = speechLabels[L()] || speechLabels.en;
    const label = {ready:ask ? window.VoiceFirst?.page() ? t('vfBtn') : Mic.again ? t('lwAgain') : tap : t('hmHear'),listening:listen,thinking:think,speaking:speak}[mode];
    const busy = mode !== 'ready', canStop = !!(Mic.active || hands?.on || playing || live);
    const icon = mode === 'speaking' || !ask && !busy ? ico('sound') :
      mode === 'listening' || mode === 'thinking' ? '<i aria-hidden="true"></i>' : ico('mic');
    const cut = mode === 'speaking' && !!(Talk.on || hands?.on);   // in a longer talk a tap lets the person speak
    const accessible = canStop ? label + ' · ' + (cut ? tap : stop) : label;
    if (button.dataset.mode !== mode) button.dataset.mode = mode;
    if (button.getAttribute('aria-label') !== accessible) button.setAttribute('aria-label',accessible);
    button.setAttribute('aria-disabled', String(busy && !canStop));
    html($('.hm-state',button), icon + '<span>' + h(label) + '</span>');
    text($('.hm-stop',button),canStop ? cut ? tap : stop : '');
    text($('.hm-announcement',button.parentElement), busy && mode !== 'listening' ? label : '');   // while she listens the screen reader stays quiet: the sound says it
    HimmaFace.update(mode,recording);
  }
  // Keep due reminders in the page flow. The plan and overlay screens still
  // use their usual floating card. Never suppress the alert or its buttons.
  function positionReminder() {
    const card = Pro.el, copy = $('#hmAgent .hm-copy');
    if (!card) return;
    if (copy && front && inAsk() && !locked() && !Pro.blocked() && !card.classList.contains('over')) {
      if (card.parentElement !== copy.parentElement) copy.before(card);
    } else if (card.parentElement !== document.body) document.body.appendChild(card);
  }
  const showReminder = Pro.show;
  Pro.show = function() {
    const result = showReminder.apply(this, arguments);
    positionReminder();
    return result;
  };
  // Reuse the existing read button next to the current question, with one focus target.
  let screenIcon = null;
  function placeReader(byQuestion) {
    const read = $('#readBtn');
    if (byQuestion) {
      if (!screenIcon) screenIcon = read.innerHTML;
      if (!read.classList.contains('hm-listen')) {
        read.classList.add('hm-listen');
        $('#hmAgent .hm-hero').append(read);
      }
    } else if (read.classList.contains('hm-listen')) {
      read.classList.remove('hm-listen','hm-playing','muted'); read.removeAttribute('aria-pressed');
      read.innerHTML = screenIcon; read._hm = null;
      $('span',read).textContent = t('listen');
      read.setAttribute('aria-label', t('readScreen')); read.removeAttribute('title');
      $('#langBtn').before(read);
    }
  }
  // The single More button follows the user from the greeting to the chat header.
  function placeMore(onTop) {
    const button = $('[data-act=hm-more]');
    if (!button) return;
    const target = $(onTop ? '.topbar' : '#hmAgent .hm-controls');
    if (button.parentElement !== target) target.append(button);
    html(button.firstElementChild,ico(onTop ? 'menu' : 'more'));
    text(button.lastElementChild,t('hmMore'));
  }
  // Keep decisions and message reviews intact. Only group optional AI suggestions.
  function arrangeReplies() {
    const group = $('#chat .msg:last-child > .choices');
    if (!group || group.dataset.arranged) return;
    group.dataset.arranged = '1';
    const bubble = group.parentElement, msg = State.get().chat.slice(-1)[0];
    bubble.append(group);
    const options = $$('.choice',group);
    const decision = options.some(b => {
      const label = b.dataset.text;
      return HimmaActions.reply(label) || [t('yes'), t('no'), t('cancel')].some(w =>
        w && label.toLowerCase().startsWith(w.toLowerCase()));
    });
    if (options.length === 2 && options.every(b => b.dataset.text.length <= 13)) {
      group.classList.add('hm-pair');
    } else if (options.length > 2 && msg?.ai && !decision && !msg.local &&
               !msg.asks?.length && !msg.drafts?.length && !Msg.live() && !Chat.waiting()) {
      const fold = document.createElement('details'), title = document.createElement('summary');
      title.textContent = t('hmMore');
      fold.append(title,...options.slice(1)); group.append(fold);
      fold.addEventListener('toggle', () => {
        if (fold.open) fold.scrollIntoView({block:'nearest',behavior:'instant'});
      });
    }
  }
  function render() {
    const root = shell(), st = State.get(), count = st.chat.length;
    if (locked()) { HimmaFace.stop(); return; }
    if (!returned && (count !== oldCount || Agent.busy || Msg.live() || Chat.waiting())) {
      clear(); editing = false; front = !count && !Agent.busy;
    }
    oldCount = count;
    if (Tour.isOpen()) front = false;
    document.body.classList.toggle('hm-front',front);
    document.body.classList.toggle('hm-chat', !front && !Tour.isOpen());
    document.body.classList.toggle('hm-writing',editing);
    foldChat();
    const task = front && !pending && !greetingOpen ? Task.step : '';
    root.classList.toggle('hm-task',!!task); root.dataset.step = task;
    root.classList.toggle('hm-prompt',!!pending);
    root.classList.toggle('hm-replying',greetingOpen);
    root.classList.toggle('hm-suggestions',greetingOpen && optionsShown);
    const sample=$('.hm-sample',root);
    sample.hidden=true;   // the greeting still works when it is said; the page itself stays simple
    const lines=greetingLine();
    text($('span',sample),'“'+lines[2]+'”');
    sample.setAttribute('aria-label',lines[3]+' · '+lines[2]);
    const home = $('.topbar [data-act=hm-home]');
    html(home, ico('home') + '<span>' + h(t('hmHome')) + '</span>');
    $('#langBtn').textContent = L() === 'ar' ? 'EN' : 'عربي';
    const back = $('[data-act=hm-back]',root), sos = $('[data-act=hm-sos]',root);
    back.hidden = front && !pending && !declined && !task;
    sos.hidden = true;
    for (const [b,k] of [[back,'hmReturn'],[sos,'ezEm']]) {
      b.setAttribute('aria-label',t(k)); b.title = t(k);
    }
    const q = pending?.prompt;
    const active = Mission.active();
    let job = $('#hmJob');
    if (active && !q && front && !task) {
      if (!job) { job = document.createElement('button'); job.id = 'hmJob'; job.dataset.act = 'ms-open'; $('.hm-row',root).before(job); }
      job.dataset.id = active.id; text(job, t(active.status === 'waiting' ? 'msWaiting' : 'msWorking', { n: active.trail.length + 1 }));
    } else job?.remove();
    $('.hm-back-circle').setAttribute('aria-label',t('hmReturn'));
    const copy = $('.hm-copy',root);
    html(copy, q ? `<h1>${h(q.title)}</h1><p>${h(q.question)}</p>` :
      task ? Task.head() : greetingOpen || declined ? `<h1>${h(greetingOpen ? lines[0] : t('hmElse'))}</h1>` : `<h1>${h(t('gtT'))}</h1><p>${h(t('gtS'))}</p>`);
    let view = $('#gtView',root);
    if (!view) { view = document.createElement('div'); view.id = 'gtView'; $('.hm-row',root).before(view); }
    view.hidden = !task; if (task) Task.paint(view); else { view.innerHTML = ''; view._gt = null; }
    const opts = $('.hm-choices',root);
    const row = (key,caption) => `<button data-act="hm-select" data-key="${key}">${ico(key)}<span>${h(t(caption))}</span>${ico('next','hm-end')}</button>`;
    const answer = key => `<button data-act="hm-${key}">${ico(key)}<span>${h(t(key))}</span></button>`;
    if(greetingOpen && optionsShown) {
      opts.setAttribute('role','group');
      opts.setAttribute('aria-labelledby','hmSuggestionTitle');
      html(opts,`<div class="hm-ask-head"><h2 aria-live="polite" id="hmSuggestionTitle">${h(lines[1])}</h2>
        <button type="button" data-act="hm-close-menu" aria-label="${h(t('close'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div>`
        +row('plan','ezPlan')+row('park','haFindParking')+row('card','haHelpCard'));
    } else {
      opts.removeAttribute('role'); opts.removeAttribute('aria-labelledby');
      html(opts,q ? answer('yes') + answer('no') + '<small>' + h(t('hmReply')) + '</small>' : task ? '' : `<button class="gtsee" data-act="gt-list"><span>${h(t('gtSee'))}</span></button>`);
    }
    text($('[data-act=hm-type]',root).lastElementChild,t('hmType'));
    placeMore(!front && !Tour.isOpen());
    arrangeReplies();
    placeReader(front);
    positionReminder();
    HimmaFace.mount(root); paint();
    measureAsk();
    Overlays.ask();
  }
  function stopAudio() {
    if (opening) { opening.pause(); opening = null; }
    if (demo) { demo.ontimeupdate = demo.onplaying = demo.onpause = demo.onwaiting = demo.onended = demo.onerror = null; demo.pause(); demo = null; paint(); }
  }
  function hear() {
    if (locked()) return;
    if (demo || Speech.speaking || Speech.reply || Mic.active || window.Hands?.on) { interrupt(); revealOptions(); return; }
    const first = !State.get().onboarded;
    const plain = !first && front && !pending && !declined && !greetingOpen;
    const message = greetingOpen ? greetingLine().slice(0,2).join(' ') : plain ? Task.step ? Task.say() : t('gtT') + ' ' + t('gtS') : first ? t('hmAbout') : $('#hmAgent .hm-copy')?.innerText;
    if (!message) return;
    {
      Speech.himma(message);
      if (!pending && !Task.step) playIntro();
    }
  }
  function playIntro() {
    if (heard || Intro.played || reduced() || State.get().settings.speakOut === false) return;   // not after the opening video
    heard = true; opening = new Audio('@@himma-intro.mp3@@'); opening.volume = .21;
    opening.play().catch(() => {});
  }
  function clear(fromPop) {
    if ((pending || greetingOpen || Task.step) && !fromPop) Overlays.drop('hm');
    Task.clear();
    greetingOpen=optionsShown=greetingSpeaking=false;
    pending = null; declined = false;
  }
  function interrupt(more) {
    if (!more) Talk.end();
    if (window.Hands?.on) window.Hands.stop();
    else if (Mic.active && Mic.rec) {
      Mic.rec.onresult = null;
      try { Mic.rec.abort(); } catch (_) {}
      Mic.active = false;
    }
    if (demo || opening || Speech.speaking || Speech.reply || Agent.busy) Speech.stop();   // while she thinks too: that answer is not said later
    paint();
  }
  // The bottom bar can grow with the font, translated labels and the safe area.
  // Include it in the same clearance as the message box for replies and hands-free controls.
  function measureAsk() {
    const tabs = $('.tabbar'), bar = $('#composer'), head = $('.topbar');
    const bottom = matchMedia('(max-width:899px)').matches ? tabs.offsetHeight : 0;
    document.body.style.setProperty('--hm-tabs', bottom + 'px');
    document.body.style.setProperty('--hm-dock', bottom + bar.offsetHeight + 'px');
    document.body.style.setProperty('--hm-nav', head.offsetHeight + 'px');
  }
  if (typeof ResizeObserver !== 'undefined') {
    const size = new ResizeObserver(measureAsk);
    for (const selector of ['.tabbar', '#composer', '.topbar']) size.observe($(selector));
  }
  window.addEventListener('resize', measureAsk);
  // Align the newest reply with the top of the composer, excluding the footer.
  // Short conversations keep the question and the start of the answer visible.
  function revealReply() {
    if (!inAsk() || front || UI.sheetOpen || locked()) return;
    const last = $('#chat .msg:last-child');
    let rise = 0; if (last) { const m = getComputedStyle(last).transform; if (m && m !== 'none') rise = new DOMMatrixReadOnly(m).m42; }   // it is still coming up: where it will stand
    const bottom = last ? scrollY + last.getBoundingClientRect().bottom - rise : 0;
    const bar = $('#composer');
    const hands = $('#handsBar');
    const dock = Stage.small ? Stage.top : hands?.offsetHeight ? hands.getBoundingClientRect().top :
      (getComputedStyle(bar).position === 'static' ? $('.inner', bar) : bar).getBoundingClientRect().top;
    // Start a long answer below the fixed voice control. Keep a short answer in full view.
    const head = $('#hmAgent');
    const top = $('.topbar').getBoundingClientRect().bottom +
      (getComputedStyle(head).position === 'sticky' ? head.offsetHeight : 0);
    const firstLine = last ? scrollY + last.getBoundingClientRect().top - rise - top - 6 : 0;
    scrollTo(0, Math.max(0, Math.ceil(Math.min(bottom - dock + 16, firstLine))));
  }
  window.addEventListener('resize', () => {
    if (document.activeElement === $('#askInput')) requestAnimationFrame(revealReply);
  });
  function back(fromPop = false) {
    if (!inAsk() || locked() || (!pending && !greetingOpen && !editing && !declined && !Task.step && front)) return false;
    if (front && !pending && Task.step && Task.up()) { interrupt(); if (fromPop) Overlays.push('hm'); render(); scrollTo(0,0); return true; }
    interrupt(); clear(fromPop); returned = front = true; editing = false;
    $('#askInput').blur(); render(); scrollTo(0,0);
    $('#bigMic').focus({preventScroll:true}); return true;
  }
  function select(key, speak) {
    if (locked() || !inAsk() || UI.sheetOpen) return;
    returned = false;
    if (Chat.waiting() || Msg.live() || Agent.busy) {
      front = false; render(); revealReply(); return;
    }
    const prompt = HimmaActions.describe(key);
    if (!prompt) return;
    if (!pending && !greetingOpen && !Task.step) Overlays.push('hm');
    Task.clear(); greetingOpen=optionsShown=greetingSpeaking=false;
    pending = {key, prompt}; front = true; editing = declined = false;
    $('#askInput').blur(); render(); scrollTo(0,0);
    const copy = $('#hmAgent .hm-copy');
    copy.tabIndex = -1; copy.focus({preventScroll:true});
    const message = prompt.title + ' ' + prompt.question;
    if (speak && !window.Hands?.on && !Quiet.on) Speech.himma(message);
    return { himma: message };
  }
  function offerPage(key, voice) {
    if (document.hidden || FS.isOpen() || Board.isOpen() || pending || Mic.active || Overlays.stack.length) return;
    return select(key, voice);
  }
  function decide(yes, voice) {
    if (!pending || locked() || !inAsk() || UI.sheetOpen) return;
    const key = pending.key;
    clear(); editing = false; front = true; declined = !yes;
    if (yes || !window.Hands?.on) interrupt();
    render(); scrollTo(0,0);
    if (yes) {
      if (!HimmaActions.accept(key)) UI.toast(t('sfOld'));
    } else {
      $('#bigMic').focus({preventScroll:true});
      if (voice && !window.Hands?.on && !Quiet.on) Speech.himma(t('hmElse'));
    }
    return { himma: t('hmElse') };
  }
  function request(value, voice) {
    if (!inAsk() || locked() || Msg.live() || Chat.waiting() || Agent.busy || UI.sheetOpen) return;
    Easy.typed();
    const reply = pending && HimmaActions.reply(value);
    if (reply) return decide(reply === 'yes',voice);
    const last = State.get().chat.slice(-1)[0];
    if (last?.ai && P2.arr(last.choices).includes(value)) { clear(); return; }
    const task = !pending && !document.hidden && Task.hear(value,voice);   // a task to do, or the answer to its question
    if (task) return task;
    if (!pending && !document.hidden && !Board.isOpen() && !FS.isOpen() &&
        !Tour.isOpen() && !Overlays.stack.some(o=>o!=='hm') && isHello(value)) return greet(voice, value);
    // A spoken hello on the main circle uses the greeting already on screen.
    // Keep names out of history. Never intercept a decision or a longer request.
    if (front && !pending && !declined && (voice || window.Hands?.on)) {
      const hello = String(value).toLowerCase().replace(/[.,!?،؟।]+/gu,' ').trim().replace(/\s+/g,' ');
      if (/^(?:(?:hi|hello|hey) him+ah?|(?:مرحبا|مرحباً|أهلا|أهلاً) (?:يا )?همّ?ة|سلام ہمّ?ہ|नमस्ते हिम्मा|kumusta himma|നമസ്കാരം ഹിമ്മ)$/u.test(hello)) {
        const message = $('#hmAgent .hm-copy')?.innerText;
        if (message) {
          if (!window.Hands?.on && !Quiet.on) hear();
          return {himma:message};
        }
      }
    }
    let key = HimmaActions.match(value);
    if (['park','offers'].includes(key) && !front && last && Agent.status === 'online' && State.get().settings.aiConsent) key = '';   // in a talk, "where is the parking?" is about the place they speak of
    if (key === 'emergency') { Act['hm-sos'](); return { himma: t('rEmergency') }; }
    if (key) return select(key,voice);
    clear(); front = editing = false;
  }
  function more() {
    interrupt(); clear(); render();
    const tools = [['ms-new','ezJob'], ['read-letter','ezLetter'], ['ez-msg','ezMsg']];
    if (front) tools.unshift(['open-ecard','ezEm'],['lang-toggle',null]);
    if (!front) {
      tools.unshift(['hm-back','hmReturn'], ['open-ecard','ezEm']);
      tools.push(['read-screen','qName'], ['lang-toggle',null]);
      if (State.get().chat.length && !Agent.busy && !Chat.waiting() && !Msg.live()) tools.push(['chat-clear','clearChat']);
    }
    const actions = [['offers','ofT'],['board','tBoard'],['help','hcT']];   // not the pages of the bar below: they are always in sight
    const rows = (list,act) => list.map(([key,label]) =>
      `<button class="ezrow" data-act="${act}" data-key="${key}"><span class="ezt"><b>${h(label ? t(label) : L() === 'ar' ? 'English' : 'العربية')}</b></span>${ICON.chev}</button>`).join('');
    UI.sheet(t('hmOptions'), '<div class="ezlist in">' + rows(tools,'hm-tool') + rows(actions,'hm-pick') + '</div>', [{label:t('close')}]);
  }
  Act['hm-tool'] = b => {
    if (!inAsk() || locked() || !UI.sheetOpen) return;
    const key = b.dataset.key;
    if (!['hm-back','open-ecard','ms-new','read-letter','ez-msg','read-screen','lang-toggle','chat-clear'].includes(key)) return;
    if (key === 'chat-clear' && (Agent.busy || Chat.waiting() || Msg.live())) return;
    UI.closeSheet(); Act[key]();
    if (key==='lang-toggle' && front) requestAnimationFrame(() => { if(inAsk() && front) scrollTo(0,0); });
  };
  Act['hm-hear'] = hear;
  Act['hm-home'] = () => {
    if (locked()) return;
    UI.day = todayKey(); UI.go('today');
    const day = $('#s-today'); day.tabIndex = -1; day.focus({preventScroll:true});
  };
  Act['hm-back'] = () => back();
  Act['hm-close-menu'] = () => { if(greetingOpen)back(); };
  Act['hm-sos'] = () => { interrupt(); clear(); ECard.open(); };
  Act['hm-type'] = () => {
    interrupt(); if(greetingOpen || Task.step)clear(); returned = false; editing = true; front = false;
    render(); $('#askInput').focus({preventScroll:true});
    revealReply();
  };
  // Someone can also scroll down to type directly without tapping Type.
  $('#askInput').addEventListener('focus', () => {
    if (inAsk() && front && !locked() && !UI.sheetOpen) Act['hm-type']();
    else if (inAsk() && (Mic.active || window.Hands?.on)) { interrupt(); Cue.play('stop'); }   // a tap in the text box: she stops listening, the person types
  });
  Act['hm-more'] = more;
  Act['hm-pick'] = b => { UI.closeSheet(); select(b.dataset.key, false); };
  Act['hm-select'] = b => { interrupt(); select(b.dataset.key, State.get().settings.speakOut !== false); };
  Act['hm-yes'] = () => decide(true,false);
  Act['hm-no'] = () => { interrupt(); decide(false,false); };
  const readPage = Act['read-screen'];
  Act['read-screen'] = () => { if (inAsk()) { interrupt(); Quiet.toggle(); paint(); } else readPage(); };   // on the Ask page: her voice off or on
  const go = UI.go;
  UI.go = function(tab) {
    if (inAsk()) interrupt();
    returned = false;
    if (tab !== 'ask') {
      placeReader(false); placeMore(false);
      if (inAsk()) $('#askInput').blur();
      if (Pro.el && Pro.el.parentElement !== document.body) document.body.appendChild(Pro.el);
      document.body.classList.remove('hm-front','hm-writing','hm-chat'); inFront = false;
      $('#langBtn').textContent = L() === 'ar' ? 'EN' : 'ع';
      HimmaFace.stop();
    }
    clear(); editing = false; front = true; oldCount = State.get().chat.length;
    const result = go.apply(this,arguments);
    if (tab !== 'ask') Overlays.ask();
    return result;
  };
  const send = Act.send;
  Act.send = function() {
    const s = $('#askInput').value.trim();
    if (s) returned = false;
    if (s && (Chat.isEmergency(s) || Lost.heard(s) || Msg.live() || Chat.waiting())) clear();
    if (s && (demo || opening)) stopAudio();
    return send.apply(this,arguments);
  };
  const paintSpeech = Speech.paint, stopSpeech = Speech.stop;
  Speech.paint = function() {
    paintSpeech.apply(this,arguments); paint();
    // Native and browser speech both signal completion, errors and Stop here.
    if (!greetingOpen || optionsShown || demo) return;
    if (this.speaking) greetingSpeaking = true;
    else if (greetingSpeaking) {
      greetingSpeaking = false;
      revealOptions();
    }
  };
  Speech.stop = function() { stopAudio(); return stopSpeech.apply(this,arguments); };
  const mic = Act.mic;
  Act.mic = function(el) {
    if (el && Natural.mayAsk()) { interrupt(); Natural.offer().then(() => { if (inAsk() && !UI.sheetOpen) Act.mic(el); }); return; }
    if (el?.id === 'bigMic' && (demo || Speech.speaking || Speech.reply || window.Hands?.on)) {
      // In a longer talk, a tap on the ball while she speaks means "let me talk". The Stop button at the top ends the talk.
      if (window.Hands?.on && Speech.speaking && !demo) { window.Hands.cutIn(); return; }
      const more = Talk.on && (demo || Speech.speaking);
      interrupt(more); revealOptions(); if (more) Talk.again(120); return;
    }
    if (el?.id === 'bigMic' && (Agent.busy || Task.busy()) && !Mic.active) return;
    if (demo || opening || ((Speech.speaking || Speech.reply) && !window.Hands?.on)) Speech.stop();
    mic(el); paint();
    clearInterval(watch);
    if (!window.Hands && Mic.active) watch = setInterval(() => {
      paint();
      if (!Mic.active && !window.Hands?.on) clearInterval(watch);
    }, 180);
  };
  if (window.Hands) {
    const nativePaint = window.Hands.paint;
    window.Hands.paint = function() {
      nativePaint.apply(this,arguments);
      if (this.on && (demo || opening)) stopAudio();
      paint();
    };
  }
  const talking = Pro.talking;
  Pro.talking = function() { return !!demo || talking.apply(this,arguments); };
  const setLang = Act['set-lang'];
  Act['set-lang'] = function(el) { clear(); interrupt(); return setLang(el); };
  if (window.Lock) {
    const setLock = window.Lock.set;
    window.Lock.set = function(on) {
      if (on) { clear(); stopAudio(); HimmaFace.stop(); }
      $('#app').inert = !!on;
      return setLock.apply(this,arguments);
    };
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if(greetingOpen) { interrupt();clear();if(inAsk())render(); } else stopAudio(); paint(); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && inAsk() && !UI.sheetOpen && !Overlays.stack.some(x=>x !== 'hm') &&
        !Tour.isOpen() && !$('#ecard.show') && !locked() && back()) e.preventDefault();
  }, true);
  /** shows a view of "Give me a task" on this page ('' = back to the first page) */
  function task(step, id = '') {
    if (locked()) return;
    if (UI.tab !== 'ask') UI.go('ask');
    if (!step) { if (Task.step) { interrupt(); clear(); returned = front = true; editing = false; render(); scrollTo(0,0); $('#bigMic').focus({preventScroll:true}); } return; }
    if (step === 'work' || step === 'found' || step === 'read') { if (Speech.speaking || demo) interrupt(true); } else interrupt();   // a spoken task goes on as a talk
    if (!pending && !greetingOpen && !Task.step) Overlays.push('hm');
    greetingOpen=optionsShown=greetingSpeaking=declined=editing=false; pending = null;
    if (['list','letter','work'].includes(step)) { Task.run++; Task.drop(); }
    returned = front = true; Task.step = step; Task.id = id;
    $('#askInput').blur(); render(); scrollTo(0,0);
    const copy = $('#hmAgent .hm-copy'); copy.tabIndex = -1; copy.focus({preventScroll:true});
  }
  /** from the first page or a task to the talk, for an answer that himma.js does not give itself */
  function leave() { clear(); returned = front = editing = false; }
  return {welcome, task, leave, paintVoice:paint, offerPage, render, back, request, revealReply, get pending(){return pending;}, get front(){return front;}};
})();

/* one sky with stars behind every page (night.css shows it) */
{ const sky = document.createElement('div'); sky.id = 'sky'; sky.setAttribute('aria-hidden', 'true'); document.body.prepend(sky); paintStarField(sky); }

/* Earlier messages stay out of sight. A new talk starts clean, and one button shows or hides the old ones. Nothing is deleted.
   A question that still waits for a yes or a no is never hidden. */
[['en', 'Show earlier chat', 'Hide earlier chat'], ['ar', 'عرض المحادثة السابقة', 'إخفاء المحادثة السابقة'], ['ur', 'پچھلی گفتگو دکھائیں', 'پچھلی گفتگو چھپائیں'], ['hi', 'पिछली बातचीत दिखाएँ', 'पिछली बातचीत छिपाएँ'], ['tl', 'Ipakita ang lumang usapan', 'Itago ang lumang usapan'], ['ml', 'പഴയ സംഭാഷണം കാണിക്കുക', 'പഴയ സംഭാഷണം മറയ്ക്കുക']].forEach(([l, a, b]) => Object.assign(STR[l], { ocShow: a, ocHide: b }));
let chatMark = null, inFront = false;   // the mark is set when the page with the big heart opens, never while it is open: a new answer there must stay visible
function foldChat() {
  const box = $('#chat'), chat = State.get()?.chat; if (!box || !chat) return;
  const front = UI.tab === 'ask' && document.body.classList.contains('hm-front'); if (front && !inFront) chatMark = chat[chat.length - 1] || null; inFront = front;
  let cut = chatMark ? chat.lastIndexOf(chatMark) : -1; if (cut === chat.length - 1 && cut >= 0 && (Chat.waiting() || Msg.live())) cut--;
  const rows = [...box.children].filter(e => e.classList.contains('msg') && e.getAttribute('role') !== 'status'), base = chat.length - rows.length, show = State.get().settings.showChat === true; let old = 0;
  rows.forEach((e, i) => { const past = base + i <= cut; if (past) old++; e.hidden = past && !show; });
  let b = $('#oldChat'); if (!old) { b?.remove(); return; }
  if (!b) { b = document.createElement('button'); b.id = 'oldChat'; b.dataset.act = 'old-chat'; }
  if (b.parentElement !== box) rows[0].before(b);
  b.setAttribute('aria-expanded', show); b.innerHTML = `<span>${h(t(show ? 'ocHide' : 'ocShow'))}</span>${ICON.chev}`;
}
Act['old-chat'] = () => { const S = State.get().settings; S.showChat = S.showChat !== true; State.save(); foldChat(); };
{ const r = UI.renderAsk; UI.renderAsk = function () { r.apply(this, arguments); foldChat(); }; }

/* ---------- A soft sound and a short vibration: Himma felt the tap, she listens, she stopped listening ---------- */
[['en', 'Sound and vibration for the microphone', 'A soft sound when you tap and when Himma starts to listen'], ['ar', 'صوت واهتزاز للميكروفون', 'صوت خفيف عند اللمس وعندما تبدأ همّة الاستماع'], ['ur', 'مائیکروفون کے لیے آواز اور وائبریشن', 'چھونے پر اور جب ہمہ سننا شروع کرے تو ہلکی آواز'], ['hi', 'माइक्रोफ़ोन के लिए आवाज़ और कंपन', 'छूने पर और जब हिम्मा सुनना शुरू करे तो हल्की आवाज़'], ['tl', 'Tunog at vibrate para sa mikropono', 'Mahinang tunog kapag pinindot mo at kapag nakikinig na si Himma'], ['ml', 'മൈക്രോഫോണിന് ശബ്ദവും വൈബ്രേഷനും', 'തൊടുമ്പോഴും ഹിമ്മ കേൾക്കാൻ തുടങ്ങുമ്പോഴും ചെറിയ ശബ്ദം']].forEach(([l, a, b]) => Object.assign(STR[l], { cueSet: a, cueNote: b }));
const Cue = {
  ac: null, n: 0, last: '',
  on() { return State.get()?.settings.micCue !== false; },
  /** Ask was opened: one soft sound, "I am here". Never over her voice, a talk or another sound. */
  hello() {
    if (!InApp && navigator.userActivation && !navigator.userActivation.hasBeenActive) return;   // a browser allows no sound before the first tap
    clearTimeout(this.wait); const n = this.n;
    this.wait = setTimeout(() => { if (UI.tab === 'ask' && Himma.front && !Task.step && this.n === n && State.get()?.onboarded && !Speech.speaking && !Mic.active && !window.Hands?.on && !Agent.busy && !UI.sheetOpen && !document.hidden && !(window.Lock && Lock.on) && !Tour.isOpen()) this.play('listen'); }, 260);
  },
  play(kind) {
    if (!this.on()) return; this.n++; this.last = kind;
    buzz(kind === 'listen' ? [35, 50, 35] : kind === 'stop' ? 45 : 25);
    // [note, start, length, loudness]: up = "I listen", down = "I stopped", one tick = "I felt your tap"
    const notes = { listen: [[659.3, 0, .09, .07], [987.8, .06, .15, .08]], stop: [[784, 0, .08, .06], [523.3, .055, .12, .06]], tap: [[1175, 0, .04, .06]] }[kind];
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; const ac = this.ac || (this.ac = new AC()); if (ac.state === 'suspended') ac.resume().catch(() => {});
      notes.forEach(([f, at, len, loud]) => [[1, 1], [2, .22]].forEach(([k, part]) => {
        const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + at; o.type = 'sine'; o.frequency.value = f * k;
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(loud * part, t0 + .012); g.gain.exponentialRampToValueAtTime(.0001, t0 + len);
        o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + len + .02);
      }));
    } catch (_) { }
  }
};
{
  const listen = Mic.listen; Mic.listen = function () { const was = this.active, r = listen.apply(this, arguments); if (!was && this.active) this.opening(); else if (was && !this.active) Cue.play('stop'); return r; };
  // Every tap on the heart or the microphone answers at once, also when it only stops her voice or she is still thinking.
  const tap = Act.mic; Act.mic = function (el) { const n = Cue.n, was = Mic.active, r = tap.apply(this, arguments); if (el && Cue.n === n) { if (Mic.active && Mic.open === false) { if (Cue.on()) buzz(25); } else Cue.play(was && !Mic.active ? 'stop' : 'tap'); } return r; };   // the microphone is just opening: felt at once, the sound comes when it is open
}
Act['tog-cue'] = el => { const S = State.get().settings; S.micCue = S.micCue === false; State.save(); el.classList.toggle('on', S.micCue); el.setAttribute('aria-checked', S.micCue); if (S.micCue) Cue.play('listen'); };
Act['mic-wait'] = el => { State.get().settings.micWait = +el.dataset.v; State.save(); $$('[data-act=mic-wait]').forEach(b => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); };
function waitRow() { const d = document.createElement('div'), v = Wait.ms / 1000; d.className = 'waitrow'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', t('wtT')); d.innerHTML = `<b>${h(t('wtT'))}</b><span>${h(t('wtS'))}</span><div class="seg">${[10, 15, 30].map(n => `<button type="button" class="${n === v ? 'on' : ''}" aria-pressed="${n === v}" data-act="mic-wait" data-v="${n}">${h(t('wtN', { n }))}</button>`).join('')}</div>`; return d; }
/* how long it must be quiet before she answers: for people who speak slowly or need time to find a word */
Object.entries({
  en: ['When I stop talking, wait', 'Himma never answers while she still hears a voice. Choose more time if you speak slowly.', '{n} seconds'],
  ar: ['عندما أتوقف عن الكلام، انتظري', 'لا تجيب همّة ما دامت تسمع صوتاً. اختر وقتاً أطول إذا كنت تتكلم ببطء.', '{n} ثوانٍ'],
  ur: ['جب میں بولنا بند کروں تو رکیں', 'جب تک آواز آ رہی ہو ہمّہ جواب نہیں دیتی۔ آہستہ بولتے ہیں تو زیادہ وقت چنیں۔', '{n} سیکنڈ'],
  hi: ['मेरे रुकने के बाद इंतज़ार करें', 'जब तक आवाज़ आ रही हो, हिम्मा जवाब नहीं देती। धीरे बोलते हैं तो ज़्यादा समय चुनें।', '{n} सेकंड'],
  tl: ['Kapag tumigil akong magsalita, maghintay', 'Hindi sasagot si Himma habang may naririnig pa siyang boses. Pumili ng mas mahaba kung mabagal kang magsalita.', '{n} segundo'],
  ml: ['ഞാൻ നിർത്തിയാൽ കാത്തിരിക്കൂ', 'ശബ്ദം കേൾക്കുന്നിടത്തോളം ഹിമ്മ മറുപടി പറയില്ല. പതുക്കെ സംസാരിക്കുന്നെങ്കിൽ കൂടുതൽ സമയം തിരഞ്ഞെടുക്കൂ.', '{n} സെക്കൻഡ്'],
}).forEach(([l, x]) => Object.assign(STR[l], { wpT: x[0], wpS: x[1], wpN: x[2] }));
Object.assign(STR.en, { wpQuick: 'Quick' });
Act['mic-pause'] = el => { Object.assign(State.get().settings, { micPause: +el.dataset.v, micPauseV: 2 }); State.save(); $$('[data-act=mic-pause]').forEach(b => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); };
function pauseRow() { const d = document.createElement('div'), v = Wait.PAUSE / 1000; d.className = 'waitrow pauserow'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', t('wpT')); d.innerHTML = `<b>${h(t('wpT'))}</b><span>${h(t('wpS'))}</span><div class="seg">${[1, 3, 5, 8].map(n => `<button type="button" class="${n === v ? 'on' : ''}" aria-pressed="${n === v}" data-act="mic-pause" data-v="${n}">${h(n === 1 ? t('wpQuick') : t('wpN', { n }))}</button>`).join('')}</div>`; return d; }
Object.assign(STR.en, { alT: 'Listen when I tap Ask', alS: 'One tap on Ask in the bar below, and Himma listens. Tap again to stop.' });
/* two switches: the sound at the microphone, and "Listen when I tap Ask" (AskTap in turns.js; on when the field is missing) */
function cueRow() {
  const row = (on, title, note, act) => { const d = document.createElement('div'); d.className = 'switch'; d.innerHTML = `<div class="t"><b>${h(title)}</b><span>${h(note)}</span></div><button class="toggle ${on ? 'on' : ''}" role="switch" aria-checked="${on}" data-act="${act}" aria-label="${h(title)}"></button>`; return d; };
  const f = document.createDocumentFragment(); f.append(row(Cue.on(), t('cueSet'), t('cueNote'), 'tog-cue'), row(State.get().settings.askListen !== false, t('alT'), t('alS'), 'tog-ask')); return f;
}
{ const hear = Act['hm-hear']; if (hear) Act['hm-hear'] = function () { Cue.play('tap'); return hear.apply(this, arguments); }; }

/* ---------- The words, shown while the person talks: a small floating box under the ear. Square = stop and keep the words in the text box, arrow = send.
   Without internet the words stay in the box until they can be sent. They are only in memory: not saved, and not sent anywhere else. ---------- */
[['en', 'Stop', 'Send', 'No internet. Your words are kept here.', 'No internet. I still write your words on this phone.', 'Internet is back. Sending…', 'Internet is back. Say the rest, or send.', 'No internet. I can’t hear you now. You can type.', 'Talk without internet', 'Your phone writes your words by itself. Himma still needs internet to answer.', 'Download', 'Ready', 'Downloading…', 'This phone cannot do this for your language.'],
 ['ar', 'إيقاف', 'إرسال', 'لا يوجد إنترنت. كلماتك محفوظة هنا.', 'لا يوجد إنترنت. ما زلت أكتب كلماتك على هذا الهاتف.', 'عاد الإنترنت. جارٍ الإرسال…', 'عاد الإنترنت. أكمل كلامك أو أرسل.', 'لا يوجد إنترنت. لا أستطيع سماعك الآن. يمكنك الكتابة.', 'التحدث بدون إنترنت', 'هاتفك يكتب كلماتك بنفسه. ما زلت أحتاج إلى الإنترنت للإجابة.', 'تنزيل', 'جاهز', 'جارٍ التنزيل…', 'هذا الهاتف لا يدعم ذلك بلغتك.'],
 ['ur', 'روکیں', 'بھیجیں', 'انٹرنیٹ نہیں ہے۔ آپ کے الفاظ یہاں محفوظ ہیں۔', 'انٹرنیٹ نہیں ہے۔ میں اب بھی اس فون پر آپ کے الفاظ لکھ رہی ہوں۔', 'انٹرنیٹ واپس آ گیا۔ بھیج رہی ہوں…', 'انٹرنیٹ واپس آ گیا۔ باقی بات کہیں یا بھیجیں۔', 'انٹرنیٹ نہیں ہے۔ ابھی میں سن نہیں سکتی۔ آپ لکھ سکتے ہیں۔', 'انٹرنیٹ کے بغیر بات کریں', 'آپ کا فون خود الفاظ لکھتا ہے۔ جواب کے لیے انٹرنیٹ چاہیے۔', 'ڈاؤن لوڈ', 'تیار', 'ڈاؤن لوڈ ہو رہا ہے…', 'یہ فون آپ کی زبان میں یہ نہیں کر سکتا۔'],
 ['hi', 'रोकें', 'भेजें', 'इंटरनेट नहीं है। आपके शब्द यहाँ रखे हैं।', 'इंटरनेट नहीं है। मैं अब भी इस फ़ोन पर आपके शब्द लिख रही हूँ।', 'इंटरनेट वापस आ गया। भेज रही हूँ…', 'इंटरनेट वापस आ गया। बाकी बोलें या भेजें।', 'इंटरनेट नहीं है। अभी मैं सुन नहीं सकती। आप लिख सकते हैं।', 'बिना इंटरनेट बात करें', 'आपका फ़ोन खुद शब्द लिखता है। जवाब के लिए इंटरनेट चाहिए।', 'डाउनलोड', 'तैयार', 'डाउनलोड हो रहा है…', 'यह फ़ोन आपकी भाषा में यह नहीं कर सकता।'],
 ['tl', 'Itigil', 'Ipadala', 'Walang internet. Nandito pa ang mga sinabi mo.', 'Walang internet. Isinusulat ko pa rin ang sinasabi mo sa phone na ito.', 'May internet na ulit. Ipinapadala…', 'May internet na ulit. Ituloy ang sinasabi mo, o ipadala na.', 'Walang internet. Hindi kita marinig ngayon. Puwede kang mag-type.', 'Magsalita kahit walang internet', 'Ang phone mo ang nagsusulat ng sinasabi mo. Kailangan pa rin ni Himma ng internet para sumagot.', 'I-download', 'Handa na', 'Dina-download…', 'Hindi ito kaya ng phone na ito sa wika mo.'],
 ['ml', 'നിർത്തുക', 'അയയ്ക്കുക', 'ഇന്റർനെറ്റ് ഇല്ല. നിങ്ങളുടെ വാക്കുകൾ ഇവിടെയുണ്ട്.', 'ഇന്റർനെറ്റ് ഇല്ല. ഈ ഫോണിൽ ഞാൻ ഇപ്പോഴും നിങ്ങളുടെ വാക്കുകൾ എഴുതുന്നു.', 'ഇന്റർനെറ്റ് തിരികെ വന്നു. അയയ്ക്കുന്നു…', 'ഇന്റർനെറ്റ് തിരികെ വന്നു. ബാക്കി പറയുക, അല്ലെങ്കിൽ അയയ്ക്കുക.', 'ഇന്റർനെറ്റ് ഇല്ല. ഇപ്പോൾ എനിക്ക് കേൾക്കാൻ കഴിയില്ല. ടൈപ്പ് ചെയ്യാം.', 'ഇന്റർനെറ്റ് ഇല്ലാതെ സംസാരിക്കുക', 'നിങ്ങളുടെ ഫോൺ തന്നെ വാക്കുകൾ എഴുതും. മറുപടിക്ക് ഇന്റർനെറ്റ് വേണം.', 'ഡൗൺലോഡ്', 'തയ്യാർ', 'ഡൗൺലോഡ് ചെയ്യുന്നു…', 'ഈ ഫോണിന് നിങ്ങളുടെ ഭാഷയിൽ ഇത് കഴിയില്ല.']
].forEach(([l, ...x]) => ['lwStop', 'lwSend', 'lwKept', 'lwPhone', 'lwGoing', 'lwRest', 'lwDeaf', 'lwOffT', 'lwOffS', 'lwGet', 'lwReady', 'lwGetting', 'lwNone'].forEach((k, i) => { STR[l][k] = x[i]; }));
[["en", "Tap to talk again", "How long Himma waits", "For you to start talking.", "{n} seconds"],
 ["ar", "اضغط للتحدث مرة أخرى", "كم تنتظر همّة", "حتى تبدأ الكلام.", "{n} ثانية"],
 ["ur", "دوبارہ بولنے کے لیے دبائیں", "ہمّہ کتنی دیر انتظار کرے", "آپ کے بولنے کا۔", "{n} سیکنڈ"],
 ["hi", "फिर बोलने के लिए टैप करें", "हिम्मा कितनी देर रुके", "आपके बोलने का इंतज़ार।", "{n} सेकंड"],
 ["tl", "Pindutin para magsalita ulit", "Gaano katagal maghihintay si Himma", "Para magsimula kang magsalita.", "{n} segundo"],
 ["ml", "വീണ്ടും സംസാരിക്കാൻ തൊടൂ", "ഹിമ്മ എത്ര നേരം കാത്തിരിക്കണം", "നിങ്ങൾ സംസാരിച്ചു തുടങ്ങാൻ.", "{n} സെക്കൻഡ്"]
].forEach(([l, ...x]) => ['lwAgain', 'wtT', 'wtS', 'wtN'].forEach((k, i) => { STR[l][k] = x[i]; }));
const isOnline = () => { try { if (window.HimmaAndroid && typeof HimmaAndroid.online === 'function') return !!HimmaAndroid.online(); } catch (e) { } return navigator.onLine !== false; };
const Live = {
  el: null, timer: 0, now: '', kept: null, note: '', sink: null, host: null,   // host: another page uses this box (Community): { ok, anchor, send, edit }. sink: a text box there shows the words itself
  place() { return (this.host ? this.host.ok() : UI.tab === 'ask') && !UI.sheetOpen && !(window.Lock && Lock.on) && !document.body.matches('.fs-open, .board-open') && !$('#ecard').classList.contains('show'); },
  may() { return this.place() && (Mic.active || !!this.kept); },
  /** the microphone opened. Words kept from before stay in front. */
  start() { this.now = ''; this.note = ''; if (this.kept) this.draw(); else { const host = this.host; this.end(); this.host = host; if (this.place()) this.watch(); } },
  watch() { clearInterval(this.timer); this.timer = setInterval(() => this.tick(), 150); },
  text() { return [this.kept?.text, this.now].filter(Boolean).join(' '); },
  words(text) { if (this.sink) { this.sink(text); return; } this.now = text; if (this.may()) this.draw(); },
  /** no internet: keep the words. whole = the person had finished */
  hold(text, whole) { if (this.sink) { UI.toast(t(text ? 'lwKept' : 'lwDeaf'), 6000); return; } this.now = ''; if (!text) { UI.toast(t('lwDeaf'), 6000); return; } this.kept = { text, whole, at: Date.now() }; this.note = t('lwKept'); this.draw(); },
  /** no empty box: it comes with the first word. Until then only "Listening" shows under the picture. */
  draw() {
    if (!this.place() || !this.text()) return;
    if (!this.el) {
      const e = this.el = document.createElement('section'); e.id = 'liveBox';
      e.innerHTML = `<small role="status" hidden></small><p dir="auto"><span></span><b></b></p><div><button type="button" data-act="live-stop" aria-label="${h(t('lwStop'))}"><svg viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="2"/></svg></button><button type="button" class="ok" data-act="live-send" aria-label="${h(t('lwSend'))}"><svg viewBox="0 0 24 24"><path d="M12 19V5.5M6 11l6-6 6 6"/></svg></button></div>`;
      document.body.append(e); this.watch();
    }
    const p = $('p', this.el), n = $('small', this.el), text = this.text(), cut = this.now ? text.lastIndexOf(' ') + 1 : text.length;
    if (n.textContent !== this.note) n.textContent = this.note; n.hidden = !this.note;
    $('span', p).textContent = text.slice(0, cut); $('b', p).textContent = text.slice(cut); $('.ok', this.el).disabled = !Mic.active && !isOnline(); p.scrollTop = p.scrollHeight;
    document.body.classList.add('lw-on'); this.move();
  },
  /** just under the ear, never under the bottom bar */
  move() { const o = $(this.host ? this.host.anchor : '#hmAgent .hm-orb')?.getBoundingClientRect(), b = $('.tabbar')?.getBoundingClientRect(); if (!o || !this.el) return; const low = (b && b.top > innerHeight / 2 ? b.top : innerHeight) - this.el.offsetHeight - 8; this.el.style.top = Math.round(Math.max(70, Math.min(low, o.bottom + 6))) + 'px'; },
  tick() {
    if (!this.may()) { if (this.kept) { this.el?.remove(); this.el = null; document.body.classList.remove('lw-on'); } else this.end(); return; }
    this.move(); if (!this.kept || Mic.active) return;
    if (this.kept.going) return;
    if (!isOnline()) { if (this.note !== t('lwKept')) { this.note = t('lwKept'); this.draw(); } return; }
    // Back again. A finished sentence of less than two minutes ago goes by itself; anything else waits for a tap.
    if (this.kept.whole && Date.now() - this.kept.at < 120000 && !Agent.busy && !this.typing()) { this.kept.going = true; this.note = t('lwGoing'); this.draw(); const k = this.kept; setTimeout(() => { if (this.kept !== k) return; if (Mic.active || this.typing()) { k.going = false; return; } this.give(); }, 1100); }
    else if (this.note !== t('lwRest')) { this.note = t('lwRest'); this.draw(); }
  },
  give() { const text = this.text(), host = this.host; this.end(); if (!text) return; Agent.reset(); if (host) { host.send(text); return; } Chat.put(text, true); },
  /** someone is writing: the spoken words wait for a tap */
  typing() { return !this.host && !!$('#askInput').value.trim(); },
  end() { clearInterval(this.timer); this.timer = 0; this.el?.remove(); this.el = null; this.kept = this.host = null; this.now = this.note = ''; document.body.classList.remove('lw-on'); }
};
setInterval(() => { if (Live.kept && !Live.el && Live.place()) Live.draw(); }, 700);   // back on Ask: the kept words are there again
Act['live-send'] = () => { if (Mic.active) Mic.take?.(); else if (isOnline()) Live.give(); };
Act['live-stop'] = () => {
  const text = Live.text(), host = Live.host; Live.end(); Talk.end(); if (window.Hands?.on) window.Hands.stop(); else if (Mic.active) Mic.listen(); Live.end();
  if (host) { if (text) host.edit(text); return; }
  if (text) { Act['hm-type'](); const i = $('#askInput'), d = i.value.trimEnd(); i.value = d ? d + '\n' + text : text; i.dispatchEvent(new Event('input', { bubbles: true })); } Himma.paintVoice();
};
{
  const listen = Mic.listen; Mic.listen = function (onText, onEnd) {
    const give = onText && (text => {
      const inAsk = Live.place(), all = [inAsk && Live.kept?.text, text].filter(Boolean).join(' '), stop = Talk.stops(text);
      if (!inAsk) { onText(text); return; }
      // What works without internet goes on as always: stop words, help, answers to a question, messages and Himma's own pages.
      const here = stop || isOnline() || !Live.host && ( PeopleSafety.match(all) || Heard.sos(all) || OpenQuestion.current() || VoiceHelp.offline(all) || AskFit.locked() || AskFit.S().parentMode || ParentAsk.wantsOff(Does.norm(all)) || Support.keys().some(k => ['autism','reading','speech','intellectual','adhd','emotional','mobility','chronic'].includes(k)) || Chat.isEmergency(all) || Lost.heard(all) || Msg.live() || Chat.waiting() || Himma.pending || HimmaActions.match(all) || Every.hear(all) || Calm.danger(all) || Calm.hear(all) || State.get().settings.aiConsent === false);
      if (here) { Live.end(); onText(stop ? text : all); return; }
      Talk.end(); if (window.Hands?.on) window.Hands.stop(); Live.hold(all, true);
    });
    const r = listen.call(this, give, onEnd); if (this.active) Live.start(); else if (!Live.kept) Live.end(); return r;
  };
}
/** Android 13 and newer: the phone can download its own ears for one language */
let offWords = '';
function offRow() {
  if (!window.HimmaAndroid || typeof HimmaAndroid.offlineWords !== 'function') return null; try { HimmaAndroid.offlineCheck(Heard.ear()); } catch (e) { return null; }
  const d = document.createElement('div'); d.className = 'switch'; d.id = 'offRow'; const b = offWords === 'ready' ? t('lwReady') : offWords === 'getting' ? t('lwGetting') : t('lwGet');
  d.innerHTML = `<div class="t"><b>${h(t('lwOffT'))}</b><span>${h(offWords === 'none' ? t('lwNone') : t('lwOffS'))}</span></div>${offWords === 'none' ? '' : `<button class="btn sm" data-act="off-get" ${offWords === 'ready' || offWords === 'getting' ? 'disabled' : ''}>${h(b)}</button>`}`; return d;
}
HimmaNative.onOfflineWords = s => { if (s === offWords) return; offWords = s; const old = $('#offRow'), n = old && offRow(); if (n) old.replaceWith(n); };
Act['off-get'] = () => { try { HimmaAndroid.offlineWords(Heard.ear()); HimmaNative.onOfflineWords('getting'); } catch (e) { } };

/* short words for the small buttons under Himma */
[['en', 'Parking', 'PoD card'], ['ar', 'موقف', 'بطاقة الهمم'], ['ur', 'پارکنگ', 'PoD کارڈ'], ['hi', 'पार्किंग', 'PoD कार्ड'], ['tl', 'Paradahan', 'PoD card'], ['ml', 'പാർക്കിംഗ്', 'PoD കാർഡ്']].forEach(([l, a, b]) => Object.assign(STR[l], { hsPark: a, hsCard: b }));

/* the slogan in the carers' languages */
Object.entries({ ur: 'ہر ستارہ الگ انداز سے چمکتا ہے', hi: 'हर सितारा अलग चमकता है', tl: 'Bawat bituin, iba ang ningning', ml: 'ഓരോ നക്ഷത്രവും വ്യത്യസ്തമായി തിളങ്ങുന്നു' }).forEach(([l, x]) => { STR[l].tagline = x; });
/* opening Ask from another page, or the app itself on Ask: one soft sound */
{ const g = UI.go; UI.go = function (tab) { const was = UI.tab, r = g.apply(this, arguments); if (tab === 'ask' && (was !== 'ask' || !Cue.met)) Cue.hello(); if (tab !== 'ask') Mic.again = false; Cue.met = true; return r; }; }
