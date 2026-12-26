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
  // Chats have a More menu instead of a row of tabs.
  const basic = {
    en: 'I’m in basic mode and can’t do that yet. Tap “{more}” to see what I can do.',
    ar: 'أنا في الوضع الأساسي ولا أستطيع فعل ذلك الآن. اضغط على «{more}» لمعرفة ما يمكنني فعله.',
    ur: 'میں بنیادی موڈ میں ہوں اور ابھی یہ کام نہیں کر سکتی۔ میرے کام دیکھنے کے لیے ”{more}“ پر ٹیپ کریں۔',
    hi: 'मैं बेसिक मोड में हूँ और अभी यह काम नहीं कर सकती। मैं क्या कर सकती हूँ, यह देखने के लिए “{more}” पर टैप करें।',
    tl: 'Nasa basic mode ako at hindi ko pa iyon magagawa. Pindutin ang “{more}” para makita ang kaya kong gawin.',
    ml: 'ഞാൻ ഇപ്പോൾ ബേസിക് മോഡിലാണ്. ഇത് ഇപ്പോൾ ചെയ്യാൻ കഴിയില്ല. എനിക്ക് എന്തൊക്കെ ചെയ്യാനാകുമെന്ന് കാണാൻ “{more}” അമർത്തുക.'
  };
  for (const [lang, message] of Object.entries(basic))
    STR[lang].rUnknown = message.replace('{more}', STR[lang].hmMore);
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
      <span class="hm-stage" aria-hidden="true"><canvas width="540" height="540" class="hm-orb"></canvas>${ico('wave','hm-fallback')}</span>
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
  const greeting = first => {
    const user = !first && name();
    return h(user ? t('hmNamed', { name: user }) : t('hmHi')) + ' <span>' + h(t('hmName')) + '</span>';
  };
  const heroButton = (act, pic, title) => `<button class="hm-round" data-act="${act}" aria-label="${h(title)}" title="${h(title)}">${ico(pic)}</button>`;
  const brand = '<div class="hm-brand" dir="ltr"><i aria-hidden="true"></i>Himma<span>pod</span></div>';
  function welcome() {
    const first = Onboard.step === 0;
    $('#onboard').classList.toggle('hm-start', first);
    const root = $('#obRoot');
    root.classList.toggle('hm-shell', first);
    if (!first) { interrupt(); HimmaFace.stop(); return; }
    const btn = act => root.querySelector('[data-act="' + act + '"]');
    const setup = btn('ob-next'), sample = btn('ob-demo'), tour = btn('tour-start'), join = btn('ob-join');
    setup.textContent = t('hmSetup'); sample.textContent = t('hmDemo');
    const langs = $$('[data-act=set-lang]', root);
    root.innerHTML = `<div class="hm-line">${brand}</div>
      <div class="hm-copy"><h1>${greeting(true)}</h1><p>${h(t('hmAbout'))}</p></div>
      ${orb(true)}<div class="hm-welcome-actions"></div><div class="hm-languages langmore" role="group" aria-label="${h(t('chooseLang'))}"></div><div class="hm-links"></div>`;
    $('.hm-welcome-actions',root).append(setup, sample);
    for (const b of langs) {
      b.lang = b.dataset.v; b.setAttribute('aria-pressed', String(b.lang === L()));
      $('.hm-languages',root).append(b);
    }
    for (const b of [tour, join]) if (b) { b.style.marginTop = ''; $('.hm-links',root).append(b); }
    $('#onboard').scrollTop = 0;
    HimmaFace.mount(root); paint();
  }
  function shell() {
    let root = $('#hmAgent');
    if (root) return root;
    root = document.createElement('div'); root.id = 'hmAgent'; root.className = 'hm-shell';
    root.innerHTML = `<div class="hm-copy" aria-live="polite" aria-atomic="true"></div>
      ${orb(false)}
      <div class="hm-choices"></div>
      <div class="hm-controls">
        <button data-act="hm-type"><span class="hm-round">${ico('key')}</span><span></span></button>
        <button data-act="hm-more"><span class="hm-round">${ico('more')}</span><span></span></button>
      </div>`;
    $('#s-ask').prepend(root);
    $('.hm-hero', root).insertAdjacentHTML('beforeend', heroButton('hm-back','back',t('hmReturn')) + heroButton('hm-sos','sign',t('ezEm')));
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
      const label = local ? t(playing ? 'stop' : 'hmHear') : t('readScreen');
      if (local) html(read,ico(playing ? 'stop' : 'sound') + '<span>' + h(t(playing ? 'stop' : 'listen')) + '</span>');
      read.setAttribute('aria-label',label);
      if (local) read.title = label; else read.removeAttribute('title');
      read.classList.toggle('hm-playing', local && playing);
    }
    const button = $(ask ? '#bigMic' : '#obRoot .hm-voice');
    if (!button || locked()) return;
    const hands = window.Hands;
    const mode = live ? 'speaking' : Mic.active ? 'listening' :
      (Agent.busy || hands?.thinking || hands?.on || playing) ? 'thinking' : 'ready';
    const [tap, listen, think, speak, stop] = speechLabels[L()] || speechLabels.en;
    const label = {ready:ask ? tap : t('hmHear'),listening:listen,thinking:think,speaking:speak}[mode];
    const busy = mode !== 'ready', canStop = !!(Mic.active || hands?.on || playing || live);
    const icon = mode === 'speaking' || !ask && !busy ? ico('sound') :
      mode === 'listening' || mode === 'thinking' ? '<i aria-hidden="true"></i>' : ico('mic');
    const accessible = canStop ? label + ' · ' + stop : label;
    if (button.dataset.mode !== mode) button.dataset.mode = mode;
    if (button.getAttribute('aria-label') !== accessible) button.setAttribute('aria-label',accessible);
    button.setAttribute('aria-disabled', String(busy && !canStop));
    html($('.hm-state',button), icon + '<span>' + h(label) + '</span>');
    text($('.hm-stop',button),canStop ? stop : '');
    text($('.hm-announcement',button.parentElement), busy ? label : '');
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
      read.classList.remove('hm-listen','hm-playing');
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
    root.classList.toggle('hm-prompt',!!pending);
    const home = $('.topbar [data-act=hm-home]');
    html(home, ico('home') + '<span>' + h(t('hmHome')) + '</span>');
    $('#langBtn').textContent = L() === 'ar' ? 'EN' : 'عربي';
    const back = $('[data-act=hm-back]',root), sos = $('[data-act=hm-sos]',root);
    back.hidden = front && !pending && !declined;
    sos.hidden = !back.hidden;
    for (const [b,k] of [[back,'hmReturn'],[sos,'ezEm']]) {
      b.setAttribute('aria-label',t(k)); b.title = t(k);
    }
    const q = pending?.prompt;
    const active = Mission.active();
    let job = $('#hmJob');
    if (active && !q && front) {
      if (!job) { job = document.createElement('button'); job.id = 'hmJob'; job.dataset.act = 'ms-open'; $('.hm-choices',root).before(job); }
      job.dataset.id = active.id; text(job, t(active.status === 'waiting' ? 'msWaiting' : 'msWorking', { n: active.trail.length + 1 }));
    } else job?.remove();
    const copy = $('.hm-copy',root);
    html(copy,`<h1>${q ? h(q.title) : greeting(false)}</h1><p>${h(q ? q.question : t(declined ? 'hmElse' : 'hmNeed'))}</p>`);
    const opts = $('.hm-choices',root);
    const row = (key,caption) => `<button data-act="hm-select" data-key="${key}">${ico(key)}<span>${h(t(caption))}</span>${ico('next','hm-end')}</button>`;
    const answer = key => `<button data-act="hm-${key}">${ico(key)}<span>${h(t(key))}</span></button>`;
    html(opts,q ? answer('yes') + answer('no') + '<small>' + h(t('hmReply')) + '</small>' : row('park','haFindParking') + row('card','haHelpCard'));
    text($('[data-act=hm-type]',root).lastElementChild,t('hmType'));
    placeMore(!front && !Tour.isOpen());
    arrangeReplies();
    placeReader(front);
    positionReminder();
    HimmaFace.mount(root); paint();
    Overlays.ask();
  }
  function stopAudio() {
    if (opening) { opening.pause(); opening = null; }
    if (demo) { demo.onplaying = demo.onpause = demo.onwaiting = demo.onended = demo.onerror = null; demo.pause(); demo = null; paint(); }
  }
  function hear() {
    if (locked()) return;
    if (demo || Speech.speaking || Speech.reply || Mic.active || window.Hands?.on) { interrupt(); return; }
    const st = State.get(), first = !st.onboarded;
    const message = $(first ? '#obRoot .hm-copy' : '#hmAgent .hm-copy')?.innerText;
    if (!message) return;
    // The preview's greeting was recorded for Mariam. Never play it for another profile.
    if (!first && !pending && !declined && L() === 'en' && st.meta.demo && name() === 'Mariam') {
      playIntro();
      const clip = demo = new Audio('@@himma-demo.mp3@@');
      const end = () => { if (clip === demo) { demo = null; paint(); } };
      const fallback = () => { if (clip === demo) { end(); Speech.speak(message); } };
      clip.onended = end; clip.onerror = fallback;
      clip.onplaying = clip.onpause = clip.onwaiting = () => { if (clip === demo) paint(); };
      clip.play().catch(fallback); paint();
    } else {
      Speech.speak(message);
      if (!pending) playIntro();
    }
  }
  function playIntro() {
    if (heard || reduced() || State.get().settings.speakOut === false) return;
    heard = true; opening = new Audio('@@himma-intro.mp3@@'); opening.volume = .21;
    opening.play().catch(() => {});
  }
  function clear(fromPop) {
    if (pending && !fromPop) Overlays.drop('hm');
    pending = null; declined = false;
  }
  function interrupt() {
    if (window.Hands?.on) window.Hands.stop();
    else if (Mic.active && Mic.rec) {
      Mic.rec.onresult = null;
      try { Mic.rec.abort(); } catch (_) {}
      Mic.active = false;
    }
    if (demo || opening || Speech.speaking || Speech.reply) Speech.stop();
    paint();
  }
  // Reserve room for the real composer, including a wrapped draft or a job in progress.
  if (typeof ResizeObserver !== 'undefined') {
    const size = new ResizeObserver(() => {
      if (!inAsk() || front) return;
      const bar = $('#composer');
      document.body.style.setProperty('--hm-dock', bar.offsetHeight + 'px');
      document.body.style.setProperty('--hm-nav', $('.topbar').offsetHeight + 'px');
    });
    size.observe($('#composer')); size.observe($('.topbar'));
  }
  // Align the newest reply with the top of the composer, excluding the footer.
  // Short conversations keep the question and the start of the answer visible.
  function revealReply() {
    if (!inAsk() || front || UI.sheetOpen || locked()) return;
    const last = $('#chat .msg:last-child');
    const bottom = last ? scrollY + last.getBoundingClientRect().bottom : 0;
    const bar = $('#composer');
    const hands = $('#handsBar');
    const dock = hands?.offsetHeight ? hands.getBoundingClientRect().top :
      (getComputedStyle(bar).position === 'static' ? $('.inner', bar) : bar).getBoundingClientRect().top;
    // Start a long answer below the fixed voice control. Keep a short answer in full view.
    const head = $('#hmAgent');
    const top = $('.topbar').getBoundingClientRect().bottom +
      (getComputedStyle(head).position === 'sticky' ? head.offsetHeight : 0);
    const firstLine = last ? scrollY + last.getBoundingClientRect().top - top - 6 : 0;
    scrollTo(0, Math.max(0, Math.ceil(Math.min(bottom - dock + 16, firstLine))));
  }
  window.addEventListener('resize', () => {
    if (document.activeElement === $('#askInput')) requestAnimationFrame(revealReply);
  });
  function back(fromPop = false) {
    if (!inAsk() || locked() || (!pending && !editing && !declined && front)) return false;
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
    if (!pending) Overlays.push('hm');
    pending = {key, prompt}; front = true; editing = declined = false;
    $('#askInput').blur(); render(); scrollTo(0,0);
    const copy = $('#hmAgent .hm-copy');
    copy.tabIndex = -1; copy.focus({preventScroll:true});
    const message = prompt.title + ' ' + prompt.question;
    if (speak && !window.Hands?.on) Speech.speak(message);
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
      $('#hmAgent [data-key=park]').focus({preventScroll:true});
      if (voice && !window.Hands?.on) Speech.speak(t('hmElse'));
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
    // A spoken hello on the main circle uses the greeting already on screen.
    // Keep names out of history. Never intercept a decision or a longer request.
    if (front && !pending && !declined && (voice || window.Hands?.on)) {
      const hello = String(value).toLowerCase().replace(/[.,!?،؟।]+/gu,' ').trim().replace(/\s+/g,' ');
      if (/^(?:(?:hi|hello|hey) him+ah?|(?:مرحبا|مرحباً|أهلا|أهلاً) (?:يا )?همّ?ة|سلام ہمّ?ہ|नमस्ते हिम्मा|kumusta himma|നമസ്കാരം ഹിമ്മ)$/u.test(hello)) {
        const message = $('#hmAgent .hm-copy')?.innerText;
        if (message) {
          if (!window.Hands?.on) hear();
          return {himma:message};
        }
      }
    }
    const key = HimmaActions.match(value);
    if (key === 'emergency') { Act['hm-sos'](); return { himma: t('rEmergency') }; }
    if (key) return select(key,voice);
    clear(); front = editing = false;
  }
  function more() {
    interrupt(); clear(); render();
    const tools = [['ms-new','ezJob'], ['read-letter','ezLetter'], ['ez-msg','ezMsg']];
    if (!front) {
      tools.unshift(['hm-back','hmReturn'], ['open-ecard','ezEm']);
      tools.push(['read-screen','readScreen'], ['lang-toggle',null]);
      if (State.get().chat.length && !Agent.busy && !Chat.waiting() && !Msg.live()) tools.push(['chat-clear','clearChat']);
    }
    const actions = [['plan','ezPlan'],['offers','ofT'],['places','ezPlaces'],['benefits','ezBen'],['board','tBoard'],['help','hcT'],['family','ezFam']];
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
  };
  Act['hm-hear'] = hear;
  Act['hm-home'] = () => {
    if (locked()) return;
    UI.day = todayKey(); UI.go('today');
    const day = $('#s-today'); day.tabIndex = -1; day.focus({preventScroll:true});
  };
  Act['hm-back'] = () => back();
  Act['hm-sos'] = () => { interrupt(); clear(); ECard.open(); };
  Act['hm-type'] = () => {
    interrupt(); returned = false; editing = true; front = false;
    render(); $('#askInput').focus({preventScroll:true});
    revealReply();
  };
  // Someone can also scroll down to type directly without tapping Type.
  $('#askInput').addEventListener('focus', () => {
    if (inAsk() && front && !locked() && !UI.sheetOpen) Act['hm-type']();
  });
  Act['hm-more'] = more;
  Act['hm-pick'] = b => { UI.closeSheet(); select(b.dataset.key, false); };
  Act['hm-select'] = b => { interrupt(); select(b.dataset.key, State.get().settings.speakOut !== false); };
  Act['hm-yes'] = () => decide(true,false);
  Act['hm-no'] = () => { interrupt(); decide(false,false); };
  const readPage = Act['read-screen'];
  Act['read-screen'] = () => inAsk() && (front || pending) ? hear() : readPage();
  const go = UI.go;
  UI.go = function(tab) {
    if (inAsk() && tab !== 'ask') interrupt();
    returned = false;
    if (tab !== 'ask') {
      placeReader(false); placeMore(false);
      if (inAsk()) $('#askInput').blur();
      if (Pro.el && Pro.el.parentElement !== document.body) document.body.appendChild(Pro.el);
      document.body.classList.remove('hm-front','hm-writing','hm-chat');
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
  Speech.paint = function() { paintSpeech.apply(this,arguments); paint(); };
  Speech.stop = function() { stopAudio(); return stopSpeech.apply(this,arguments); };
  const mic = Act.mic;
  Act.mic = function(el) {
    if (el?.id === 'bigMic' && (demo || Speech.speaking || Speech.reply || window.Hands?.on)) {
      interrupt(); return;
    }
    if (el?.id === 'bigMic' && Agent.busy && !Mic.active) return;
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
    if (document.hidden) { stopAudio(); paint(); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && inAsk() && !UI.sheetOpen && !Overlays.stack.some(x=>x !== 'hm') &&
        !Tour.isOpen() && !$('#ecard.show') && !locked() && back()) e.preventDefault();
  }, true);
  return {welcome, paintVoice:paint, offerPage, render, back, request, revealReply, get pending(){return pending;}, get front(){return front;}};
})();
