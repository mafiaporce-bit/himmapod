/* Deepgram Thalia reads eligible English answers. Packaged audio is
   handled in voice.js. Anything else stays on screen. */
Object.assign(STR.en, {
  nvT: "Himma's voice for new answers", nvSub: 'An AI voice, for English answers. For adults (18+).', nvAskT: "Use Himma's voice for answers?", nvAskL: 'Then new answers in English sound the same as Himma. It is an AI voice.',
  nvSent: 'What Himmapod says to you is sent to Deepgram, a voice company, to be read aloud. It can include names, plans, the messages you write with me and what a letter says in short.', nvNot: 'Never sent: medicine names, medical details, phone numbers, the emergency card and children’s activities. Private details stay on screen. Child Ask has its own permission.',
  nvYes: 'Yes, use it', nvNo: 'No, keep new answers on screen', nvMed: 'medicine',
});
Object.assign(STR.ar, {
  nvT: 'الصوت الطبيعي', nvSub: 'صوت بالذكاء الاصطناعي للإجابات بالإنجليزية. للبالغين (18+).', nvAskT: 'هل تريد استخدام الصوت الطبيعي؟', nvAskL: 'صوت بالذكاء الاصطناعي للإجابات بالإنجليزية.',
  nvSent: 'ما يقوله لك Himmapod يُرسل إلى شركة الصوت Deepgram لقراءته. قد يتضمن أسماء وخططاً.', nvNot: 'لا يُرسل أبداً: أسماء الأدوية والتفاصيل الطبية وأرقام الهواتف والرسائل وبطاقة الطوارئ وأنشطة الأطفال. تبقى التفاصيل الخاصة على الشاشة.',
  nvYes: 'نعم، استخدمه', nvNo: 'لا، اعرض الإجابات الجديدة على الشاشة', nvMed: 'الدواء',
});
Object.assign(STR.en, {
  dgText: 'This reply is on screen only.', dgRetry: 'Deepgram is unavailable. Tap Listen to retry.',
  dgGuardian: 'A guardian can turn on Deepgram for child Ask in Family settings.',
  dgCode: 'New voice replies need a HimmaPOD code. Check Family settings.',
  dgOff: 'Turn on Himma’s voice for new answers in Family settings.'
});
Object.assign(STR.ar, { dgText: 'هذه الإجابة على الشاشة فقط.', dgRetry: 'الصوت غير متاح الآن. حاول مجدداً.' });
const Natural = {
  on: null, at: 0, asking: null, used: '', keep: '', needCode: false, heard: false, ctl: null, cut: null, cache: new Map(), playing: false, now: '',   // now: what she is saying, so "stop" from the person is not taken for her own word
  url() { const u = CMap.url(); return u ? u.replace(/\/api\/map$/, '/api/voice') : ''; },
  adult() { const st = State.get(); const a = parseInt(st.person.age, 10); return !(st.user.role === 'self' && a > 0 && a < 18); },
  // Consent for the adult's own answers does not opt a child in.
  guardian() {
    const st = State.get(), age = parseInt(st.person.age, 10);
    return age > 0 && age < 18 && ['parent','carer'].includes(st.user.role) &&
      !st.settings.kidLock && !window.Lock?.on;
  },
  childAllowed() {
    return this.guardian() && State.get().settings.childAskVoice === true && AskSpeaker.child() &&
      UI.tab === 'ask' && L() === 'en' && !document.hidden && !FS.isOpen() && !Board.isOpen() &&
      !Fit.isOpen() && !Sign.isOpen() && !Lost.isOpen() && !$('#ecard.show');
  },
  // Remove only a direct address to the active speaker. Keep the original
  // message intact. Names elsewhere still fail the child privacy check.
  spokenCopy(text, reply) {
    const line = String(text || '').trim();
    if (reply?.role !== 'bot' || !reply.ai || !AskSpeaker.child() || this.secret(line)) return line;
    const name = AskSpeaker.name().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (!name) return line;
    return line.replace(new RegExp('(^|[.!?]\\s+)' + name + ',\\s+', 'giu'), '$1')
      .replace(new RegExp(',\\s*' + name + '(?=[,.!?]|$)', 'giu'), '').trim();
  },
  // Only a complete general English answer qualifies. Never use a draft, an
  // account name, a contact, a saved place, a local care card or a transcript.
  publicReply(text, reply) {
    if (!text || !reply?.ai || reply.role !== 'bot' || reply.local || reply.priv || reply.forParent ||
        reply.safety || reply.deviceOnly || reply.phrase || reply.care || reply.drafts?.length ||
        reply.cards?.length || reply.asks?.length || speechTag(text) !== 'en-US' || this.secret(text)) return false;
    if (/[\d@]|https?:|www\.|\b(?:password|pin|passport|address|email|phone|diagnos\w*|therap\w*|school name|doctor|hospital|prescription|my name is)\b/i.test(text)) return false;
    const st = State.get(), words = new Set(text.toLowerCase().match(/[\p{L}\p{M}]+/gu) || []);
    const names = [st.person.name, st.user.name, ...st.contacts.map(x=>x.name)];
    // A common category in a longer saved place name isn't an identifier
    // by itself. Still block the full name and all distinctive words.
    for (const place of st.places) {
      const name = String(place.name || '').toLowerCase().trim();
      if (name && text.toLowerCase().includes(name)) return false;
      const parts = name.match(/[\p{L}\p{M}]+/gu) || [];
      if (parts.some(w => words.has(w) && (parts.length === 1 || w !== 'park'))) return false;
    }
    if (names.some(n => (String(n || '').toLowerCase().match(/[\p{L}\p{M}]+/gu) || []).some(w=>words.has(w)))) return false;
    const last = st.chat.slice().reverse().find(m=>m.role === 'me');
    const raw = String(last?.text || '').trim().toLowerCase();
    return !raw || raw.length < 6 || !text.toLowerCase().includes(raw);
  },
  // A failed read is not completion. Its callback may send a message,
  // launch a task or restart the microphone. Cancel all of those paths.
  textOnly(message) {
    this.used = 'text'; this.keep = ''; Recorded.now = '';
    AskTap.n++; clearInterval(AskTap.look); Flow.off(); Talk.end();
    Speech.preparingRun = -1;
    if (window.Hands?.on) Hands.stop();
    Speech.stop(); Said.kept = Said.cut = null;
    if (!document.hidden) UI.toast(message || t('dgText'), 4600);
  },
  unavailable() {
    this.at = 0;
    return this.textOnly(t(this.needCode && navigator.onLine !== false ? 'dgCode' : 'dgRetry'));
  },
  async childReply(text, done, reply) {
    if (Speech.speaking || Speech.reply) Speech.stop();
    const run = ++Speech.run, st = State.get(), current = st.settings;
    Speech.reply = reply; Speech.preparingRun = run; Chat.paintSpeech();
    Speech.unlock();
    const ready = await this.ready();
    if (run !== Speech.run) return;
    if (State.get().settings !== current || !this.childAllowed()) return this.hush();
    if (!ready) return this.unavailable();
    return this.say(text, 'en', done, reply);
  },
  /** is the voice switched on at the server? A yes counts for 10 minutes, a no for 30 seconds: it may only have been a bad connection */
  known() { return this.on !== null && Date.now() - this.at < (this.on ? 600000 : 30000); },
  check(force) { if (!force && this.known()) return Promise.resolve(this.on); return this.asking || (this.asking = this.look().finally(() => { this.asking = null; })); },
  async look() {
    const u = this.url(); if (!u || navigator.onLine === false) return false;
    try { const r = await Agent.fetchT(u + '?by=deepgram', { headers: Agent.headers() }, 5000); const j = (r.headers.get('content-type') || '').includes('json') ? await r.json() : null; this.needCode = j?.need === 'code'; this.on = !!(r.ok && j && j.service === 'himma-voice' && j.on && j.by === 'deepgram'); } catch (e) { this.on = false; }
    this.at = Date.now(); return this.on;
  },
  /** when someone is waiting to hear something: what is known, or up to 4 seconds of asking (she is "thinking"). A slow check alone never brings the other voice. */
  WAIT: 4000,
  ready() { if (navigator.onLine === false) return Promise.resolve(false); if (this.on) { if (!this.known()) this.check(); return Promise.resolve(true); } if (this.known()) return Promise.resolve(false); return Promise.race([this.check(), new Promise(r => setTimeout(() => r(false), this.WAIT))]); },
  /** One voice for every answer. What may not leave the phone is not said. Private details stay on screen.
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
  /** is a part of it private? Complete private replies must stay on the screen. */
  secret(text) { const s = [t('spMed'), t('spCare')].reduce((x, y) => x.split(y).join(' '), String(text || '')).replace(/\s+/g, ' ').trim();   // her own sentence "This part is about medicine" tells nothing
    return !!s && this.safe(s).replace(/\s+/g, ' ') !== s; },
  split(text) {
    const out = []; let cur = ''; const flush = () => { if (cur.trim()) out.push(cur.trim()); cur = ''; };
    String(text).replace(/\s+/g, ' ').split(/(?<=[.!?؟])\s+/).forEach(p => { while (p.length > 500) { const k = p.lastIndexOf(' ', 480) > 100 ? p.lastIndexOf(' ', 480) : 480; flush(); out.push(p.slice(0, k)); p = p.slice(k).trim(); } if (cur && (cur + ' ' + p).length > (out.length ? 320 : 60)) flush(); cur += (cur ? ' ' : '') + p; }); flush();
    return out;   // the first piece is short, so the voice starts quickly
  },
  async get(text, lang) {
    if (lang !== 'en' || L() !== 'en' || (this.forChild ? !this.childAllowed() :
        State.get().settings.liveVoice !== true || !this.adult() || UI.tab === 'ask' && AskSpeaker.child()))
      throw new Error('Voice permission changed');
    text = hidePhones(Meds.hide(text), t('spNum'));   // the last gate, also when a new caller forgets safe()
    const k = lang + '|' + text; if (this.cache.has(k)) return this.cache.get(k);
    const all = this.ctl, c = new AbortController(), off = () => c.abort(); if (all.signal.aborted) throw new Error('stopped'); all.signal.addEventListener('abort', off); const tm = setTimeout(off, 9000);
    try { const r = await fetch(this.url(), { method: 'POST', headers: { 'content-type': 'application/json', ...Agent.headers() }, body: JSON.stringify({ text, lang, by: 'deepgram' }), signal: c.signal }); this.needCode = r.status === 403; if (!r.ok || !(r.headers.get('content-type') || '').includes('audio')) throw new Error('voice ' + r.status); const b = await r.blob(); if (b.size < 200) throw new Error('empty'); this.cache.set(k, b); if (this.cache.size > 24) this.cache.delete(this.cache.keys().next().value); return b; }
    finally { clearTimeout(tm); all.signal.removeEventListener('abort', off); }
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
        this.heard = true; if (this.cut === cut && !a.paused && a.src === url) Speech.cue('start', text, 0, a.playbackRate);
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
  /** she cannot go on with this voice: quiet, and the words are on the screen. Nothing goes on by itself (no microphone, no waiting job). */
  hush() { this.playing = false; if (window.Hands?.on) window.Hands.stop(); else Speech.stop(); },
  // Check permissions again after loading, and on every resume.
  async say(text, lang, done, reply) {
    const child = UI.tab === 'ask' && AskSpeaker.child();
    if (child && (!this.childAllowed() || !this.publicReply(text, reply))) return this.textOnly();
    if (!child && (State.get().settings.liveVoice !== true || !this.adult())) return this.textOnly();
    this.forChild = child;
    this.halt(); if (Speech.speaking) Speech.stop(); try { if (Native) { Native.stopSpeaking(); if (Native.pauseWake) Native.pauseWake(); } } catch (e) { }
    const run = ++Speech.run; this.ctl = new AbortController(); Said.begin(text, { done, reply, live: lang, audio: true }); Speech.reply = reply || null; Speech.speaking = this.playing = true; this.used = 'live'; this.heard = false; this.paint();
    const parts = this.split(text); this.now = parts[0] || ''; const ask = (i) => { const p = i < parts.length ? this.get(parts[i], lang) : null; if (p) p.catch(() => { }); return p; };
    let next = ask(0);
    for (let i = 0; i < parts.length; i++) {
      for (let go = 0; ; go++) {
        try { const b = await (go ? this.get(parts[i], lang) : next); if (run !== Speech.run) return; if (child && !this.childAllowed()) return this.hush(); if (!go) next = ask(i + 1); this.now = parts.slice(Math.max(0, i - 1), i + 1).join(' '); await this.sound(b, parts[i]); if (run !== Speech.run) return; break; }
        catch (e) {
          if (run !== Speech.run) return; if (go < 1) continue;   // once more
          console.warn('natural voice', e && e.message); this.playing = false;
          this.on = false; this.unavailable();
          return;
        }
      }
    }
    this.playing = false; this.now = ''; Said.end(); Speech.speaking = false; this.paint();
    if (done) done(); else if (Native && !(window.Hands && window.Hands.on)) Native.endConversation();
  },
  /** the first tap on the microphone: a good moment to ask once */
  mayAsk() { return !AskSpeaker.child() && !this.asked && this.on === true && (State.get().settings.liveVoice === undefined || State.get().settings.liveVoice === true && State.get().settings.liveVoiceV !== 2) && L() === 'en' && this.adult() && !Mic.active && !Speech.speaking && !UI.sheetOpen && !(window.Hands && window.Hands.on) && !(window.Lock && window.Lock.on); },
  offer() {
    this.asked = true;
    return new Promise(res => { const S = State.get().settings; const done = (v, keep) => { UI.pendingConfirm = null; if (keep) { S.liveVoice = v; S.liveVoiceV = 2; State.save(); } setTimeout(() => res(v), 290); };
      UI.pendingConfirm = () => done(false);   // closed without consent
      UI.sheet(t('nvAskT'), `<p class="muted">${h(t('nvAskL'))}</p><div class="alert info" style="margin-top:12px">${ICON.info}<div>${h(t('nvSent'))}</div></div><div class="alert ok">${ICON.check}<div>${h(t('nvNot'))}</div></div><p class="privacy">${h(t('nvSub'))}</p>`,
        [{ label: t('nvNo'), onClick: () => done(false, true) }, { label: t('nvYes'), cls: 'primary', onClick: () => done(true, true) }]); });
  },

};
Object.assign(STR.en, { spMed: 'This part is about medicine. It is on the screen.', spCare: 'The medical details are on the screen.', spNum: 'the number on the screen' });
/* anything else that speaks or stops also ends the natural voice */
{ const _s = Speech.speak; Speech.speak = function () { Natural.halt(); return _s.apply(this, arguments); }; const _x = Speech.stop; Speech.stop = function () { Natural.halt(); return _x.apply(this, arguments); }; }
/** say something from the adult assistant. tapped: the person pressed a button, so Himmapod may ask about the natural voice once */
Speech.nice = async function (text, done, tapped, reply) {
  text = String(text || '').trim(); const S = State.get().settings; const tag = speechTag(text); const lang = tag === 'en-US' && L() === 'en' ? 'en' : '';
  const keep = Natural.keep; Natural.keep = '';   // the voice this answer has begun with (flow.js)
  // Children's online speech is confined to approved Ask answers in childReply.
  if (UI.tab === 'ask' && AskSpeaker.child() || reply?.priv || reply?.deviceOnly || reply?.phrase || reply?.safety)
    return Speech.speak(text, done, reply, true);
  // A stream may disclose private details after the opening was read.
  // Replace those details with a neutral sentence before requesting audio.
  if (keep === 'live') return Natural.say(Natural.safe(text), 'en', done, reply);
  if (Recorded.on && Recorded.find(text)) return Speech.speak(text, done, reply);
  if (Natural.secret(text) || !text || !lang || !Natural.adult()) return Natural.textOnly();
  if (S.liveVoice === false || (S.liveVoice === undefined && !tapped)) return Natural.textOnly(t('dgOff'));
  this.unlock(); const run = this.run;
  if (reply) { this.reply = reply; this.preparingRun = run; Chat.paintSpeech(); }
  const on = await Natural.ready();
  if (run !== this.run) return;
  const accepted = on && (S.liveVoice === true || await Natural.offer());
  if (run !== this.run) return; // Stop, another reply or leaving the chat cancelled this request
  if (!accepted && S.liveVoice === true && !on) return Natural.unavailable();
  if (!accepted || S !== State.get().settings || S.liveVoice !== true) return Natural.textOnly();
  return Natural.say(Natural.safe(text), lang, done, reply);
};
// Local-only screens use Speech.speak exclusively.
Speech.himma = function (text, done, reply) { return this.nice(text, done || null, false, reply); };
Speech.niceToggle = function (text) { if (this.speaking) this.stop(); else this.nice(text, null, true); };
Act['tog-natural'] = async (el) => { const S = State.get().settings; if (S.liveVoice === true) { S.liveVoice = false; State.save(); Speech.stop(); } else await Natural.offer(); const v = S.liveVoice === true; const b = $('#s-family [data-act=tog-natural]') || el; b.classList.toggle('on', v); b.setAttribute('aria-checked', v); };
{ const row = () => { const e = $('#s-family [data-act=test-voice]'); if (!e || !Natural.on || L() !== 'en' || !Natural.adult() || $('#s-family [data-act=tog-natural]')) return; const on = State.get().settings.liveVoice === true; e.insertAdjacentHTML('beforebegin', `<div class="switch"><div class="t"><b>${h(t('nvT'))}</b><span>${h(t('nvSub'))}</span></div><button class="toggle ${on ? 'on' : ''}" role="switch" aria-checked="${on}" data-act="tog-natural" aria-label="${h(t('nvT'))}"></button></div>`); };
  const _f = UI.renderFamily; UI.renderFamily = function () { _f.apply(this, arguments); if (UI.tab !== 'family' || FS.isOpen()) return; row(); if (!Natural.known()) Natural.check().then(row); }; }
// The family controls this independently from the adult assistant's voice.
{
  const allowed = () => Natural.guardian() && L() === 'en' && UI.tab === 'family' &&
    Easy.sub === 'set-voice' && !FS.isOpen();
  const render = UI.renderFamily;
  UI.renderFamily = function () {
    const result = render.apply(this, arguments), el = $('#s-family [data-act=test-voice]');
    if (!el || !allowed() || $('#s-family [data-act=tog-child-voice]')) return result;
    const on = State.get().settings.childAskVoice === true;
    el.insertAdjacentHTML('beforebegin', '<div class="switch"><div class="t"><b>Deepgram for child Ask</b><span class="sub">New English replies only. A parent or guardian chooses.</span></div>' +
      '<button type="button" class="toggle '+(on?'on':'')+'" role="switch" aria-checked="'+on+'" data-act="tog-child-voice" aria-label="Deepgram for child Ask"></button></div>');
    return result;
  };
  Act['tog-child-voice'] = el => {
    if (!allowed()) return;
    const S = State.get().settings;
    const set = on => {
      if (!allowed() || S !== State.get().settings) return;
      Speech.stop(); Natural.cache.clear(); S.childAskVoice = on; State.save();
      el.classList.toggle('on', on); el.setAttribute('aria-checked', String(on));
    };
    if (S.childAskVoice === true) return set(false);
    UI.sheet('Allow Deepgram for child Ask?',
      '<p>For parents and guardians</p><p>Himma can send the text of new, non-private English replies to Deepgram to read aloud. It does not send microphone recordings. Fixed replies play on this device.</p><p>Private details stay on this device for speech. You can turn this off here at any time.</p>',
      [{label:'Cancel'}, {label:'I’m a guardian and I agree',cls:'primary',onClick:()=>set(true)}]);
  };
}
/* someone who uses the natural voice: find out early that it is there, so the first answer starts at once */
setTimeout(() => { const st = State.get(); if (st && st.onboarded && st.settings.liveVoice !== false && st.settings.lang === 'en') Natural.check(); }, 1200);
