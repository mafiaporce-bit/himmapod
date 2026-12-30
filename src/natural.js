/* Himmapod — Himma's voice for new English answers (Deepgram, Thalia, through this app's own server).
   Only for the ADULT assistant, and only after the adult says yes: answers in Ask, jobs, guides and the morning briefing.
   Always the phone's own voice: the talk board, picture routines, "I'm lost", the emergency card, letters and medicine reminders.
   Medicine names, medical details and phone numbers are not sent (Natural.safe): she says "It is on the screen", and "Read it to me" uses the phone's own voice. Fixed sentences: voice.js.
   If the internet or the service fails, the phone's own voice says the rest. */
Object.assign(STR.en, {
  nvT: "Himma's voice for new answers", nvSub: 'An AI voice, for English answers. For adults (18+).', nvAskT: "Use Himma's voice for answers?", nvAskL: 'Then new answers in English sound the same as Himma. It is an AI voice.',
  nvSent: 'What Himmapod says to you is sent to Deepgram, a voice company, to be read aloud. It can include names, plans, the messages you write with me and what a letter says in short.', nvNot: 'Never sent: medicine names, medical details, phone numbers, the emergency card and the children’s screens. For these I say: it is on the screen.',
  nvYes: 'Yes, use it', nvNo: 'No, use the phone voice', nvMed: 'medicine',
});
Object.assign(STR.ar, {
  nvT: 'الصوت الطبيعي', nvSub: 'صوت بالذكاء الاصطناعي للإجابات بالإنجليزية. للبالغين (18+).', nvAskT: 'هل تريد استخدام الصوت الطبيعي؟', nvAskL: 'صوت بالذكاء الاصطناعي للإجابات بالإنجليزية.',
  nvSent: 'ما يقوله لك Himmapod يُرسل إلى شركة الصوت Deepgram لقراءته. قد يتضمن أسماء وخططاً.', nvNot: 'لا يُرسل أبداً: أسماء الأدوية والتفاصيل الطبية وأرقام الهواتف والرسائل وبطاقة الطوارئ وكل ما في شاشات الأطفال. هذه يقرؤها صوت الهاتف.',
  nvYes: 'نعم، استخدمه', nvNo: 'لا، استخدم صوت الهاتف', nvMed: 'الدواء',
});
const Natural = {
  on: null, at: 0, ctl: null, cut: null, cache: new Map(), playing: false, now: '',   // now: what she is saying, so "stop" from the person is not taken for her own word
  url() { const u = CMap.url(); return u ? u.replace(/\/api\/map$/, '/api/voice') : ''; },
  adult() { const st = State.get(); const a = parseInt(st.person.age, 10); return !(st.user.role === 'self' && a > 0 && a < 18); },
  /** is the voice switched on at the server? (asked at most every 10 minutes, and only when it could be used) */
  async check(force) {
    if (!force && this.on !== null && Date.now() - this.at < 600000) return this.on; const u = this.url(); if (!u || navigator.onLine === false) return false;
    try { const r = await Agent.fetchT(u + '?by=deepgram', { headers: Agent.headers() }, 5000); const j = (r.headers.get('content-type') || '').includes('json') ? await r.json() : null; this.on = !!(r.ok && j && j.service === 'himma-voice' && j.on && j.by === 'deepgram'); } catch (e) { this.on = false; }
    this.at = Date.now(); return this.on;
  },
  /** the quick answer when someone is waiting to hear something: what is known, or at most 1.5 seconds of asking */
  ready() { if (this.on !== null) { if (Date.now() - this.at > 600000) this.check(); return Promise.resolve(this.on); } return Promise.race([this.check(), new Promise(r => setTimeout(() => r(false), 1500))]); },
  /** One voice for every answer. What may not leave the phone is not said: "It is on the screen" takes its place, and "Read it to me" reads it with the phone's own voice.
      Private = medicine (names, doses), the medical details of the emergency card and phone numbers. "Medical report" or "medical centre" are ordinary words. */
  safe(text) {
    const st = State.get(), P = st.person, meds = st.reminders.filter(r => r.kind === 'medicine').map(r => String(r.title || '').trim().toLowerCase()).filter(x => x.length > 2);
    const bits = f => String(f || '').toLowerCase().split(/[,.;\n،؛]+/).map(x => x.trim()).filter(x => x.length > 3), own = bits(P.meds), care = [...bits(P.conditions), ...bits(P.allergies)];
    // "Ritalin 10 mg (morning)" is also private when only "Ritalin" is said: the name without the dose, the time of day and the people
    const people = [P.name, st.user.name, ...st.contacts.map(c => c.name)].join(' ').toLowerCase().split(/\s+/), plain = /^(?:\d.*|m[cg]g?|ml|the|and|for|with|from|his|her|my|give|takes?|daily|weekly|every|day|days|hours?|times?|once|twice|morning|noon|afternoon|evening|night|bed|bedtime|sleep|breakfast|lunch|dinner|food|water|school|home|before|after|medic\w*|pills?|tablets?|dos(?:e|es|age)|drops?|syrup|as|prescribed|doctor)$/;
    const names = [...meds, ...own].map(m => m.replace(/\(.*?\)/g, ' ').split(/[^\p{L}\p{M}\d]+/u).filter(w => w && !plain.test(w) && !people.includes(w)).join(' ')).filter(x => x.length > 3);
    const out = []; let last = '';
    // numbers first, in the whole text: one that is read out digit by digit, with commas or full stops, must not be cut in two
    hidePhones(String(text || '').trim(), t('spNum')).split(/(?<=[.!?؟])\s+|\n+/).forEach(s => {
      const low = s.toLowerCase(); let x = s;
      if (/\b(medicines?|medications?|pills?|tablets?|dos(?:e|es|age)|insulin|inhalers?|syrup|drugs?|prescri\w*|\d+\s?(?:mg|mcg|ml))\b/.test(low) || /دواء|أدوية|جرعة|حبوب|أنسولين|दवा|गोली|دوا|گولی|മരുന്ന്|ഗുളിക/.test(low) || Meds.has(s) || [...meds, ...own, ...names].some(m => low.includes(m))) x = t('spMed');
      else if (/\ballerg|\bblood (?:type|group)\b/.test(low) || care.some(b => low.includes(b))) x = t('spCare');
      if (x === s || x !== last) out.push(x); last = x === s ? '' : x;
    });
    return out.join(' ');
  },
  /** is a part of it private? Then only a voice on this device may read it */
  secret(text) { const s = [t('spMed'), t('spCare')].reduce((x, y) => x.split(y).join(' '), String(text || '')).replace(/\s+/g, ' ').trim();   // her own sentence "This part is about medicine" tells nothing
    return !!s && this.safe(s).replace(/\s+/g, ' ') !== s; },
  /** would she leave something out? Then the answer gets a "Read it to me" button */
  hides(text) { const s = String(text || '').trim(); return !!s && L() === 'en' && State.get().settings.liveVoice === true && this.safe(s).replace(/\s+/g, ' ') !== s.replace(/\s+/g, ' '); },
  split(text) {
    const out = []; let cur = ''; const flush = () => { if (cur.trim()) out.push(cur.trim()); cur = ''; };
    String(text).replace(/\s+/g, ' ').split(/(?<=[.!?؟])\s+/).forEach(p => { while (p.length > 500) { const k = p.lastIndexOf(' ', 480) > 100 ? p.lastIndexOf(' ', 480) : 480; flush(); out.push(p.slice(0, k)); p = p.slice(k).trim(); } if (cur && (cur + ' ' + p).length > (out.length ? 320 : 60)) flush(); cur += (cur ? ' ' : '') + p; }); flush();
    return out;   // the first piece is short, so the voice starts quickly
  },
  async get(text, lang) {
    text = hidePhones(Meds.hide(text), t('spNum'));   // the last gate, also when a new caller forgets safe()
    const k = lang + '|' + text; if (this.cache.has(k)) return this.cache.get(k);
    const c = this.ctl; const tm = setTimeout(() => c.abort(), 15000);
    try { const r = await fetch(this.url(), { method: 'POST', headers: { 'content-type': 'application/json', ...Agent.headers() }, body: JSON.stringify({ text, lang, by: 'deepgram' }), signal: c.signal }); if (!r.ok || !(r.headers.get('content-type') || '').includes('audio')) throw new Error('voice ' + r.status); const b = await r.blob(); if (b.size < 200) throw new Error('empty'); this.cache.set(k, b); if (this.cache.size > 24) this.cache.delete(this.cache.keys().next().value); return b; }
    finally { clearTimeout(tm); }
  },
  sound(blob, text) {
    return new Promise((res, rej) => {
      const a = Speech.audio || (Speech.audio = $('#ttsAudio'));
      const url = URL.createObjectURL(blob);
      const end = (f, v) => {
        if (this.cut !== cut) return;
        a.onplaying = a.onwaiting = a.onpause = a.onended = a.onerror = null;
        this.cut = null;
        Speech.cue('end');
        URL.revokeObjectURL(url);
        f(v);
      };
      const cut = () => { try { a.pause(); } catch (e) { } end(res); };
      this.cut = cut;
      a.onplaying = () => {
        if (this.cut === cut && !a.paused && a.src === url) Speech.cue('start', text, 0, a.playbackRate);
      };
      a.onwaiting = a.onpause = () => { if (this.cut === cut) Speech.cue('end'); };
      a.onended = () => end(res);
      a.onerror = () => end(rej, new Error('sound'));
      const pace = Speech.rate(); a.defaultPlaybackRate = pace; a.src = url; a.playbackRate = pace; if ('preservesPitch' in a) a.preservesPitch = true;
      try { a.play()?.catch(e => end(rej, e)); } catch (e) { end(rej, e); }
    });
  },
  halt() { this.playing = false; this.now = ''; if (this.ctl) { try { this.ctl.abort(); } catch (e) { } this.ctl = null; } if (this.cut) this.cut(); },
  paint() { Speech.paint(); if (window.Hands) window.Hands.paint(); },
  async say(text, lang, done, reply) {
    this.halt(); if (Speech.speaking) Speech.stop(); try { if (Native) { Native.stopSpeaking(); if (Native.pauseWake) Native.pauseWake(); } else speechSynthesis.cancel(); } catch (e) { }
    const run = ++Speech.run; this.ctl = new AbortController(); Said.begin(text, { done, reply, live: lang, audio: true }); Speech.reply = reply || null; Speech.speaking = this.playing = true; this.paint();
    const parts = this.split(text); this.now = parts[0] || ''; const ask = (i) => { const p = i < parts.length ? this.get(parts[i], lang) : null; if (p) p.catch(() => { }); return p; };
    let next = ask(0);
    for (let i = 0; i < parts.length; i++) {
      try { const b = await next; if (run !== Speech.run) return; next = ask(i + 1); this.now = parts.slice(Math.max(0, i - 1), i + 1).join(' '); await this.sound(b, parts[i]); if (run !== Speech.run) return; }
      catch (e) { if (run !== Speech.run) return; console.warn('natural voice', e && e.message); this.playing = false; phoneSay(parts.slice(i).join(' '), done, reply); return; }   // the phone says the rest
    }
    this.playing = false; this.now = ''; Said.end(); Speech.speaking = false; this.paint();
    if (done) done(); else if (Native && !(window.Hands && window.Hands.on)) Native.endConversation();
  },
  /** the first tap on the microphone: a good moment to ask once */
  mayAsk() { return !this.asked && this.on === true && (State.get().settings.liveVoice === undefined || State.get().settings.liveVoice === true && State.get().settings.liveVoiceV !== 2) && L() === 'en' && this.adult() && !Mic.active && !Speech.speaking && !UI.sheetOpen && !(window.Hands && window.Hands.on) && !(window.Lock && window.Lock.on); },
  offer() {
    this.asked = true;
    return new Promise(res => { const S = State.get().settings; const done = (v, keep) => { UI.pendingConfirm = null; if (keep) { S.liveVoice = v; S.liveVoiceV = 2; State.save(); } setTimeout(() => res(v), 290); };
      UI.pendingConfirm = () => done(false);   // closed without an answer: the phone voice this time, and Himmapod may ask again
      UI.sheet(t('nvAskT'), `<p class="muted">${h(t('nvAskL'))}</p><div class="alert info" style="margin-top:12px">${ICON.info}<div>${h(t('nvSent'))}</div></div><div class="alert ok">${ICON.check}<div>${h(t('nvNot'))}</div></div><p class="privacy">${h(t('nvSub'))}</p>`,
        [{ label: t('nvNo'), onClick: () => done(false, true) }, { label: t('nvYes'), cls: 'primary', onClick: () => done(true, true) }]); });
  },

};
const phoneSay = (text, done, reply) => Speech.speak(text, done, reply);
Object.assign(STR.en, { spMed: 'This part is about medicine. It is on the screen.', spCare: 'The medical details are on the screen.', spNum: 'the number on the screen', spRead: 'Read it to me' });
/* anything else that speaks or stops also ends the natural voice */
{ const _s = Speech.speak; Speech.speak = function () { Natural.halt(); return _s.apply(this, arguments); }; const _x = Speech.stop; Speech.stop = function () { Natural.halt(); return _x.apply(this, arguments); }; }
/** say something from the adult assistant. tapped: the person pressed a button, so Himmapod may ask about the natural voice once */
Speech.nice = async function (text, done, tapped, reply) {
  text = String(text || '').trim(); const S = State.get().settings; const tag = speechTag(text); const lang = tag === 'en-US' && L() === 'en' ? 'en' : '';
  if (Recorded.on && Recorded.find(text)) return phoneSay(text, done, reply);   // a fixed sentence is already in the app
  if (!text || !lang || S.liveVoice === false || (S.liveVoice === undefined && !tapped) || !Natural.adult()) return phoneSay(text, done, reply);
  const s = Natural.safe(text);
  this.unlock(); const run = this.run;
  if (reply) { this.reply = reply; this.preparingRun = run; Chat.paintSpeech(); }
  const on = await Natural.ready();
  if (run !== this.run) return;
  const accepted = on && (S.liveVoice === true || await Natural.offer());
  if (run !== this.run) return; // Stop, another reply or leaving the chat cancelled this request
  if (!accepted) return phoneSay(text, done, reply);
  return Natural.say(s, lang, done, reply);
};
/** everything Himma says to an adult: one voice. The children's screens, reminders that are due, "I'm lost" and the emergency card keep Speech.speak (the phone's own voice, also without internet). */
Speech.himma = function (text, done, reply) { return this.nice(text, done || null, false, reply); };
Speech.niceToggle = function (text) { if (this.speaking) this.stop(); else this.nice(text, null, true); };
Act['tog-natural'] = async (el) => { const S = State.get().settings; if (S.liveVoice === true) { S.liveVoice = false; State.save(); Speech.stop(); } else await Natural.offer(); const v = S.liveVoice === true; const b = $('#s-family [data-act=tog-natural]') || el; b.classList.toggle('on', v); b.setAttribute('aria-checked', v); };
{ const row = () => { const e = $('#s-family [data-act=test-voice]'); if (!e || !Natural.on || L() !== 'en' || !Natural.adult() || $('#s-family [data-act=tog-natural]')) return; const on = State.get().settings.liveVoice === true; e.insertAdjacentHTML('beforebegin', `<div class="switch"><div class="t"><b>${h(t('nvT'))}</b><span>${h(t('nvSub'))}</span></div><button class="toggle ${on ? 'on' : ''}" role="switch" aria-checked="${on}" data-act="tog-natural" aria-label="${h(t('nvT'))}"></button></div>`); };
  const _f = UI.renderFamily; UI.renderFamily = function () { _f.apply(this, arguments); if (UI.tab !== 'family') return; row(); if (Natural.on === null || Date.now() - Natural.at > 600000) Natural.check().then(row); }; }
/* someone who uses the natural voice: find out early that it is there, so the first answer starts at once */
setTimeout(() => { const st = State.get(); if (st && st.onboarded && st.settings.liveVoice !== false && st.settings.lang === 'en') Natural.check(); }, 1200);
