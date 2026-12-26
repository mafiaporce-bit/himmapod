/* Himmapod — the natural voice (ElevenLabs, through this app's own server).
   Only for the ADULT assistant, and only after the adult says yes: answers in Ask, jobs, guides and the morning briefing.
   Always the phone's own voice: the talk board, picture routines, "I'm lost", the emergency card, letters and medicine reminders.
   Before anything is sent, medicine names become the word "medicine"; a text with medical details or a phone number is not sent at all.
   If the internet or the service fails, the phone's own voice says the rest. */
Object.assign(STR.en, {
  nvT: 'Natural voice', nvSub: 'Sounds like a real person. For adults (18+).', nvAskT: 'Use the natural voice?', nvAskL: 'It sounds much more like a real person.',
  nvSent: 'What Himmapod says to you is sent to ElevenLabs, a voice company, to be read aloud. It can include names and plans.', nvNot: 'Never sent: medicine names, medical details, phone numbers, letters, the emergency card, and everything on the children\'s screens. Those use the phone\'s own voice.',
  nvYes: 'Yes, use it', nvNo: 'No, use the phone voice', nvMed: 'medicine',
});
Object.assign(STR.ar, {
  nvT: 'الصوت الطبيعي', nvSub: 'يشبه صوت شخص حقيقي. للبالغين (18+).', nvAskT: 'هل تريد استخدام الصوت الطبيعي؟', nvAskL: 'يشبه صوت شخص حقيقي أكثر بكثير.',
  nvSent: 'ما يقوله لك Himmapod يُرسل إلى شركة الصوت ElevenLabs لقراءته. قد يتضمن أسماء وخططاً.', nvNot: 'لا يُرسل أبداً: أسماء الأدوية والتفاصيل الطبية وأرقام الهواتف والرسائل وبطاقة الطوارئ وكل ما في شاشات الأطفال. هذه يقرؤها صوت الهاتف.',
  nvYes: 'نعم، استخدمه', nvNo: 'لا، استخدم صوت الهاتف', nvMed: 'الدواء',
});
const Natural = {
  on: null, at: 0, ctl: null, cut: null, cache: new Map(), playing: false,
  url() { const u = CMap.url(); return u ? u.replace(/\/api\/map$/, '/api/voice') : ''; },
  adult() { const st = State.get(); const a = parseInt(st.person.age, 10); return !(st.user.role === 'self' && a > 0 && a < 18); },
  /** is the voice switched on at the server? (asked at most every 10 minutes, and only when it could be used) */
  async check(force) {
    if (!force && this.on !== null && Date.now() - this.at < 600000) return this.on; const u = this.url(); if (!u || navigator.onLine === false) return false;
    try { const r = await Agent.fetchT(u, { headers: Agent.headers() }, 5000); const j = (r.headers.get('content-type') || '').includes('json') ? await r.json() : null; this.on = !!(r.ok && j && j.service === 'himma-voice' && j.on); } catch (e) { this.on = false; }
    this.at = Date.now(); return this.on;
  },
  /** the quick answer when someone is waiting to hear something: what is known, or at most 1.5 seconds of asking */
  ready() { if (this.on !== null) { if (Date.now() - this.at > 600000) this.check(); return Promise.resolve(this.on); } return Promise.race([this.check(), new Promise(r => setTimeout(() => r(false), 1500))]); },
  /** the text that may be sent, or '' when it must stay on the phone */
  safe(text) {
    const st = State.get(), P = st.person; let s = String(text || '').trim();
    st.reminders.filter(r => r.kind === 'medicine' && String(r.title || '').trim().length > 2).map(r => r.title.trim()).sort((a, b) => b.length - a.length).forEach(n => { s = s.split(n).join(t('nvMed')); });
    const low = s.toLowerCase(); const bits = [P.conditions, P.allergies, P.meds].join('\n').toLowerCase().split(/[,.;\n،؛]+/).map(x => x.trim()).filter(x => x.length > 3);
    if (bits.some(b => low.includes(b)) || /[+\d\u0660-\u0669][\d\u0660-\u0669\s-]{6,}[\d\u0660-\u0669]/.test(s)) return '';
    return s;
  },
  split(text) {
    const out = []; let cur = ''; const flush = () => { if (cur.trim()) out.push(cur.trim()); cur = ''; };
    String(text).replace(/\s+/g, ' ').split(/(?<=[.!?؟])\s+/).forEach(p => { while (p.length > 500) { const k = p.lastIndexOf(' ', 480) > 100 ? p.lastIndexOf(' ', 480) : 480; flush(); out.push(p.slice(0, k)); p = p.slice(k).trim(); } if (cur && (cur + ' ' + p).length > (out.length ? 320 : 60)) flush(); cur += (cur ? ' ' : '') + p; }); flush();
    return out;   // the first piece is short, so the voice starts quickly
  },
  async get(text, lang) {
    const k = lang + '|' + text; if (this.cache.has(k)) return this.cache.get(k);
    const c = this.ctl; const tm = setTimeout(() => c.abort(), 15000);
    try { const r = await fetch(this.url(), { method: 'POST', headers: { 'content-type': 'application/json', ...Agent.headers() }, body: JSON.stringify({ text, lang }), signal: c.signal }); if (!r.ok || !(r.headers.get('content-type') || '').includes('audio')) throw new Error('voice ' + r.status); const b = await r.blob(); if (b.size < 200) throw new Error('empty'); this.cache.set(k, b); if (this.cache.size > 24) this.cache.delete(this.cache.keys().next().value); return b; }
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
      a.src = url;
      try { a.play()?.catch(e => end(rej, e)); } catch (e) { end(rej, e); }
    });
  },
  halt() { this.playing = false; if (this.ctl) { try { this.ctl.abort(); } catch (e) { } this.ctl = null; } if (this.cut) this.cut(); },
  paint() { Speech.paint(); if (window.Hands) window.Hands.paint(); },
  async say(text, lang, done, reply) {
    this.halt(); if (Speech.speaking) Speech.stop(); try { if (Native) { Native.stopSpeaking(); if (Native.pauseWake) Native.pauseWake(); } else speechSynthesis.cancel(); } catch (e) { }
    const run = ++Speech.run; this.ctl = new AbortController(); Speech.reply = reply || null; Speech.speaking = this.playing = true; this.paint();
    const parts = this.split(text); const ask = (i) => { const p = i < parts.length ? this.get(parts[i], lang) : null; if (p) p.catch(() => { }); return p; };
    let next = ask(0);
    for (let i = 0; i < parts.length; i++) {
      try { const b = await next; if (run !== Speech.run) return; next = ask(i + 1); await this.sound(b, parts[i]); if (run !== Speech.run) return; }
      catch (e) { if (run !== Speech.run) return; console.warn('natural voice', e && e.message); this.playing = false; phoneSay(parts.slice(i).join(' '), done, reply); return; }   // the phone says the rest
    }
    this.playing = false; Speech.speaking = false; this.paint();
    if (done) done(); else if (Native && !(window.Hands && window.Hands.on)) Native.endConversation();
  },
  offer() {
    return new Promise(res => { const S = State.get().settings; const done = (v, keep) => { UI.pendingConfirm = null; if (keep) { S.naturalVoice = v; State.save(); } setTimeout(() => res(v), 290); };
      UI.pendingConfirm = () => done(false);   // closed without an answer: the phone voice this time, and Himmapod may ask again
      UI.sheet(t('nvAskT'), `<p class="muted">${h(t('nvAskL'))}</p><div class="alert info" style="margin-top:12px">${ICON.info}<div>${h(t('nvSent'))}</div></div><div class="alert ok">${ICON.check}<div>${h(t('nvNot'))}</div></div><p class="privacy">${h(t('nvSub'))}</p>`,
        [{ label: t('nvNo'), onClick: () => done(false, true) }, { label: t('nvYes'), cls: 'primary', onClick: () => done(true, true) }]); });
  },

};
const phoneSay = (text, done, reply) => Speech.speak(text, done, reply);
/* anything else that speaks or stops also ends the natural voice */
{ const _s = Speech.speak; Speech.speak = function () { Natural.halt(); return _s.apply(this, arguments); }; const _x = Speech.stop; Speech.stop = function () { Natural.halt(); return _x.apply(this, arguments); }; }
/** say something from the adult assistant. tapped: the person pressed a button, so Himmapod may ask about the natural voice once */
Speech.nice = async function (text, done, tapped, reply) {
  text = String(text || '').trim(); const S = State.get().settings; const tag = speechTag(text); const lang = tag === 'ar-AE' ? 'ar' : tag === 'en-US' ? 'en' : '';
  if (!text || !lang || S.naturalVoice === false || (S.naturalVoice === undefined && !tapped) || !Natural.adult()) return phoneSay(text, done, reply);
  const s = Natural.safe(text); if (!s) return phoneSay(text, done, reply);
  this.unlock(); const run = this.run;
  if (reply) { this.reply = reply; this.preparingRun = run; Chat.paintSpeech(); }
  const on = await Natural.ready();
  if (run !== this.run) return;
  const accepted = on && (S.naturalVoice === true || await Natural.offer());
  if (run !== this.run) return; // Stop, another reply or leaving the chat cancelled this request
  if (!accepted) return phoneSay(text, done, reply);
  return Natural.say(s, lang, done, reply);
};
Speech.niceToggle = function (text) { if (this.speaking) this.stop(); else this.nice(text, null, true); };
Act['tog-natural'] = async (el) => { const S = State.get().settings; if (S.naturalVoice === true) { S.naturalVoice = false; State.save(); Speech.stop(); } else await Natural.offer(); const v = S.naturalVoice === true; const b = $('#s-family [data-act=tog-natural]') || el; b.classList.toggle('on', v); b.setAttribute('aria-checked', v); };
{ const row = () => { const e = $('#s-family [data-act=test-voice]'); if (!e || !Natural.on || !Natural.adult() || $('#s-family [data-act=tog-natural]')) return; const on = State.get().settings.naturalVoice === true; e.insertAdjacentHTML('beforebegin', `<div class="switch"><div class="t"><b>${h(t('nvT'))}</b><span>${h(t('nvSub'))}</span></div><button class="toggle ${on ? 'on' : ''}" role="switch" aria-checked="${on}" data-act="tog-natural" aria-label="${h(t('nvT'))}"></button></div>`); };
  const _f = UI.renderFamily; UI.renderFamily = function () { _f.apply(this, arguments); if (UI.tab !== 'family') return; row(); if (Natural.on === null || Date.now() - Natural.at > 600000) Natural.check().then(row); }; }
/* someone who uses the natural voice: find out early that it is there, so the first answer starts at once */
setTimeout(() => { const st = State.get(); if (st && st.settings.naturalVoice === true) Natural.check(); }, 1200);
