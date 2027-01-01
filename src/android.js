/* Himmapod inside the Android app (APK).
   Only runs when the page is opened by the Himmapod Android app, which adds window.HimmaAndroid.
   It swaps the browser voice and microphone for the phone's own, adds the hands-free talk
   ("Hey Himma" → listen → answer out loud → listen again) and the wake-word settings. */
Object.assign(STR.en, {
  hfAgain: "Sorry, I didn't catch that. Please say it again.", hfBye: 'Okay. Say "Hey Himma" when you need me.', hfDraft: 'I wrote a message for you. It is on the screen.',
  hfChoices: 'You can say: {list}.', hfOr: 'or', hfListening: 'Listening… tap to stop', hfSpeaking: 'Speaking… tap to stop', hfPause: 'One moment… tap to stop', hfThinking: 'Working on it…', hfNoAgent: 'I am in basic mode, so I can only do simple things.',
  wakeTitle: 'Voice wake-up', wakeSub: 'Say "Hey Himma" to start, even with the screen off', wakeOn: 'Listen for "Hey Himma"', wakeOnSub: 'Runs on this phone only. Nothing is recorded or sent.',
  crT: 'If Himmapod closed by itself', crToast: 'Himmapod closed unexpectedly last time.', crSee: 'See why', crNone: 'Himmapod has not closed by itself recently.', crLead: 'This shows why Android closed Himmapod. It has only technical facts (no plan, no names, nothing you said) and stays on this phone. Copy it and send it to the developer if you want help.', crCopy: 'Copy the report', crClear: 'Clear', crCleared: 'Cleared.', crJava: 'Last error inside the app', crNotes: 'Notes', crWhen: '{date} {time}',
  wsOff: 'Off', wsReady: 'Listening for "Hey Himma"', wsStarting: 'Starting…', wsNone: 'Needs a one-time download (about 40 MB).', wsDownloading: 'Downloading the listener… {p}%', wsUnpacking: 'Getting the listener ready…', wsFailed: 'The download failed. Check the internet and try again.',
  sensL: 'How easily she wakes', sensLow: 'Low', sensNormal: 'Normal', sensHigh: 'High', sensHelp: 'Low: only "Hey Himma". High: also wakes on "Himma" in a noisy place.',
  overlayL: 'Let Himmapod open by voice', overlayHelp: 'Allows Himmapod to come to the front when you call her.', batteryL: 'Keep listening when the phone sleeps', batteryHelp: 'Stops the phone from switching the listener off to save battery.',
  allow: 'Allow', allowed: 'Allowed', lastHeard: 'Last heard', wakeTry: 'Now say "Hey Himma".', wakeReboot: 'After the phone restarts, open Himmapod once to start listening again.',
  lockT: 'Phone is locked', lockL: 'While the phone is locked I only talk, and I make no changes. Unlock to see your plan, contacts, letters and family code.', lockBtn: 'Unlock to see more', lockNoChange: 'Unlock your phone first, then I can make that change.', lockSos: 'Emergency card',
  noVoice: 'This phone has no {lang} voice, so I will speak in English. You can add it in Settings → Text-to-speech.', noListenLang: 'This phone cannot listen in this language yet. Try English or Arabic, or add the language in Settings → Google voice typing.',
  noArabicVoice: 'The Arabic voice is not installed on this phone. Add it in Settings → Text-to-speech.', micNeeded: 'Himmapod needs the microphone. Tap Allow when asked.', appVersion: 'App version',
});
Object.assign(STR.ar, {
  hfAgain: 'عذراً، لم أسمعك جيداً. قلها مرة أخرى من فضلك.', hfBye: 'حسناً. قل "هي همّة" عندما تحتاجني.', hfDraft: 'كتبت لك رسالة. هي على الشاشة.',
  hfChoices: 'يمكنك أن تقول: {list}.', hfOr: 'أو', hfListening: 'أستمع… اضغط للإيقاف', hfSpeaking: 'أتحدث… اضغط للإيقاف', hfThinking: 'أعمل على طلبك…', hfNoAgent: 'أنا في الوضع الأساسي، لذلك أستطيع القيام بأشياء بسيطة فقط.',
  wakeTitle: 'التشغيل بالصوت', wakeSub: 'قل "هي همّة" للبدء، حتى والشاشة مطفأة', wakeOn: 'الاستماع إلى "هي همّة"', wakeOnSub: 'يعمل على هذا الهاتف فقط. لا يُسجَّل أو يُرسَل أي شيء.',
  crT: 'إذا أُغلق همّة من تلقاء نفسه', crToast: 'أُغلق همّة بشكل غير متوقع في المرة السابقة.', crSee: 'اعرف السبب', crNone: 'لم يُغلق همّة من تلقاء نفسه مؤخراً.', crLead: 'يوضح هذا سبب إغلاق أندرويد لهمّة. يحتوي على معلومات تقنية فقط (لا خطة ولا أسماء ولا ما قلته) ويبقى على هذا الهاتف. انسخه وأرسله للمطوّر إذا أردت المساعدة.', crCopy: 'انسخ التقرير', crClear: 'مسح', crCleared: 'تم المسح.', crJava: 'آخر خطأ داخل التطبيق', crNotes: 'ملاحظات', crWhen: '{date} {time}',
  wsOff: 'متوقف', wsReady: 'أستمع إلى "هي همّة"', wsStarting: 'جارٍ البدء…', wsNone: 'يحتاج تنزيلاً لمرة واحدة (حوالي 40 ميغابايت).', wsDownloading: 'جارٍ تنزيل أداة الاستماع… {p}%', wsUnpacking: 'جارٍ تجهيز أداة الاستماع…', wsFailed: 'فشل التنزيل. تحقق من الإنترنت وحاول مرة أخرى.',
  sensL: 'سهولة الاستيقاظ', sensLow: 'منخفضة', sensNormal: 'عادية', sensHigh: 'عالية', sensHelp: 'منخفضة: "هي همّة" فقط. عالية: تستيقظ أيضاً على "Himmapod" في مكان صاخب.',
  overlayL: 'السماح لـ Himmapod بالفتح بالصوت', overlayHelp: 'يسمح لـ Himmapod بالظهور عندما تناديها.', batteryL: 'الاستماع أثناء نوم الهاتف', batteryHelp: 'يمنع الهاتف من إيقاف أداة الاستماع لتوفير البطارية.',
  allow: 'سماح', allowed: 'مسموح', lastHeard: 'آخر ما سُمع', wakeTry: 'الآن قل "هي همّة".', wakeReboot: 'بعد إعادة تشغيل الهاتف، افتح Himmapod مرة واحدة ليبدأ الاستماع.',
  lockT: 'الهاتف مقفل', lockL: 'عندما يكون الهاتف مقفلاً أتحدث فقط ولا أُجري أي تغيير. افتح القفل لرؤية خطتك وجهات الاتصال والرسائل ورمز العائلة.', lockBtn: 'افتح القفل لرؤية المزيد', lockNoChange: 'افتح قفل هاتفك أولاً، ثم أستطيع إجراء هذا التغيير.', lockSos: 'بطاقة الطوارئ',
  noVoice: 'لا يوجد صوت بلغة {lang} على هذا الهاتف، لذلك سأتحدث بالإنجليزية. يمكنك إضافته من الإعدادات ← تحويل النص إلى كلام.', noListenLang: 'لا يستطيع هذا الهاتف الاستماع بهذه اللغة بعد. جرّب الإنجليزية أو العربية.',
  noArabicVoice: 'الصوت العربي غير مثبت على هذا الهاتف. أضفه من الإعدادات ← تحويل النص إلى كلام.', micNeeded: 'Himmapod تحتاج الميكروفون. اضغط سماح عند السؤال.', appVersion: 'إصدار التطبيق',
});

const InApp = !!window.HimmaAndroid;
const Native = window.HimmaAndroid || null;
window.HimmaNative = { onPartial() { }, onOffline() { }, onOfflineWords() { }, onWake() { }, onUnlocked() { }, onSpeakDone() { }, onHeard() { }, onListenEnd() { }, onListening() { }, back() { return false; }, onResume() { }, onPermissions() { }, onNoArabicVoice() { }, onNoVoice() { }, onShared() { }, onSms() { }, onSmsPermission() { } };

if (InApp) (() => {
  document.documentElement.classList.add('in-app');

  /* ---------- the phone's voice ---------- */
  let utterance = null, seq = 0;
  /** how fast the phone's voice speaks (new apps). 100 = normal */
  const pace = () => { try { if (typeof Native.speechRate === 'function') Native.speechRate(Math.round(Speech.rate() * 100)); } catch (e) { } };
  function clearVoice() {
    if (utterance) clearTimeout(utterance.timer);
    utterance = null;
    Speech.cue('end');
  }
  // Current APKs signal when a reply is queued. Wait for real playback even on a slow phone.
  HimmaNative.onSpeakQueued = id => {
    if (utterance?.id === id) clearTimeout(utterance.timer);
  };
  HimmaNative.onSpeakStart = id => {
    if (!utterance || utterance.id !== id || !utterance.text) return;
    clearTimeout(utterance.timer);
    Speech.cue('start', utterance.text);
    utterance.text = '';
  };
  HimmaNative.onSpeakRange = (id, start) => {
    if (!utterance || utterance.id !== id || !Number.isInteger(start) || start < 0 || start >= utterance.size) return;
    HimmaNative.onSpeakStart(id);
    Speech.cue('boundary', '', start);
  };
  // Private words (Natural.secret, or secret = the whole text): only a voice that is installed on the phone, in pieces that speakLocal takes.
  // An old app without speakLocal cannot say which voice it uses: it reads them as before.
  const speakOwn = function (text, onDone, reply, all) {
    this.run++; clearVoice(); const run = this.run, parts = Natural.split(text), lang = speechTag(text).split('-')[0]; let i = 0;
    Said.begin(text, { done: onDone, reply, secret: all || undefined }); pace();
    this.reply = reply || null; this.speaking = true;
    const missing = () => {   // no such voice: only what is not private is said, the rest stays on the screen
      const open = all || L() !== 'en' ? '' : Natural.safe(parts.slice(i).join(' ')); if (open && !Natural.secret(open)) Speech.speak(open, onDone, reply);
      else if (Hands.on) Hands.stop(); else Speech.stop();   // nothing was heard, so nothing goes on by itself
      voiceNotice('own');
    };
    const next = () => {
      if (run !== Speech.run) return; const id = 'step' + (++seq), p = parts[i];
      utterance = { id, onDone, said: text, text: p, size: p.length, onMissing: missing, next: i + 1 < parts.length ? () => { i++; next(); } : null };
      utterance.timer = setTimeout(() => HimmaNative.onSpeakStart(id), 550);
      try { Native.speakLocal(p, lang, id); } catch (e) { HimmaNative.noLocalStep(id); }
    };
    next(); this.paint(); Hands.paint();
  };
  Speech.speak = function (text, onDone, reply, secret) {
    text = String(text || '').trim(); if (!text) { if (onDone) onDone(); return; }
    if (typeof Native.speakLocal === 'function' && (secret === true || Natural.secret(text))) { speakOwn.call(this, text, onDone, reply, secret === true); return; }
    this.run++; clearVoice();
    Said.begin(text, { done: onDone, reply, secret }); pace();
    const id = 's' + (++seq);
    utterance = { id, onDone, said: text, text: text.slice(0, 20000), size: Math.min(text.length, 20000) };
    this.reply = reply || null; this.speaking = true; this.paint(); Hands.paint();
    // Old APKs can report only completion. Ignore late starts after Stop or another reply.
    utterance.timer = setTimeout(() => HimmaNative.onSpeakStart(id), 550);
    const lang = ({ 'ar-AE': 'ar', 'ur-PK': 'ur', 'hi-IN': 'hi', 'fil-PH': 'tl', 'ml-IN': 'ml' })[speechTag(text)] || 'en';
    try { Native.speak(text, lang, id); } catch (e) { HimmaNative.onSpeakError(id); }
  };
  // Private step text may only reach an installed, non-network voice.
  // This path never passes its contents to Himma's speech or animation callbacks.
  Speech.localStep = function (text, lang, done, missing) {
    if (typeof Native.speakLocal !== 'function' || document.hidden || Lock.on) { missing(); return; }
    if (Hands.on || Mic.active) Hands.stop();
    const id = 'step' + (++seq);
    utterance = { id, onDone: () => { done(); if (!Hands.on) Native.endConversation(); }, onMissing: missing, text: '', size: 0 };
    this.speaking = true;
    try { Native.speakLocal(text, lang, id); } catch (e) { HimmaNative.noLocalStep(id); }
  };
  HimmaNative.noLocalStep = id => {
    if (id !== utterance?.id || !utterance.onMissing) return;
    const missing = utterance.onMissing;
    clearVoice(); Speech.speaking = false; missing();
    if (!Hands.on && !Speech.speaking) Native.endConversation();
  };
  Speech.stop = function () {
    if (this.speaking) Said.mark(); else Said.job = null;
    this.run++; const was = this.speaking; this.speaking = false; clearVoice();
    try { Native.stopSpeaking(); } catch (e) { }
    this.paint(); Hands.paint(); if (was && !Hands.on) Native.endConversation();
  };
  HimmaNative.onSpeakDone = (id) => {
    if (!utterance || utterance.id !== id) return;
    if (utterance.next) { const go = utterance.next; clearVoice(); go(); return; }   // the next piece of a private text
    const u = utterance; if (u.ending) return; u.ending = true;
    const end = () => {
      if (utterance !== u) return; const cb = u.onDone; clearVoice(); Said.end();
      Speech.speaking = false; Speech.paint(); Hands.paint();
      if (cb) cb(); else if (!Hands.on) Native.endConversation();
    };
    end();   // in a talk the microphone opens one second later (Hands.listen)
  };
  HimmaNative.onSpeakError = id => {
    if (!utterance || utterance.id !== id) return;
    if (utterance.onMissing) { HimmaNative.noLocalStep(id); return; }
    // A failed read-back must never resume listening or trigger a pending action.
    if (Hands.on) Hands.stop(); else Speech.stop();
    voiceNotice('playback');
  };
  let warnedAr = false;
  HimmaNative.onNoArabicVoice = () => { if (!warnedAr) { warnedAr = true; UI.toast(t('noArabicVoice'), 6000); } };
  const warnedLang = {}; const LNAME = { ur: 'اردو (Urdu)', hi: 'हिन्दी (Hindi)', tl: 'Tagalog', ml: 'മലയാളം (Malayalam)' };
  HimmaNative.onNoVoice = (lang) => { if (!warnedLang[lang]) { warnedLang[lang] = true; UI.toast(t('noVoice', { lang: LNAME[lang] || lang }), 7000); } };

  /* ---------- the phone's ears ---------- */
  Mic.ok = () => true;
  Mic.listen = function (onText, onEnd) {
    if (this.active) { try { Native.stopListening(); } catch (e) { } micDone(); return; }
    Turn.ear();   // her voice ends before the microphone opens
    this.active = true; this.again = false; this._w = this._s = ''; this._n = 0;
    Wait.start(() => { try { Native.stopListening(); } catch (e) { } const [f] = micDone(); if (f) f(Mic._w); },
      () => { try { Native.stopListening(); } catch (e) { } const [, e] = micDone(); Mic.again = true; Cue.play('stop'); if (Hands.on) Hands.stop(); else { if (e) e('quiet'); Native.endConversation(); } Himma.paintVoice?.(); });
    this._w = ''; this._t = onText; this._e = onEnd; Hands.paint();
    try { Native.listen(Heard.ear()); } catch (e) { HimmaNative.onListenEnd('unavailable'); }   // 'en-PH' and so on: an old app takes every unknown word as en-US
  };
  // The phone closes its microphone after a short silence. Open it again without a sound while there is time.
  const reopen = () => { Mic._s = Mic._w; Mic._o = Date.now(); setTimeout(() => { if (!Mic.active || !Wait.more()) return; try { if (typeof Native.listenMore === 'function') Native.listenMore(Heard.ear()); else Native.listen(Heard.ear()); } catch (e) { HimmaNative.onListenEnd('unavailable'); } }, 120); };
  const micDone = () => { Mic.active = false; Wait.stop(); const t2 = Mic._t, e2 = Mic._e; Mic._t = Mic._e = null; Hands.paint(); return [t2, e2]; };
  HimmaNative.onListening = () => Mic.opened();   // the phone hears now: the page plays its own soft sound (Cue in himma.js)
  HimmaNative.onMicLevel = level => {
    if (Mic.active && Number.isInteger(level)) Wait.sound(level);   // the voice itself, also when the words come late
    if (!Hands.on || !Mic.active || Lock.on || document.hidden || UI.tab !== 'ask') return;
    if (Number.isInteger(level) && level >= 0 && level <= 10) HimmaFace.level?.(level / 10);
  };
  HimmaNative.onPartial = (text) => { if (!Mic.active || !String(text || '').trim()) return; Mic.opened(); Mic._w = [Mic._s, String(text).trim()].filter(Boolean).join(' '); Wait.words(Mic._w); Live.words(Mic._w); };
  Mic.take = () => { const text = Mic._w; if (!Mic.active || !(text || Live.kept)) return; try { Native.stopListening(); } catch (e) { } if (text) { const [f] = micDone(); if (f) f(text); } else { micDone(); if (Hands.on) Hands.stop(); Live.give(); } };
  HimmaNative.onOffline = () => { if (Mic.active) { Live.note = t('lwPhone'); Live.draw(); } };   // the phone itself writes the words now
  /** others = a JSON list of the phone's other guesses (new apps). An old app sends only the text. */
  HimmaNative.onHeard = (text, others) => {
    if (!Mic.active) return; const now = String(text || '').trim(), all = now ? [Mic._s, now].filter(Boolean).join(' ') : Mic._w; Mic._w = all; Heard.app(all, now ? others : '', Mic._s); Wait.words(all); Live.words(all);
    // The phone closed its microphone. That is not the end of what a person says: listen on until the voice was really quiet (Wait).
    if (all && typeof Native.listenMore === 'function' && Wait.open() && !Wait.now(all) && !Talk.stops(all)) { reopen(); return; }
    const [f] = micDone(); if (f) f(all);
  };
  HimmaNative.onListenEnd = (why) => {
    if (!Mic.active) return;  // late callback after Stop
    if (why === 'language' && Heard.fall()) { reopen(); return; }   // My English is not on this phone: the same listening once more with en-US, quietly
    if (why === 'closed') { if (Hands.on) Hands.stop(); else { const [, e] = micDone(); if (e) e(why); } return; }   // the app is not in front any more
    if ((why === 'nomatch' || why === 'busy') && !document.hidden) {
      if (Mic._w && !Wait.more()) { const [f] = micDone(); if (f) f(Mic._w); return; }
      Mic._n = Date.now() - (Mic._o || 0) < 500 ? (Mic._n || 0) + 1 : 0;
      if (Wait.more() && Mic._n < 5) { reopen(); return; }   // only silence: she goes on listening
      if (Mic._w) { const [f] = micDone(); if (f) f(Mic._w); return; }
    }
    const [, e] = micDone(), heard = Live.text();
    if (why === 'network' || heard && !isOnline()) { if (e) e(why); Live.hold(heard, false); if (!Hands.on) Native.endConversation(); return; }
    if (why === 'denied') voiceNotice('denied');
    else if (why === 'language') UI.toast(t('noListenLang'), 7000);
    else if (why === 'nomatch' || why === 'busy') {
      // On the first miss Hands already asks aloud for another try.
      if (!Hands.on || Hands.misses > 0) voiceNotice('missed');
    } else voiceNotice('unsupported');
    if (e) e(why); else if (!Hands.on) Native.endConversation();
  };

  /* ---------- hands-free talk ---------- */
  // the words that end a talk are in talk.js (Talk.stops)
  /** the talk is what the person sees: no sheet, card, map or other page in front of it */
  const here = () => UI.tab === 'ask' && !UI.sheetOpen && !FS.isOpen() && !Board.isOpen() && !Tour.isOpen() && (!$('#ecard').classList.contains('show') || !!State.get().chat.slice(-1)[0]?.safety) && !(typeof CMap !== 'undefined' && CMap.isOpen()) && !Park.isOpen();
  const inFront = () => { try { return typeof Native.inFront !== 'function' || !!Native.inFront(); } catch (e) { return true; } };
  const Hands = {
    on: false, gap: 0, quietAt: 0, turn: 0, misses: 0, bar: null, soft: 0, check: 0, goOn: 0, cut: false, partAt: 0,
    /** no waiting microphone any more: a tap, a stop, another page, or the person has answered in another way */
    calm() { clearTimeout(this.gap); this.gap = 0; this.quietAt = 0; },
    /** a tap on her in that second: she listens at once */
    now() { this.calm(); this.listen(); },
    start() {
      if (this.on) return; this.calm(); this.on = true; this.turn++; this.misses = 0; this.goOn = 0; this.cut = false; this.false_ = Math.min(this.false_, 1); Wait.call = false; Flow.warm();   // a new talk: the phone may listen for a voice over hers again, more carefully
      if (UI.sheetOpen) UI.closeSheet();
      if (UI.tab !== 'ask') UI.go('ask');
      this.paint(); this.listen();
    },
    /** after: she listens again after her own answer. Then the page must still be the talk, and in front. */
    listen(after) {
      if (!this.on || Mic.active) return; clearTimeout(this.gap); this.gap = 0;
      // she has just finished: one second of quiet first. A stop, a tap or a new talk in that second cancels it.
      const left = this.quietAt ? this.quietAt + Turn.GAP - Date.now() : 0, turn = this.turn;
      if (left > 0) { this.gap = setTimeout(() => { this.calm(); if (this.on && turn === this.turn && !Speech.speaking && !this.thinking) this.listen(after); }, left); this.paint(); return; }
      this.quietAt = 0;
      if (after && (!here() || !inFront())) { this.stop(); return; }   // a sheet, another page or another app came in between: no microphone there
      Mic.listen(text => this.heard(text), why => {
        if (!this.on) return;
        if ((why === 'nomatch' || why === 'busy') && this.misses++ < 1) { this.say(t('hfAgain'), () => this.listen()); return; }
        this.stop();
      });
    },
    say(text, then, phoneOnly, reply) { const turn = this.turn, f = () => { if (!this.on || turn !== this.turn) return; if (!this.cut) this.quietAt = Date.now() - (Quiet.on ? 500 : 0); if (then) then(); }; this.calm(); if (Quiet.on) { setTimeout(f, 500); return; } if (reply?.deviceOnly) Speech.speak(text, f, reply, true); else Speech.himma(text, f, reply); },
    async heard(text, fromTap) {
      if (!this.on) return; this.calm(); this.misses = 0; Wait.call = true; clearTimeout(this.check); this.soft = 0; const over = this.cut; this.cut = false; this.goOn = 0;
      // "Cancel" or "No" said as the answer to Himmapod's own question is an answer, not "stop talking"
      const lastBot = State.get().chat.slice().reverse().find(m => m.role === 'bot');
      const isAnswer = fromTap || Support.has('speech') && /^(?:thank you|thanks|yes|no)$/i.test(Does.norm(text)) || OpenQuestion.control(text) || !!(Himma.pending && HimmaActions.reply(text)) || !!(lastBot && lastBot.choices && lastBot.choices.some(c => c.toLowerCase() === String(text).trim().toLowerCase().replace(/[.!]$/, '')));
      // "wait" or "hold on", and "stop" said over her voice: she is quiet and listens on. Nothing is sent.
      if (!fromTap && !isAnswer && !Msg.live() && !Talk.mic(text) && (Talk.waits(text) || over && Talk.hush(text))) { Nav.cancel(); this.listen(true); return; }
      if (Talk.mic(text) || !isAnswer && !Msg.live() && Talk.stops(text)) { Nav.cancel(); State.get().chat.push({ role: 'me', text }); State.save(); UI.renderAsk(); this.say(t('hfBye'), () => this.stop()); return; }
      const mark = State.get().chat.slice(-1)[0], turn = this.turn;
      this.thinking = true; this.paint();
      let response;
      try { response = await Chat.put(text); } catch (e) { }
      if (turn !== this.turn) return;   // stopped, and a new talk began while this answer was still on its way: it is on the screen, she does not say it over the person
      this.thinking = false; this.paint();
      if (!this.on) return;
      if (response && response.again) { Speech.himma(response.say, () => { if (this.on) { this.quietAt = Date.now(); this.listen(true); } }, response.again.role ? response.again : undefined); return; }   // "say it again": the same answer once more, also when her voice is off
      // A local navigation question stays off the chat record and uses only the phone voice.
      if (response && response.himma) {
        // a task is running: she says so, and listens again when she has a question or is done (Task.tell)
        this.say(response.himma, () => { if (Task.busy()) { this.thinking = true; this.paint(); } else this.listen(true); }, true, response.deviceOnly ? { deviceOnly: true, priv: 1 } : undefined);
        return;
      }
      const st = State.get(); const at = st.chat.lastIndexOf(mark); const fresh = st.chat.slice(at < 0 ? st.chat.map(m => m.role).lastIndexOf('me') + 1 : at + 1);   // not by counting: a full chat drops its oldest messages
      const last = fresh.reverse().find(m => m.role === 'bot');
      // the AI wrote a message: read it back with the name and ask, so someone who can't see the screen can check it
      if (last && !last.local && !Lock.on && last.drafts && last.drafts.length) { const done = P2.arr(last.cards).filter(c => c.ok).map(c => c.text).join('. '); const r = Msg.fromDraft(last.drafts[0]); Msg.post({ ...r, say: [done, r.say || r.text].filter(Boolean).join('. ') }); UI.renderAsk(); const draft = st.chat.slice(-1)[0]; this.say(Msg.speech(draft), () => this.listen(true), true, draft); return; }
      // A requested phrase is already being read by the local voice.
      if (last?.phrase && !last.ear) { this.park(true); return; }
      if (last && last.local) {
        const act = Msg.next; Msg.next = null;
        const tell = (m) => this.say(Msg.speech(m), () => { if (m.open) { Msg.open(m.open); this.stop(); } else this.listen(true); }, true, m);
        if (!act) return tell(last);
        // SMS: say it, let the phone send it (or ask for the permission), then say how it went
        Msg.pending = act; this.say(Msg.speech(last), async () => { Msg.pending = null; this.thinking = true; this.paint(); const r = await Msg.after(act); this.thinking = false; this.paint(); if (r) { Msg.post(r); UI.renderAsk(); } if (!this.on) return; if (r) tell(State.get().chat.slice(-1)[0]); else this.listen(true); }, true, last); return;
      }
      let reply = last ? Chat.words(last) : t('rUnknown');
      if (last && last.cards) { const done = last.cards.filter(c => c.ok).map(c => c.text); if (done.length) reply += '. ' + done.join('. '); }
      if (last && last.drafts && last.drafts.length) reply += '. ' + t('hfDraft');
      const q = last && last.asks && last.asks.find(x => !x.done); if (q) {
        const question = q.plain ? q.text : t('msAskT') + ' ' + q.text;
        reply = [reply && reply.replace(/([^.!?])$/, '$1.'), question].filter(Boolean).join(' ');
      }   // the answer "yes" or "no" is heard next
      if (last && last.choices && last.choices.length > 1) { const c = window.VoiceFirst?.on() ? last.choices.slice(0, 3) : last.choices; reply += ' ' + t('hfChoices', { list: c.slice(0, -1).join(L() === 'ar' ? '، ' : ', ') + ' ' + t('hfOr') + ' ' + c[c.length - 1] }); }
      this.say(reply, () => this.listen(true), false, last);
    },
    /** She is talking and the person wants to say something: quiet at once, then listen. A message waiting to be sent is cancelled, never sent.
        soft = the phone only heard something loud (Voice.kt), no word yet. When no word follows, it was not said to her (a door, a cough, the TV,
        her own echo): she goes on from the sentence where she stopped. A tap, "stop" or "wait" is never soft. */
    cutIn(soft) {
      Nav.cancel(); if (!this.on || !Speech.speaking) return; if (Msg.pending) { this.stop(); return; }
      this.calm(); clearTimeout(this.check); this.cut = true; this.soft = 0; Speech.stop(); this.paint();
      setTimeout(() => { if (this.on && !Mic.active && !Speech.speaking && !this.thinking) this.listen(); }, 60);
      if (soft === true) { const at = this.soft = Date.now(); this.check = setTimeout(() => this.unsure(at), this.SURE); }
    },
    SURE: 1800,
    /** a moment after a loud sound: were there words? */
    unsure(at) {
      if (!this.on || this.soft !== at) return;
      if (Mic._w) { this.soft = 0; this.false_ = 0; return; }   // words: a person. She stays quiet and listens.
      if (Mic.active && Date.now() - Wait.loud < 350 && Date.now() - at < 3000) { this.check = setTimeout(() => this.unsure(at), 250); return; }   // a voice right now: a little longer
      this.soft = 0; this.false_++;
      if (!Mic.active || Speech.speaking || this.thinking || this.goOn >= 2 || !Speech.again.can()) return;   // nothing is left to say, or she went on twice already: she just listens
      this.goOn++; this.cut = false; try { Native.stopListening(); } catch (e) { } micDone();   // one microphone, and never while she speaks
      if (!Speech.again()) this.listen();
    },
    /** another voice begins while she listens (a reminder that is due, a tap on "Listen"): the microphone closes and the talk ends. That voice goes on. */
    park(end) { if (!this.on) return; this.calm(); this.on = this.thinking = false; Wait.call = false; clearTimeout(this.check); this.soft = 0; Flow.off(); if (Mic.active) { try { Native.stopListening(); } catch (e) { } micDone(); } this.paint(); if (end && !Speech.speaking) Native.endConversation(); },
    /** her voice was switched off in the middle: she is quiet, and the talk goes on with listening */
    hush() { if (Msg.pending) { this.stop(); return; } this.calm(); Flow.off(); Speech.stop(); this.paint(); setTimeout(() => { if (this.on && !Mic.active && !Speech.speaking && !this.thinking) this.listen(); }, 60); },
    /** "stop", "wait" or "cancel" while she talks. Only those words, heard on the phone itself. */
    ears() {
      const want = this.on && Speech.speaking && !Mic.active && !Lock.on; if (want === !!this.open) return;
      // any voice that is louder than her own echo (Voice.kt). Two false alarms: only the words "stop", "wait" and "cancel" then.
      const any = typeof Native.earsStart === 'function' && this.false_ < 2 && State.get().settings.cutIn !== false; if (want && any && (!Speech.voicing || Date.now() - this.partAt < this.LATE)) return;   // it learns how loud she is, so she must be heard first. A moment later, so that her first word is never disturbed.
      this.open = want;
      try {
        if (want) { this.any = any; if (any) { Native.earsStart(this.false_); this.part(); } else if (Native.bargeStart) Native.bargeStart(); } else { if (this.any) Native.earsStop(); else if (Native.bargeStop) Native.bargeStop(); }
      } catch (e) { } },
    false_: 0,
    /** a new part of her answer begins: the phone learns again how loud she is (new apps) */
    part() { this.partAt = Date.now(); try { if (this.open && this.any && typeof Native.earsPart === 'function') Native.earsPart(); } catch (e) { } },
    stop() {
      const was = this.on; this.calm(); this.on = false; this.thinking = false; Wait.call = false; clearTimeout(this.check); this.soft = 0; this.cut = false; Flow.off();
      if (Msg.pending) { const s = Msg.pending.sms; Msg.pending = null; Msg.cur = null; if (s) { Msg.post({ text: t('mgCancel') }); UI.renderAsk(); } }   // stopped before the phone was asked to send
      if (Mic.active) { try { Native.stopListening(); } catch (e) { } micDone(); }
      if (Speech.speaking || Speech.reply) Speech.stop();
      this.paint(); if (was) Native.endConversation();
    },
    paint() {
      if (!this.bar) { const b = document.createElement('button'); b.id = 'handsBar'; b.type = 'button'; b.addEventListener('click', () => this.stop()); document.body.appendChild(b); this.bar = b;
        // Keep the hands-free Stop control outside the app for locked phones.
        if (typeof ResizeObserver !== 'undefined') {
          const size = new ResizeObserver(() => {
            document.body.style.setProperty('--hm-hands', b.offsetHeight + 'px');
          });
          size.observe(b);
        }
      }
      this.ears();
      const show = this.on; this.bar.hidden = !show;
      if (show) { const ear = Mic.active && Mic.open !== false, key = Speech.speaking ? 'hfSpeaking' : ear ? 'hfListening' : Mic.active || this.gap ? 'hfPause' : 'hfThinking'; this.bar.className = ear ? 'live' : ''; this.bar.innerHTML = `${ear ? ICON.mic : Speech.speaking ? ICON.speak : '<span class="spin"></span>'}<span>${h(t(key))}</span>`; }
      ['#micBtn', '#bigMic'].forEach(s => { const el = $(s); if (el) el.classList.toggle('on', this.on); });
    },
  };
  window.Hands = Hands;
  // The phone starts to measure a moment after her voice has started, so her first word is never disturbed.
  { const c = Speech.cue; Speech.cue = function (kind) { const v = c.apply(this, arguments); if (kind === 'start') { if (!Hands.open) Hands.partAt = Date.now(); else Hands.part(); setTimeout(() => Hands.ears(), Hands.LATE + 20); } return v; }; }
  Hands.LATE = 320; Hands.FIRST = 900;
  /** Something loud while she talks (Voice.kt measures loudness only). It does not count:
      - between two parts of her answer, and in the first moment of each part (her own voice comes back: the phone learns it again),
      - while the answer is still being written (nothing could be done with the words: a tap, "stop" or "wait" still stop her).
      Otherwise she is quiet at once and listens. No word within about 2 seconds: she goes on (Hands.unsure). */
  HimmaNative.onVoice = () => {
    if (!Hands.on || !Speech.speaking || Mic.active) return;
    if (!Speech.voicing || Hands.thinking || Date.now() - Hands.partAt < Hands.FIRST) { Hands.open = false; Hands.partAt = Date.now(); setTimeout(() => Hands.ears(), Hands.LATE + 30); return; }
    Hands.cutIn(true);
  };
  HimmaNative.onBarge = word => { const said = utterance ? utterance.said : Recorded.now || Natural.now; if (Hands.on && Speech.speaking && said && !new RegExp('\\b' + String(word).replace(/[^a-z]/g, '') + '\\b', 'i').test(said)) Hands.cutIn(); };   // not when she says that word herself
  Act['mic'] = () => { if (Hands.on) Hands.stop(); else Hands.start(); };
  // a tapped answer during the hands-free talk counts as what the person said
  Act['choice'] = (el) => { const text = el.dataset.text; if (!text) return; if (Hands.on) { if (Mic.active) { try { Native.stopListening(); } catch (e) { } micDone(); } if (Speech.speaking || Speech.reply) Speech.stop(); Hands.heard(text, true); } else Chat.ask(text); };
  const _renderAsk = UI.renderAsk; UI.renderAsk = function () { _renderAsk.call(this); Hands.paint(); };

  /* ---------- locked phone: voice only ----------
     "Hey Himma" can open Himmapod over the lock screen. Then anyone nearby could see the plan, so while the phone
     is locked only the voice talk and the emergency card (like Medical ID) can be used, and the agent makes no changes. */
  const Lock = {
    on: false, el: null,
    set(on) {
      this.on = !!on; document.body.classList.toggle('phone-locked', this.on);
      if (!this.el) { const d = document.createElement('div'); d.id = 'lockCover'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); document.body.appendChild(d); this.el = d; }
      this.el.hidden = !this.on; if (!this.on) return;
      FS.stopRead();
      if (UI.sheetOpen) UI.closeSheet();
      if (typeof Board !== 'undefined' && Board.isOpen()) Board.close(); if (typeof CMap !== 'undefined' && CMap.isOpen()) CMap.close(); if (Park.isOpen()) Park.close(); if (typeof Lost !== 'undefined' && Lost.isOpen()) Lost.close(); if (MyCard.isOpen()) MyCard.close(); if (HelpCard.isOpen()) HelpCard.close();
      if (typeof Pro !== 'undefined' && Pro.cur) Pro.hide();
      this.el.innerHTML = `<div class="in"><div class="lkic">${ICON.mic}</div><h1>${h(t('lockT'))}</h1><p>${h(t('lockL'))}</p>
        <button class="btn block primary" data-act="lock-unlock">${h(t('lockBtn'))}</button>
        <button class="btn block sos" data-act="open-ecard">${ICON.sos}<span>${h(t('lockSos'))}</span></button></div>`;
    },
  };
  window.Lock = Lock;
  // opened by voice from a cold start: cover straight after the first draw (same task, so nothing flashes)
  const coverIfLocked = () => { try { if (State.get() && State.get().onboarded && Native.isLocked && Native.isLocked()) Lock.set(true); } catch (e) { } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', coverIfLocked); else coverIfLocked();
  Act['lock-unlock'] = () => { try { Native.unlock(); } catch (e) { } };
  HimmaNative.onUnlocked = () => { Lock.set(false); UI.render(); };
  HimmaNative.onShared = (text) => { if (Lock.on) return; if (typeof CMap !== 'undefined') CMap.shared(text); };   // Google Maps → Share → Himmapod
  // while locked, the agent may answer and read the plan aloud, but nothing is changed
  const _apply = Actions.apply;
  Actions.apply = function (list, o) {
    if (!Lock.on) return _apply.call(this, list, o);
    const keep = P2.arr(list).filter(a => a && a.type === 'open' && a.what === 'emergency'); const out = _apply.call(this, keep);
    if (P2.arr(list).length > keep.length) out.cards.push({ ok: false, text: t('lockNoChange') }); return out;
  };
  HimmaNative.onWake = (locked) => {
    if (!State.get().onboarded) return;
    if ($('#ecard').classList.contains('show')) ECard.close();
    let lk = locked === true; try { if (locked === undefined) lk = !!Native.isLocked(); } catch (e) { }
    FS.stopRead(); Lock.set(lk); Hands.stop(); Hands.start();
  };
  HimmaNative.back = () => {
    if (Lock.on && $('#ecard').classList.contains('show')) { ECard.close(); return true; }
    if (Lock.on) { if (Hands.on) Hands.stop(); return false; }
    if (Hands.on) { Hands.stop(); return true; }
    if (UI.sheetOpen) { UI.closeSheet(); return true; }
    if (typeof Tour !== 'undefined' && Tour.isOpen()) { Tour.end(); return true; }
    if (MyCard.isOpen() && MyCard.turned) { Act['mc-turn'](); return true; }
    if (MyCard.isOpen() && HelpCard.isOpen()) { if (MyCard.el.compareDocumentPosition(HelpCard.el) & 4) HelpCard.close(); else MyCard.close(); return true; }   // the one on top
    if (MyCard.isOpen()) { MyCard.close(); return true; }
    if (HelpCard.isOpen()) { if (HelpCard.view === 'show' && !HelpCard.one) Act['hc-edit'](); else HelpCard.close(); return true; }
    if (typeof Board !== 'undefined' && Board.isOpen()) { Board.close(); return true; }
    if (typeof FS !== 'undefined' && FS.isOpen()) return FS.back();
    if (typeof CMap !== 'undefined' && CMap.isOpen()) { CMap.close(); return true; }
    if (Park.isOpen()) { if (Park.adding) Park.stopAdd(); else Park.close(); return true; }
    if (typeof Lost !== 'undefined' && Lost.isOpen()) { Lost.close(); return true; }
    if ($('#ecard').classList.contains('show')) {
      ECard.close();
      // An emergency response opens the card as its only task. Return to the portrait directly.
      if (UI.tab === 'ask' && !Himma.front && !$('#askInput').value && (State.get().chat.slice(-1)[0]?.text === t('rEmergency') || State.get().chat.slice(-1)[0]?.safety)) Himma.back();
      return true;
    }
    // A sent message is still a conversation even after the typing flag has been cleared.
    if (UI.tab === 'ask' && Himma.back()) return true;
    if (Easy.back() || Easy.up()) return true;
    if (UI.tab !== 'today') { UI.go('today'); return true; }
    return false;
  };
  // Himmapod only comes to the front over a locked phone when it was woken by voice, so a locked resume always means voice-only
  HimmaNative.onResume = (locked) => { if (locked === true && !Lock.on) Lock.set(true); else if (locked === false && Lock.on) { Lock.set(false); UI.render(); } if (UI.wakeSheet) UI.wakeSheet(); };
  HimmaNative.onPermissions = () => { if (UI.wakeSheet) UI.wakeSheet(); };

  /* ---------- Family → Voice wake-up ---------- */
  const status = () => { try { return JSON.parse(Native.wakeStatus()); } catch (e) { return {}; } };
  const stateText = (s) => !s.wanted ? t('wsOff') : s.state === 'downloading' ? t('wsDownloading', { p: s.percent || 0 }) : s.state === 'unpacking' ? t('wsUnpacking') : s.state === 'failed' ? t('wsFailed') : s.state === 'none' ? t('wsNone') : s.listening ? t('wsReady') : t('wsStarting');
  const _renderFamily = UI.renderFamily;
  UI.renderFamily = function () {
    _renderFamily.call(this);
    const lists = $$('#s-family .list'); const last = lists[lists.length - 1]; const s = status();
    if (last) last.insertAdjacentHTML('afterbegin', this.item({ act: 'wake-settings', icon: ICON.mic, title: t('wakeTitle'), sub: h(stateText(s)), end: ICON.chev }));
    const about = $('#s-family [data-act=about] .sub'); if (about) about.textContent = `v${APP.version} · ${t('appVersion')} ${Native.version()}`;
  };
  /* ---------- why Himmapod closed by itself (Android's own record; technical facts only) ---------- */
  const crashRep = () => { try { return JSON.parse(Native.crashReport()); } catch (e) { return null; } };
  /** closed for memory while nobody used it: every phone does that. No warning */
  const calm = x => /memory/.test(x.reason) && !!x.where && x.where !== 'open';
  const badSince = (r) => { let seen = 0; try { seen = Native.crashSeen(); } catch (e) { } return r ? P2.arr(r.exits).filter(x => x.bad && !calm(x) && x.at > seen) : []; };
  const when = (ms) => { const d = new Date(ms); return t('crWhen', { date: fmtDate(dkey(d), { abs: true }), time: fmtTime(`${pad(d.getHours())}:${pad(d.getMinutes())}`) }); };
  Act['crash-report'] = () => {
    const r = crashRep() || {}; const exits = P2.arr(r.exits).filter(x => x.bad); const notes = P2.arr(r.notes);
    const text = [`Himmapod ${APP.version} / app ${r.app || '?'} / Android ${r.android || '?'} / ${r.device || '?'}`, ...P2.arr(r.exits).map(x => `${new Date(x.at).toISOString()} ${x.reason}${x.where ? ` (${x.where}, ${x.mb || '?'} MB)` : ''}${x.detail ? ': ' + x.detail : ''}`), r.java ? '--- last error ---\n' + r.java : '', ...notes.map(n => `${new Date(n.at).toISOString()} note: ${n.text}`)].filter(Boolean).join('\n');
    UI.sheet(t('crT'), `<p class="muted">${h(t('crLead'))}</p>
      ${exits.length ? `<ol class="mslog" style="margin-top:12px">${exits.map(x => `<li class="${calm(x) ? '' : 'k-no'}"><span class="mi" aria-hidden="true">${calm(x) ? 'ℹ️' : '⚠️'}</span><span class="mt"><b>${h(when(x.at))} · ${h(x.reason)}</b>${x.where ? `<span>${h(t(x.where === 'open' ? 'crOpen' : calm(x) ? 'crCalm' : 'crBack'))}</span>` : ''}${x.detail ? `<span class="why" dir="ltr">${h(x.detail)}</span>` : ''}</span></li>`).join('')}</ol>` : `<div class="alert ok" style="margin-top:12px">${ICON.check}<div>${h(t('crNone'))}</div></div>`}
      ${r.java ? `<span class="lbl" style="margin-top:12px;display:block">${h(t('crJava'))}</span><pre class="crpre" dir="ltr">${h(r.java)}</pre>` : ''}
      ${notes.length ? `<span class="lbl" style="margin-top:12px;display:block">${h(t('crNotes'))}</span><pre class="crpre" dir="ltr">${h(notes.map(n => `${when(n.at)} ${n.text}`).join('\n'))}</pre>` : ''}`,
      [{ label: t('crClear'), onClick: () => { try { Native.crashClear(); } catch (e) { } UI.toast(t('crCleared')); } }, { label: t('crCopy'), cls: 'primary', onClick: () => { P2.copy(text); return false; } }]);
  };
  // once per start: tell the family if Android closed Himmapod by itself since they last looked
  setTimeout(() => { try { if (!State.get() || !State.get().onboarded || typeof Native.crashReport !== 'function') return; if (badSince(crashRep()).length) UI.toast(t('crToast'), 8000, { label: t('crSee'), fn: () => Act['crash-report']() }); } catch (e) { } }, 4000);

  let poll = null;
  Act['wake-settings'] = () => {
    const sw = (id, on, title, sub) => `<div class="switch"><div class="t"><b>${h(title)}</b><span class="sub">${h(sub)}</span></div><button class="toggle ${on ? 'on' : ''}" id="${id}" role="switch" aria-checked="${!!on}" aria-label="${h(title)}"></button></div>`;
    const perm = (id, ok, title, help) => `<div class="switch"><div class="t"><b>${h(title)}</b><span class="sub">${h(help)}</span></div>${ok ? `<span class="tag active">${h(t('allowed'))}</span>` : `<button class="btn sm primary" id="${id}">${h(t('allow'))}</button>`}</div>`;
    const draw = () => {
      const s = status(); const body = $('#sheetBody'); if (!body || !UI.sheetOpen || !$('#wkOn')) { clearInterval(poll); poll = null; UI.wakeSheet = null; return; }
      $('#wkState').className = `alert ${s.wanted && s.listening ? 'ok' : s.state === 'failed' ? 'warn' : 'info'}`;
      $('#wkState').innerHTML = `${s.wanted && s.listening ? ICON.check : ICON.info}<div><b>${h(stateText(s))}</b>${s.wanted && s.listening ? `<div class="small" style="color:inherit">${h(t('wakeTry'))}</div>` : ''}</div>`;
      $('#wkHeard').textContent = [s.heard ? `${t('lastHeard')}: "${s.heard}"` : '', s.wanted && s.error && !s.listening ? s.error : ''].filter(Boolean).join(' · ');
      $('#wkOn').classList.toggle('on', !!s.wanted); $('#wkOn').setAttribute('aria-checked', !!s.wanted);
      $$('#wkSens button').forEach(b => b.classList.toggle('on', b.dataset.v === (s.sens || 'normal')));
    };
    const s = status();
    UI.sheet(t('wakeTitle'), `<div id="wkState" class="alert info" role="status"></div>
      ${sw('wkOn', s.wanted, t('wakeOn'), t('wakeOnSub'))}
      <div class="field" style="margin-top:10px"><span class="lbl">${t('sensL')}</span><div class="seg" id="wkSens">${['low', 'normal', 'high'].map(v => `<button data-v="${v}">${t('sens' + v[0].toUpperCase() + v.slice(1))}</button>`).join('')}</div><div class="help">${t('sensHelp')}</div></div>
      ${perm('wkOverlay', Native.canOverlay(), t('overlayL'), t('overlayHelp'))}
      ${perm('wkBattery', Native.batteryOk(), t('batteryL'), t('batteryHelp'))}
      <p class="privacy" style="margin-top:12px">${h(t('wakeOnSub'))} ${h(t('wakeReboot'))}</p>
      <p class="small" id="wkHeard" style="margin-top:8px"></p>
      ${typeof Native.crashReport === 'function' ? `<button class="btn block" id="wkCrash" style="margin-top:12px">${ICON.info}<span>${h(t('crT'))}</span></button>` : ''}`, [{ label: t('close'), cls: 'primary' }]);
    const cr = $('#wkCrash'); if (cr) cr.addEventListener('click', () => Act['crash-report']());
    $('#wkOn').addEventListener('click', () => { const on = !$('#wkOn').classList.contains('on'); Native.wakeSet(on); if (on && !Native.micAllowed()) UI.toast(t('micNeeded'), 5000); setTimeout(draw, 300); });
    $$('#wkSens button').forEach(b => b.addEventListener('click', () => { Native.wakeSens(b.dataset.v); draw(); }));
    const ov = $('#wkOverlay'); if (ov) ov.addEventListener('click', () => Native.openOverlaySettings());
    const bt = $('#wkBattery'); if (bt) bt.addEventListener('click', () => Native.openBatterySettings());
    UI.wakeSheet = () => { if (UI.sheetOpen && $('#wkOn')) Act['wake-settings'](); };
    draw(); clearInterval(poll); poll = setInterval(draw, 1500);
  };
})();
