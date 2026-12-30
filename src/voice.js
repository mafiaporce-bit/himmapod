/* Himma's recorded English voice (Deepgram, Thalia). Only fixed sentences: src/voice/sentences.json, recorded once on GitHub
   by src/voice/record.py. Nothing is sent while the app runs, and it works without internet.
   A text that is not made completely of recorded sentences (a plan, a medicine, a place, a name, an answer of the AI) is read
   by the phone's own voice from start to end: never two voices in one text. Arabic and the other languages: always the phone.
   Not on children's pages. */
const Recorded = (() => {
  const TEXT = /*@@voice-text@@*/{}, SOUND = /*@@voice-sound@@*/{};
  const tidy = s => String(s || '').normalize('NFC').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/…/g, '...').replace(/\s+/g, ' ').trim();
  const list = Object.entries(TEXT).filter(([k]) => SOUND[k]).map(([k, v]) => [tidy(v), k]).sort((a, b) => b[0].length - a[0].length);
  const sound = k => { const b = atob(SOUND[k]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Blob([u], { type: 'audio/mpeg' }); };
  /** the recordings that make up this text, or null */
  function find(text) {
    let rest = tidy(text); const out = []; if (!rest || L() !== 'en') return null;
    while (rest) { const hit = list.find(([s]) => rest === s || rest.startsWith(s + ' ')); if (!hit || out.length > 5) return null; out.push(hit); rest = rest.slice(hit[0].length).trim(); }
    return out;
  }
  const on = () => State.get().settings.himmaVoice !== false;
  const allowed = () => on() && Natural.adult() && !FS.isOpen() && !Board.isOpen();
  const me = { find, now: '', get on() { return on(); } };
  const phone = Speech.speak;
  Speech.speak = function (text, done, reply) {
    const parts = allowed() && me.find(text); if (!parts) return phone.apply(this, arguments);
    return play(parts, done, reply);
  };
  async function play(parts, done, reply) {
    const app = window.HimmaAndroid;
    Speech.unlock(); if (Speech.speaking) Speech.stop(); else Natural.halt();
    try { if (app) { app.stopSpeaking(); if (app.pauseWake) app.pauseWake(); } else speechSynthesis.cancel(); } catch (e) { }
    const run = ++Speech.run; me.now = parts.map(p => p[0]).join(' '); Said.begin(me.now, { done, reply, audio: true }); Speech.reply = reply || null; Speech.speaking = Natural.playing = true; Natural.paint();
    for (let i = 0; i < parts.length; i++) {
      try { await Natural.sound(sound(parts[i][1]), parts[i][0]); if (run !== Speech.run) return; }
      catch (e) { if (run !== Speech.run) return; Natural.playing = false; me.now = ''; phone.call(Speech, parts.slice(i).map(p => p[0]).join(' '), done, reply); return; }   // the phone says the rest
    }
    Natural.playing = Speech.speaking = false; me.now = ''; Said.end(); Natural.paint();
    if (done) done(); else if (app && !(window.Hands && window.Hands.on)) app.endConversation();
  }
  Object.assign(STR.en, { rvT: "Himma's English voice", rvS: 'A recorded AI voice for short fixed sentences. Everything else uses the voice of your phone.' });
  Object.assign(STR.ar, { rvT: 'صوت هِمّة بالإنجليزية', rvS: 'صوت مسجّل بالذكاء الاصطناعي للجمل القصيرة الثابتة. كل شيء آخر بصوت هاتفك.' });
  { const f = UI.renderFamily; UI.renderFamily = function () {
    f.apply(this, arguments); const e = $('#s-family [data-act=tog-simple]'), card = e && e.closest('.switch')?.parentElement; if (L() !== 'en' || !card || $('#s-family [data-act=tog-himma-voice]')) return; const v = on();
    card.insertAdjacentHTML('beforeend', `<div class="switch"><div class="t"><b>${h(t('rvT'))}</b><span class="sub">${h(t('rvS'))}</span></div><button class="toggle ${v ? 'on' : ''}" role="switch" aria-checked="${v}" data-act="tog-himma-voice" aria-label="${h(t('rvT'))}"></button></div>`);
  }; }
  Act['tog-himma-voice'] = el => { const S = State.get().settings; S.himmaVoice = !on(); Speech.stop(); State.save(); el.classList.toggle('on', S.himmaVoice); el.setAttribute('aria-checked', S.himmaVoice); };
  return me;
})();
