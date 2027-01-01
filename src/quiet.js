/* Himmapod — the speaker button on the Ask page: Himma's voice off or on.
   Off = she never talks by herself (answers, questions, tasks, the morning briefing). She still listens and writes the answer.
   It lasts for this visit only: when the app is opened again, or after half an hour away, her voice is on again, so nobody finds her silent by surprise.
   A tap on "Listen" still reads one answer. Reminders that are due, the emergency card and "I am lost" always keep their voice.
   On the other pages the same button reads the page aloud, as before. */
Object.entries({
  en: ["Himma's voice is on. Tap to turn it off.", "Himma's voice is off. Tap to turn it on.", 'Himma is quiet now. Tap Listen to hear an answer.', 'Himma talks again.', "Himma's voice", 'Voice on', 'Voice off'],
  ar: ['صوت همّة يعمل. اضغط لإيقافه.', 'صوت همّة متوقف. اضغط لتشغيله.', 'همّة صامتة الآن. اضغط «استمع» لسماع الإجابة.', 'همّة تتكلم من جديد.', 'صوت همّة', 'الصوت يعمل', 'الصوت مغلق'],
  ur: ['ہمّہ کی آواز آن ہے۔ بند کرنے کے لیے دبائیں۔', 'ہمّہ کی آواز بند ہے۔ آن کرنے کے لیے دبائیں۔', 'ہمّہ اب خاموش ہے۔ جواب سننے کے لیے سنیں دبائیں۔', 'ہمّہ پھر سے بولے گی۔', 'ہمّہ کی آواز', 'آواز آن', 'آواز بند'],
  hi: ['हिम्मा की आवाज़ चालू है। बंद करने के लिए दबाएँ।', 'हिम्मा की आवाज़ बंद है। चालू करने के लिए दबाएँ।', 'हिम्मा अब चुप है। जवाब सुनने के लिए सुनें दबाएँ।', 'हिम्मा फिर से बोलेगी।', 'हिम्मा की आवाज़', 'आवाज़ चालू', 'आवाज़ बंद'],
  tl: ['Naka-on ang boses ni Himma. Pindutin para patayin.', 'Naka-off ang boses ni Himma. Pindutin para buksan.', 'Tahimik na si Himma. Pindutin ang Listen para marinig ang sagot.', 'Magsasalita na ulit si Himma.', 'Boses ni Himma', 'May boses', 'Walang boses'],
  ml: ['ഹിമ്മയുടെ ശബ്ദം ഓണാണ്. ഓഫ് ചെയ്യാൻ അമർത്തൂ.', 'ഹിമ്മയുടെ ശബ്ദം ഓഫാണ്. ഓൺ ചെയ്യാൻ അമർത്തൂ.', 'ഹിമ്മ ഇപ്പോൾ മിണ്ടാതിരിക്കും. ഉത്തരം കേൾക്കാൻ കേൾക്കൂ അമർത്തൂ.', 'ഹിമ്മ വീണ്ടും സംസാരിക്കും.', 'ഹിമ്മയുടെ ശബ്ദം', 'ശബ്ദം ഓൺ', 'ശബ്ദം ഓഫ്'],
}).forEach(([l, x]) => Object.assign(STR[l], { qOn: x[0], qOff: x[1], qNow: x[2], qBack: x[3], qName: x[4], qIsOn: x[5], qIsOff: x[6] }));
const Quiet = {
  // The switch and the speaker must agree even when a profile starts silent.
  // An explicit opt-in applies to this profile and visit only.
  enabledFor: null,
  get on() {
    const settings = State.get().settings, profile = this.silentProfile?.();
    return settings.quiet === true || !!profile &&
      (this.enabledFor?.settings !== settings || this.enabledFor.profile !== profile);
  },
  MUTE: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.500 9.500l5 5M21.500 9.500l-5 5"/></svg>',
  SOUND: '<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3zM16 8a5.500 5.500 0 0 1 0 8M19 5a9.600 9.600 0 0 1 0 14"/></svg>',
  /** a real switch, not only a loudspeaker: the picture, the words "Voice on" or "Voice off", and the knob */
  inside() { return `${this.on ? this.MUTE : this.SOUND}<span class="vst">${h(t(this.on ? 'qIsOff' : 'qIsOn'))}</span><i class="vsk" aria-hidden="true"></i>`; },
  mark(b) { b.classList.add('vsw'); b.classList.toggle('muted', this.on); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', String(!this.on)); b.removeAttribute('aria-pressed'); b.setAttribute('aria-label', t('qName')); },
  unmark(b) { b.classList.remove('vsw', 'muted'); b.removeAttribute('role'); b.removeAttribute('aria-checked'); if (b.querySelector('.vsk')) { b.innerHTML = `${this.SOUND}<span>${h(t('listen'))}</span>`; b._hm = null; } },   // on the other pages it reads the page aloud: no switch there
  /** the same switch in the head of the chat, so a silent Himma is never a surprise */
  chat() {
    const bar = $('.topbar'), show = UI.tab === 'ask' && document.body.classList.contains('hm-chat'); let b = $('#chatVoice'); if (!b) { if (!show || !bar) return; b = document.createElement('button'); b.type = 'button'; b.id = 'chatVoice'; b.dataset.act = 'chat-voice'; bar.append(b); }
    b.hidden = !show; if (show) { this.mark(b); const x = this.inside(); if (b._x !== x) { b.innerHTML = x; b._x = x; } }
  },
  toggle() {
    const off = !this.on, settings = State.get().settings;
    this.enabledFor = off ? null : { settings, profile: this.silentProfile?.() };
    settings.quiet = off; State.save();
    if (off) { if (window.Hands?.on && !Mic.active) window.Hands.hush(); else Speech.stop(); }
    buzz(20); UI.toast(t(off ? 'qNow' : 'qBack'));
  },
};
{ const say = Chat.say; Chat.say = function (m, tapped) { if (!tapped && Quiet.on) return; return say.apply(this, arguments); }; }
{ const s = Pro.sayBrief; Pro.sayBrief = function (tapped) { if (!tapped && Quiet.on) return; return s.apply(this, arguments); }; }
Act['chat-voice'] = () => { Quiet.toggle(); Quiet.chat(); Himma.paintVoice?.(); };
{ const r = UI.renderAsk; UI.renderAsk = function () { const x = r.apply(this, arguments); Quiet.chat(); return x; }; const g = UI.go; UI.go = function () { const x = g.apply(this, arguments); Quiet.chat(); return x; }; }
{ // a new visit starts with her voice on
  let away = 0; const back = () => { const st = State.get(); if (!st || st.settings.quiet !== true || st.settings.fitQuiet) return; st.settings.quiet = false; State.save(); if (UI.tab === 'ask') { Himma.paintVoice?.(); Quiet.chat(); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', back); else back();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) away = Date.now();
    else if (away && Date.now() - away > 1800000) {
      Quiet.enabledFor = null; back();
      if (UI.tab === 'ask') { Himma.paintVoice?.(); Quiet.chat(); }
    }
  });
}
