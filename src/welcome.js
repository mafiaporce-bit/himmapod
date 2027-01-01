/* Himmapod — the first page: what Himma is, in one look.
   English uses a fixed, local-only practice card. Other languages keep one request after the other that she works through step by step. The examples are fixed and made up: nothing is
   saved or sent. Every example is something she really does (Task, Mission, Offers). hmAbout is what the speaker button says.
   It moves for two rounds, then rests. A tap shows the next example at once and stops it. With "moving pictures" off, or the
   phone's reduced motion, it stands still. Nothing flashes: one line comes up softly at a time. */
Object.entries({
  en: { who: 'Himma, an AI agent for People of Determination', a: 'Say it once.', b: 'I get it done.', ex: 'For example', next: 'Show another example', ask: 'I always ask before I move, stop or send.',
    say: 'I’m Himma, an AI agent for People of Determination. Say it once, and I get it done. I ask you before I move, stop or send anything.',
    x: [['Therapy moved to Monday.', 'Changed your plan', 'Moved the dentist', 'Message to Dad is ready'], ['We want to go out on Saturday.', 'Found a place with free entry', 'Checked the parking', 'Put it in your plan'], ['What does this letter say?', 'Read it for you', 'Added the new date', 'Set a reminder']] },
  ar: { who: 'همّة، وكيل ذكاء اصطناعي لأصحاب الهمم', a: 'قلها مرة واحدة.', b: 'وأنا أنجزها.', ex: 'مثال', next: 'أرني مثالاً آخر', ask: 'أسألك قبل أن أنقل أو أوقف أو أرسل أي شيء.',
    say: 'أنا همّة، وكيل ذكاء اصطناعي لأصحاب الهمم. قلها مرة واحدة وأنا أنجزها. أسألك قبل أن أنقل أو أوقف أو أرسل أي شيء.',
    x: [['انتقل العلاج إلى يوم الاثنين.', 'غيّرت خطتك', 'نقلت موعد الأسنان', 'الرسالة إلى بابا جاهزة'], ['نريد الخروج يوم السبت.', 'وجدت مكاناً دخوله مجاني', 'راجعت المواقف', 'أضفته إلى خطتك'], ['ماذا تقول هذه الرسالة؟', 'قرأتها لك', 'أضفت الموعد الجديد', 'ضبطت تذكيراً']] },
  ur: { who: 'ہمّہ، أصحاب الہمم کے لیے اے آئی ایجنٹ', a: 'ایک بار کہیں۔', b: 'میں کر دیتی ہوں۔', ex: 'مثال', next: 'ایک اور مثال دکھائیں', ask: 'بدلنے یا بھیجنے سے پہلے میں پوچھتی ہوں۔',
    say: 'میں ہمّہ ہوں، أصحاب الہمم کے لیے اے آئی ایجنٹ۔ ایک بار کہیں، میں کر دیتی ہوں۔ کچھ بدلنے، روکنے یا بھیجنے سے پہلے میں پوچھتی ہوں۔',
    x: [['تھراپی پیر کو ہو گئی ہے۔', 'آپ کا پلان بدل دیا', 'ڈینٹسٹ کا وقت بدل دیا', 'ابو کے لیے پیغام تیار ہے'], ['ہم ہفتے کو باہر جانا چاہتے ہیں۔', 'مفت داخلے والی جگہ ملی', 'پارکنگ دیکھ لی', 'آپ کے پلان میں ڈال دیا'], ['اس خط میں کیا لکھا ہے؟', 'آپ کے لیے پڑھ لیا', 'نئی تاریخ ڈال دی', 'یاد دہانی لگا دی']] },
  hi: { who: 'हिम्मा, दिव्यांग लोगों के लिए AI एजेंट', a: 'एक बार कहें।', b: 'मैं कर देती हूँ।', ex: 'उदाहरण', next: 'एक और उदाहरण दिखाएँ', ask: 'कुछ बदलने, रोकने या भेजने से पहले मैं पूछती हूँ।',
    say: 'मैं हिम्मा हूँ, दिव्यांग लोगों के लिए AI एजेंट। एक बार कहें, मैं कर देती हूँ। कुछ बदलने, रोकने या भेजने से पहले मैं पूछती हूँ।',
    x: [['थेरेपी सोमवार को हो गई है।', 'आपका प्लान बदल दिया', 'डेंटिस्ट का समय बदल दिया', 'पापा के लिए मैसेज तैयार है'], ['हम शनिवार को बाहर जाना चाहते हैं।', 'मुफ़्त प्रवेश वाली जगह मिली', 'पार्किंग देख ली', 'आपके प्लान में डाल दिया'], ['इस चिट्ठी में क्या लिखा है?', 'आपके लिए पढ़ दी', 'नई तारीख़ जोड़ दी', 'रिमाइंडर लगा दिया']] },
  tl: { who: 'Himma, AI agent para sa People of Determination', a: 'Isang sabi lang.', b: 'Ako na ang gagawa.', ex: 'Halimbawa', next: 'Ipakita ang isa pang halimbawa', ask: 'Nagtatanong muna ako bago kumilos.',
    say: 'Ako si Himma, AI agent para sa People of Determination. Isang sabi lang, ako na ang gagawa. Magtatanong muna ako bago maglipat, maghinto o magpadala.',
    x: [['Lunes na ang therapy.', 'Binago ang plano mo', 'Inilipat ang dentista', 'Handa na ang mensahe kay Tatay'], ['Gusto naming lumabas sa Sabado.', 'May nakitang libreng pasok', 'Tiningnan ang paradahan', 'Inilagay sa plano mo'], ['Ano ang sabi ng sulat na ito?', 'Binasa para sa iyo', 'Idinagdag ang bagong petsa', 'Naglagay ng paalala']] },
  ml: { who: 'ഹിമ്മ, ഭിന്നശേഷിക്കാർക്കുള്ള AI ഏജന്റ്', a: 'ഒരിക്കൽ പറയൂ.', b: 'ഞാൻ ചെയ്തുതരാം.', ex: 'ഉദാഹരണം', next: 'മറ്റൊരു ഉദാഹരണം കാണിക്കൂ', ask: 'മാറ്റുന്നതിന് മുമ്പ് ഞാൻ ചോദിക്കും.',
    say: 'ഞാൻ ഹിമ്മ, ഭിന്നശേഷിക്കാർക്കുള്ള AI ഏജന്റ്. ഒരിക്കൽ പറയൂ, ഞാൻ ചെയ്തുതരാം. മാറ്റുന്നതിനും നിർത്തുന്നതിനും അയയ്ക്കുന്നതിനും മുമ്പ് ഞാൻ ചോദിക്കും.',
    x: [['തെറാപ്പി തിങ്കളാഴ്ചയിലേക്ക് മാറി.', 'നിങ്ങളുടെ പ്ലാൻ മാറ്റി', 'ഡെന്റിസ്റ്റിന്റെ സമയം മാറ്റി', 'അച്ഛനുള്ള സന്ദേശം തയ്യാർ'], ['ശനിയാഴ്ച പുറത്തുപോകണം.', 'സൗജന്യ പ്രവേശനമുള്ള സ്ഥലം കണ്ടെത്തി', 'പാർക്കിങ് നോക്കി', 'പ്ലാനിൽ ചേർത്തു'], ['ഈ കത്തിൽ എന്താണ്?', 'നിങ്ങൾക്കായി വായിച്ചു', 'പുതിയ തീയതി ചേർത്തു', 'ഓർമ്മപ്പെടുത്തൽ വെച്ചു']] },
}).forEach(([l, x]) => Object.assign(STR[l], { wlWho: x.who, wlA: x.a, wlB: x.b, wlEx: x.ex, wlNext: x.next, wlAsk: x.ask, hmAbout: x.say, wlX: x.x }));

const Welcome = {
  ROUNDS: 2, STEP: 900, REST: 3200, k: 0, n: 3, left: 0, timer: 0,
  still() { return document.body.classList.contains('nomove') || matchMedia('(prefers-reduced-motion:reduce)').matches; },
  copy() {
    if (L() === 'en') return '<h1 tabindex="-1">Hi, I’m Himma.</h1><p>I can help you say something, read a letter or plan your day.</p>';
    return `<p class="wlwho">${h(t('wlWho'))}</p><h1>${h(t('wlA'))}<br><span>${h(t('wlB'))}</span></h1>`; },
  /* a screen reader gets the finished example once, and the button to hear another one */
  html() {
    if (L() === 'en') return '<section class="wlpractice" aria-label="Try an example"></section>';
    return `<button type="button" class="wldemo" data-act="wl-next"></button>`; },
  draw() {
    const b = $('#obRoot .wldemo'); if (!b) return false; const [q, ...steps] = (STR[L()].wlX || STR.en.wlX)[this.k];
    if (b.dataset.k !== L() + this.k) { b.dataset.k = L() + this.k; b.setAttribute('aria-label', `${t('wlEx')}: ${q} ${steps.join('. ')}. ${t('wlAsk')} ${t('wlNext')}`); b.innerHTML = `<span class="wlq"><small>${h(t('wlEx'))}</small><q>${h(q)}</q></span><span class="wlsteps">${steps.map(s => `<span class="wls"><i>${ICON.check || '✓'}</i>${h(s)}</span>`).join('')}<span class="wlask">${h(t('wlAsk'))}</span></span>`; }
    $$('.wls', b).forEach((e, i) => e.classList.toggle('on', i < this.n)); return true;
  },
  // Only these fixed choices update the practice card. No real task, speech input or saved reminder.
  practice(step, focus = true) {
    const card = $('#obRoot .wlpractice'); if (!card) return;
    const options = {
      try: ['Try an example', '“Remind me about school tomorrow.”', [['time', 'Try this']]],
      time: ['Practice · School tomorrow', 'What time?', [['which', 'At five']]],
      which: ['Practice · School tomorrow', '5 AM or 5 PM?', [['am', '5 AM'], ['pm', '5 PM']]],
      am: ['Practice complete · Nothing saved', 'School tomorrow at 5 AM.', [['try', 'Try again']]],
      pm: ['Practice complete · Nothing saved', 'School tomorrow at 5 PM.', [['try', 'Try again']]],
    };
    const [label, line, choices] = options[step];
    const btn = (v, text, primary) => `<button class="btn${primary ? ' primary' : ''}" type="button" data-act="wl-step" data-v="${v}">${h(text)}</button>`;
    card.innerHTML = `<h2 tabindex="-1"><small>${h(label)}</small>${h(line)}</h2><div>${choices.map(([v, text]) => btn(v, text, true)).join('')}</div>${step === 'time' || step === 'which' ? btn('try', 'Stop practice') : ''}`;
    if (focus) $('h2', card).focus();
  },
  openAsk() {
    // Back may have left an unfinished name or profile in the setup form. Skip discards that draft.
    const st = State.get();
    Onboard.d.uname = st.user.name; Onboard.d.needs = new Set(st.person.needs); Start.who1 = '';
    Speech.stop(); Start.finish('ask');
  },
  start() {
    this.stop();
    if (Onboard.d) delete Onboard.d.skipSetup;
    if (L() === 'en') {
      const root = $('#obRoot'), setup = $('[data-act=ob-next]', root);
      if (!setup || !$('.wlpractice', root)) return;
      setup.classList.remove('primary');
      setup.textContent = 'Choose how I use Himma';
      if (!$('[data-act=wl-skip]', root)) {
        setup.insertAdjacentHTML('afterend', '<button class="btn" type="button" data-act="wl-skip">Skip setup</button>');
        $('.hm-copy', root).before($('.hm-hero', root));
      }
      this.practice('try', false); return;
    }
    this.k = 0; this.left = this.ROUNDS * 3; this.n = this.still() ? 3 : 0; this.draw(); if (!this.still()) this.timer = setTimeout(() => this.tick(), this.STEP); },
  stop() { clearTimeout(this.timer); this.timer = 0; },
  tick() {
    if (!$('#onboard')?.matches('.hm-start.show') || !$('#obRoot .wldemo')) { this.stop(); return; }
    if (document.hidden) { this.timer = setTimeout(() => this.tick(), 1000); return; }
    if (this.still()) { this.n = 3; this.draw(); this.stop(); return; }
    if (this.n < 3) { this.n++; this.draw(); if (this.n === 3 && --this.left <= 0) { this.stop(); return; } }
    else { this.k = (this.k + 1) % 3; this.n = 0; this.draw(); }
    this.timer = setTimeout(() => this.tick(), this.n === 3 ? this.REST : this.STEP);
  },
  next() { this.stop(); this.k = (this.k + 1) % 3; this.n = 3; this.draw(); },
};
Act['wl-next'] = () => Welcome.next();
Act['wl-step'] = el => Welcome.practice(el.dataset.v);
Act['wl-skip'] = () => {
  if (Onboard.step !== 0 || State.get().onboarded) return;
  if (Start.ALL[0] === 'code') { Onboard.d.skipSetup = true; Start.go('code'); }
  else Welcome.openAsk();
};
