/* Himmapod — the speaker button on the Ask page: Himma's voice off or on.
   Off = she never talks by herself (answers, questions, tasks, the morning briefing). She still listens and writes the answer.
   A tap on "Listen" still reads one answer. Reminders that are due, the emergency card and "I am lost" always keep their voice.
   On the other pages the same button reads the page aloud, as before. */
Object.entries({
  en: ["Himma's voice is on. Tap to turn it off.", "Himma's voice is off. Tap to turn it on.", 'Himma is quiet now. Tap Listen to hear an answer.', 'Himma talks again.', "Himma's voice"],
  ar: ['صوت همّة يعمل. اضغط لإيقافه.', 'صوت همّة متوقف. اضغط لتشغيله.', 'همّة صامتة الآن. اضغط «استمع» لسماع الإجابة.', 'همّة تتكلم من جديد.', 'صوت همّة'],
  ur: ['ہمّہ کی آواز آن ہے۔ بند کرنے کے لیے دبائیں۔', 'ہمّہ کی آواز بند ہے۔ آن کرنے کے لیے دبائیں۔', 'ہمّہ اب خاموش ہے۔ جواب سننے کے لیے سنیں دبائیں۔', 'ہمّہ پھر سے بولے گی۔', 'ہمّہ کی آواز'],
  hi: ['हिम्मा की आवाज़ चालू है। बंद करने के लिए दबाएँ।', 'हिम्मा की आवाज़ बंद है। चालू करने के लिए दबाएँ।', 'हिम्मा अब चुप है। जवाब सुनने के लिए सुनें दबाएँ।', 'हिम्मा फिर से बोलेगी।', 'हिम्मा की आवाज़'],
  tl: ['Naka-on ang boses ni Himma. Pindutin para patayin.', 'Naka-off ang boses ni Himma. Pindutin para buksan.', 'Tahimik na si Himma. Pindutin ang Listen para marinig ang sagot.', 'Magsasalita na ulit si Himma.', 'Boses ni Himma'],
  ml: ['ഹിമ്മയുടെ ശബ്ദം ഓണാണ്. ഓഫ് ചെയ്യാൻ അമർത്തൂ.', 'ഹിമ്മയുടെ ശബ്ദം ഓഫാണ്. ഓൺ ചെയ്യാൻ അമർത്തൂ.', 'ഹിമ്മ ഇപ്പോൾ മിണ്ടാതിരിക്കും. ഉത്തരം കേൾക്കാൻ കേൾക്കൂ അമർത്തൂ.', 'ഹിമ്മ വീണ്ടും സംസാരിക്കും.', 'ഹിമ്മയുടെ ശബ്ദം'],
}).forEach(([l, x]) => Object.assign(STR[l], { qOn: x[0], qOff: x[1], qNow: x[2], qBack: x[3], qName: x[4] }));
const Quiet = {
  get on() { return State.get().settings.quiet === true; },
  MUTE: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.500 9.500l5 5M21.500 9.500l-5 5"/></svg>',
  toggle() { const off = !this.on; State.get().settings.quiet = off; State.save(); if (off) Speech.stop(); buzz(20); UI.toast(t(off ? 'qNow' : 'qBack')); },
};
{ const say = Chat.say; Chat.say = function (m, tapped) { if (!tapped && Quiet.on) return; return say.apply(this, arguments); }; }
{ const s = Pro.sayBrief; Pro.sayBrief = function (tapped) { if (!tapped && Quiet.on) return; return s.apply(this, arguments); }; }
