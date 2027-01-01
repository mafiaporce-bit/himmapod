/* Himmapod: a longer talk on the website, like a phone call. The Android app has its own (Hands in android.js).
   It starts only after a person taps the microphone and speaks. After each spoken answer Himma listens again. It ends when the
   person says "stop", says nothing, types, taps Stop, leaves Ask or hides the page. It never starts by itself.
   On a computer the loudness of the voice moves the ball (measured in the page, nothing is kept or sent), and talking over
   Himma makes her stop: what is heard is compared with what she is saying, so her own voice does not count. */
{
  const T = {
    en: ['Keep talking', 'After an answer, Himma listens again. Say "stop" to end.', 'Okay. Tap me when you need me.'],
    ar: ['استمرار الحديث', 'بعد الإجابة تستمع هِمّة مرة أخرى. قل "توقف" للإنهاء.', 'حسناً. اضغط عليّ عندما تحتاجني.'],
    ur: ['بات جاری رکھیں', 'جواب کے بعد ہمّہ دوبارہ سنتی ہے۔ ختم کرنے کے لیے "بس" کہیں۔', 'ٹھیک ہے۔ ضرورت ہو تو مجھے دبائیں۔'],
    hi: ['बातचीत जारी रखें', 'जवाब के बाद हिम्मा फिर सुनती है। खत्म करने के लिए "बस" कहें।', 'ठीक है। ज़रूरत हो तो मुझे टैप करें।'],
    tl: ['Tuloy-tuloy na usapan', 'Pagkatapos sumagot, makikinig ulit si Himma. Sabihin ang "tama na" para tapusin.', 'Sige. Pindutin mo ako kapag kailangan mo ako.'],
    ml: ['സംസാരം തുടരുക', 'മറുപടിക്കു ശേഷം ഹിമ്മ വീണ്ടും കേൾക്കും. നിർത്താൻ "മതി" എന്ന് പറയുക.', 'ശരി. എന്നെ വേണ്ടപ്പോൾ തൊടുക.'],
  };
  Object.entries(T).forEach(([l, [tkT, tkS, tkBye]]) => Object.assign(STR[l] = STR[l] || {}, { tkT, tkS, tkBye }));
}
const Talk = (() => {
  const app = !!window.HimmaAndroid;
  const computer = !app && matchMedia('(pointer:fine)').matches && !/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
  const END = /^\s*(stop|stop it|bye|goodbye|good bye|thank you|thanks|that'?s all|that is all|cancel|nothing|no thanks|no thank you|شكرا|شكراً|خلاص|مع السلامة|توقف|وقف|لا شكرا|لا شكراً|بس|شکریہ|رکو|بس کرو|बस|धन्यवाद|शुक्रिया|रुको|tama na|salamat|hinto|മതി|നന്ദി|നിർത്തൂ)[\s.!،۔।]*$/i;
  // Said in more words: "okay stop listening", "please turn off the mic", "that's enough, thank you". The whole sentence must fit, so "stop my reminder" is still a job.
  const BEFORE = "(?:(?:ok|okay|alright|all right|please|pls|hey|himma|hema|now|just|you can|can you|could you|no|yes|and|so) )*", AFTER = "(?: (?:now|please|himma|hema|thanks|thank you|bye|for now|for today|any ?more|okay|ok))*";
  const MIC = new RegExp('^(?:' + BEFORE + "(?:stop (?:listening|hearing|recording)(?: to (?:me|us))?|(?:don'?t|do not) listen(?: to (?:me|us))?|(?:turn|switch) (?:off|of) (?:the |your )?(?:mic|mike|microphone|listening)|(?:turn|switch) (?:the |your )?(?:mic|mike|microphone) off|(?:close|mute) (?:the |your )?(?:mic|mike|microphone))" + AFTER
    + '|(?:توقفي|توقف|وقفي|وقف|اوقفي|أوقفي|اوقف|أوقف)(?: عن)? (?:الاستماع|السماع|الميكروفون|المايك)|لا (?:تستمعي|تستمع|تسمعي|تسمع)|(?:سننا|مائیک) بند (?:کرو|کریں|کر دو)|(?:सुनना|माइक) बंद (?:करो|करें|कर दो)|(?:itigil|ihinto|tigil(?:an)?)(?: mo)?(?: na)?(?: ang)? (?:pakikinig|makinig|mic|mikropono)(?: na)?|huwag (?:ka )?(?:na|nang) makinig|(?:കേൾക്കുന്നത്|കേൾക്കൽ|മൈക്ക്) (?:നിർത്തൂ|നിർത്തുക|ഓഫ് ചെയ്യൂ))$', 'i');
  const MORE = new RegExp('^' + BEFORE + "(?:stop(?: (?:it|talking|speaking|the talk|the conversation|the chat|this))?|be quiet|quiet|shut up|go to sleep|(?:that'?s |that is )?enough|(?:i'?m|i am|we'?re|we are) (?:done|finished)|nothing(?: else| more)?|no more|(?:that'?s|that is) (?:all|it)|(?:end|finish) (?:the |this )?(?:talk|conversation|chat|call)|good ?bye|bye(?: bye)?|thanks|thank you(?: (?:so|very) much)?|cancel)" + AFTER + '$', 'i');
  // Only a pause. "Wait", "hold on": she says nothing and listens on. "Stop" over her voice: she is quiet and listens on (said again, it ends the talk).
  const WAITS = new RegExp('^' + BEFORE + "(?:wait(?: (?:a|one|just a) (?:minute|moment|second|sec|bit))?|hold on|hang on|(?:one|just a|just one|give me a) (?:moment|second|sec|minute)|let me think|انتظر|انتظري|لحظة|دقيقة|ٹھہرو|ایک منٹ|रुको ज़रा|एक मिनट|sandali(?: lang)?|teka(?: lang)?|ഒരു നിമിഷം)" + AFTER + '$', 'i');
  const HUSH = new RegExp('^' + BEFORE + "(?:stop(?: (?:it|talking|speaking))?|be quiet|quiet|shut up|enough|pause|sh+|توقف|توقفي|اسكتي|رکو|चुप|रुको|hinto|tahimik|നിർത്തൂ)" + AFTER + '$', 'i');
  const plain = text => String(text).trim().replace(/[\u2018\u2019]/g, "'").replace(/[.,!?،؟۔।]+/g, ' ').replace(/\s+/g, ' ').trim();
  let on = false, auto = false, timer = 0, run = -1, was = false, saying = '', over = null;
  const keep = () => State.get().settings.keepTalking !== false;
  const here = () => UI.tab === 'ask' && !document.hidden && !UI.sheetOpen && !(window.Lock && Lock.on) && !FS.isOpen() && !Board.isOpen() && !Tour.isOpen() && (!$('#ecard').classList.contains('show') || !!State.get().chat.slice(-1)[0]?.safety) && !(typeof CMap !== 'undefined' && CMap.isOpen()) && !Park.isOpen();
  let gap = false;   // she has just finished: the second before the microphone opens
  function end() { on = auto = gap = false; if (!app) Wait.call = false; clearTimeout(timer); deaf(); }
  /** listen again, one second after she has finished (sooner after a tap or "stop") */
  function again(ms = Turn.GAP) {
    if (!on || app) return; clearTimeout(timer); gap = ms >= Turn.GAP;
    timer = setTimeout(() => {
      gap = false;
      if (!on || Speech.speaking || Mic.active) return;
      if (Agent.busy) return;                                   // the answer comes later and is spoken then
      if (!here() || !keep() || $('#askInput').value.trim()) { end(); return; }
      auto = Wait.call = true; Act.mic();
    }, ms);
  }
  /** words that end the talk. The same words can also be the answer to a question she just asked. */
  const stops = text => END.test(text) || MIC.test(plain(text)) || MORE.test(plain(text));
  /** "stop listening": about the microphone itself, so never an answer to her question */
  const mic = text => MIC.test(plain(text));
  const waits = text => WAITS.test(plain(text)), hush = text => HUSH.test(plain(text)) || waits(text);
  function answer(text) {
    const said = String(text).trim().toLowerCase().replace(/[.!]$/, ''), last = State.get().chat.slice().reverse().find(m => m.role === 'bot');
    return OpenQuestion.control(text) || !!(Himma.pending && HimmaActions.reply(text)) || !!Chat.waiting() || Msg.live() || !!last?.choices?.some(c => c.toLowerCase() === said);
  }
  /** something was heard. true = it ended the talk, also when it is the first thing said */
  function heard(text) {
    auto = false;
    if (waits(text) && !mic(text) && !answer(text)) { on = keep(); again(250); return true; }   // "wait": nothing is sent, she listens on
    if (mic(text) || stops(text) && !answer(text)) { Nav.cancel(); end(); if (!Quiet.on) Speech.himma(t('tkBye')); return true; }
    on = keep(); return false;
  }
  /** nothing was heard. true = this was a "listen again", so no error is shown */
  function missed() { const quiet = auto; end(); return quiet; }

  // The end of a spoken answer. stop() counts a new run, so only an answer that was read to its end leads to listening again.
  const paint = Speech.paint;
  Speech.paint = function () {
    const r = paint.apply(this, arguments), now = !!this.speaking;
    if (now) { run = this.run; if (!was) setTimeout(ears, 0); }
    else if (was) { deaf(); if (on && run === this.run) again(); }
    was = now; return r;
  };
  const speak = Speech.speak; Speech.speak = function (text) { saying = String(text || ''); return speak.apply(this, arguments); };
  const nice = Speech.nice; Speech.nice = function (text) { saying = String(text || ''); return nice.apply(this, arguments); };
  const send = Act.send; Act.send = function () { if (!Chat.voice && !(over && over.sending)) end(); return send.apply(this, arguments); };
  { const m = Act['msg-speak']; Act['msg-speak'] = function () { end(); return m.apply(this, arguments); }; }
  { const g = UI.go; UI.go = function (tab) { if (tab !== 'ask') end(); return g.apply(this, arguments); }; }
  document.addEventListener('visibilitychange', () => { if (document.hidden) end(); });

  /* ---------- on a computer: talking over her ---------- */
  const words = s => String(s).toLowerCase().normalize('NFC').replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
  /** which words are not hers? null = nothing that counts */
  function mine(text) {
    if (mic(text) && !plain(saying).includes(plain(text))) return text;
    const hers = new Set(words(saying)), all = words(text), first = all.findIndex(w => !hers.has(w)); if (first < 0) return null;
    const rest = all.slice(first), fresh = rest.filter(w => !hers.has(w)).length;
    if (stops(rest.join(' '))) return rest.join(' ');
    return fresh >= 2 && fresh / rest.length >= .6 ? rest.join(' ') : null;
  }
  function deaf() { if (!over || over.sending) return; const r = over.rec; over = null; try { r.onresult = r.onend = r.onerror = null; r.abort(); } catch (e) { } }
  function ears() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!computer || !on || !SR || over || Mic.active || !Speech.speaking) return;
    let r; try { r = new SR(); } catch (e) { return; }
    const o = over = { rec: r, cut: false, sending: false }; r.lang = L() === 'en' ? Heard.tag() : (LOCALES[L()] || 'en-US'); r.continuous = r.interimResults = true;
    r.onresult = e => {
      if (over !== o) return; const list = Array.from(e.results).slice(e.resultIndex || 0), text = list.map(x => x[0]?.transcript || '').join(' '), said = mine(text); if (!said) return;
      if (!o.cut) { o.cut = true; const keepOn = on; o.sending = true; Speech.stop(); o.sending = false; on = keepOn; }   // quiet at once
      if (!list.every(x => x.isFinal !== false)) return;
      over = null; try { r.onend = null; r.abort(); } catch (err) { }
      if (mic(said)) { heard(said); return; }                                // "stop listening": the talk is over
      if (stops(said)) { Nav.cancel(); again(120); return; }                 // "stop" while she talks: only be quiet, and listen
      on = true; Chat.put(said, true);
    };
    r.onerror = r.onend = () => { if (over !== o) return; over = null; if (o.cut) again(120); };
    try { r.start(); } catch (e) { over = null; }
  }

  /* ---------- on a computer: how loud is the person? ---------- */
  let stream = null, ctx = null;
  function quiet() { if (stream) { stream.getTracks().forEach(x => x.stop()); stream = null; } if (ctx) { ctx.close().catch(() => { }); ctx = null; } }
  async function loud() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!computer || stream || !AC || !navigator.mediaDevices?.getUserMedia) return;
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      if (!Mic.active) { s.getTracks().forEach(x => x.stop()); return; }
      stream = s; ctx = new AC(); const an = ctx.createAnalyser(); an.fftSize = 512; ctx.createMediaStreamSource(s).connect(an); const b = new Uint8Array(an.fftSize);
      const step = () => {
        if (!Mic.active || !stream) { quiet(); return; }
        an.getByteTimeDomainData(b); let e = 0; for (const x of b) e += ((x - 128) / 128) ** 2; const v = Math.sqrt(e / b.length);
        HimmaFace.level(v < .012 ? 0 : Math.min(1, (v - .012) * 7)); setTimeout(step, 50);
      }; step();
    } catch (e) { quiet(); }   // not allowed or no microphone: the ball still shows "talking" and "quiet"
  }
  const listen = Mic.listen; if (!app) Mic.listen = function () { deaf(); const r = listen.apply(this, arguments); if (this.active) loud(); return r; };

  /* a job was done from the chat: one soft pulse */
  const push = Chat.push; Chat.push = function (m) { const r = push.apply(this, arguments); if (m && m.role === 'bot' && P2.arr(m.cards).some(c => c.ok)) setTimeout(() => HimmaFace.done(), 250); return r; };

  /* the switch, in Voice settings */
  if (!app) { const f = UI.renderFamily; UI.renderFamily = function () {
    f.apply(this, arguments); const e = $('#s-family [data-act=tog-simple]'), card = e && e.closest('.switch')?.parentElement; if (!card || $('#s-family [data-act=tog-keep]')) return; const v = keep();
    card.insertAdjacentHTML('beforeend', `<div class="switch"><div class="t"><b>${h(t('tkT'))}</b><span class="sub">${h(t('tkS'))}</span></div><button class="toggle ${v ? 'on' : ''}" role="switch" aria-checked="${v}" data-act="tog-keep" aria-label="${h(t('tkT'))}"></button></div>`);
  }; }
  Act['tog-keep'] = el => { const S = State.get().settings; S.keepTalking = !keep(); if (!S.keepTalking) end(); State.save(); el.classList.toggle('on', S.keepTalking); el.setAttribute('aria-checked', S.keepTalking); };
  return { heard, missed, again, end, stops, mic, mine, waits, hush, get on() { return on; }, get gap() { return on && gap; }, get listeningOver() { return !!over; } };
})();
