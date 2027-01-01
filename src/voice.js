/* Fixed English prompts recorded in Deepgram Thalia and bundled with the app.
   Only exact matches play here. This path never sends text over the network. */
const Recorded = (() => {
  const TEXT = /*@@voice-text@@*/{}, SOUND = /*@@voice-sound@@*/{};
  const tidy = s => String(s || '').normalize('NFC').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/…/g, '...').replace(/\s+/g, ' ').trim();
  const list = Object.entries(TEXT).filter(([k]) => SOUND[k]).map(([k, v]) => [tidy(v), k]).sort((a, b) => b[0].length - a[0].length);
  const sound = k => { const b = atob(SOUND[k]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Blob([u], { type: 'audio/mpeg' }); };
  /** the recordings that make up this text, or null */
  function find(text) {
    let rest = tidy(text); const out = []; if (!rest || (Board.isOpen() ? Board.lang() : L()) !== 'en') return null;
    while (rest) {
      // Talk Board joins up to eight complete labels with a period.
      const hit = list.find(([s]) => rest === s || rest.startsWith(s + ' ') ||
        (!/[.!?]$/.test(s) && (rest === s + '.' || rest.startsWith(s + '. '))));
      if (!hit || out.length >= 8) return null;
      out.push(hit);
      rest = rest.slice(hit[0].length).replace(/^\.(?= |$)/, '').trim();
    }
    return out;
  }
  const on = () => State.get().settings.himmaVoice !== false;
  const allowed = () => on() && !FS.isOpen() && !AskFit.locked() && !window.Lock?.on &&
    (Board.isOpen() || Natural.adult());
  const me = { find, now: '', get on() { return on(); } };
  // Keep the catalogue available for the same checks as the other fixed prompts.
  for (const [key, line] of Object.entries(TEXT)) if ((key.startsWith('fe') || key.startsWith('dg')) && !STR.en[key]) STR.en[key] = line;
  me.ask = (text, done, reply) => {
    if (!on() || L() !== 'en' || UI.tab !== 'ask' || FS.isOpen() || Board.isOpen() || window.Lock?.on ||
        document.hidden || AskFit.locked() || reply?.deviceOnly || reply?.phrase || reply?.safety) return false;
    // The name remains on screen. There is no need to synthesize or send it.
    let line = text;
    if (reply?.feel === 'ask' && reply.who === 'me') {
      line = [t('feHere0'), reply.q, window.VoiceFirst?.on() ? t('feTell') : t('feWait')].join(' ');
    }
    if (reply?.support?.profile === 'emotional' && !window.VoiceFirst?.on() && me.find(reply.text))
      line = reply.text;
    const parts = me.find(line);
    if (!parts) return false;
    play(parts, done, reply);
    return true;
  };
  me.preview = () => {
    if (Speech.speaking) return Speech.stop();
    const sample = allowed() && find(TEXT.hello);
    if (!sample) return Natural.textOnly(L() === 'en' && !on() ? 'Turn on Himma’s English voice to hear this sample.' : '');
    return play(sample);
  };
  const local = Speech.speak;
  Speech.speak = function (text, done, reply) {
    const parts = allowed() && find(text);
    if (!parts) return local.apply(this, arguments);
    return play(parts, done, reply);
  };
  async function play(parts, done, reply) {
    const app = window.HimmaAndroid;
    Natural.used = 'recorded'; Speech.unlock(); if (Speech.speaking) Speech.stop(); else Natural.halt();
    try { if (app) { app.stopSpeaking(); if (app.pauseWake) app.pauseWake(); } } catch (e) { }
    const run = ++Speech.run; me.now = parts.map(p => p[0]).join(' '); Said.begin(me.now, { done, reply, audio: true }); Speech.reply = reply || null; Speech.speaking = Natural.playing = true; Natural.heard = false; Natural.paint();
    for (let i = 0; i < parts.length; i++) {
      for (let go = 0; ; go++) {
        try { await Natural.sound(sound(parts[i][1]), parts[i][0]); if (run !== Speech.run) return; break; }
        catch (e) {
          if (run !== Speech.run) return; if (go < 1) continue;   // once more
          Natural.playing = false; me.now = ''; return Natural.textOnly(t('dgRetry'));
        }
      }
    }
    Natural.playing = Speech.speaking = false; me.now = ''; Said.end(); Natural.paint();
    if (done) done(); else if (app && !(window.Hands && window.Hands.on)) app.endConversation();
  }
  Object.assign(STR.en, { rvT: "Himma's English voice", rvS: 'Play fixed English phrases offline in Deepgram’s Thalia voice.' });
  Object.assign(STR.ar, { rvT: 'صوت هِمّة بالإنجليزية', rvS: 'تشغيل العبارات الإنجليزية الثابتة بصوت ثاليا من Deepgram دون إنترنت.' });
  { const f = UI.renderFamily; UI.renderFamily = function () {
    f.apply(this, arguments); const e = $('#s-family [data-act=tog-simple]'), card = e && e.closest('.switch')?.parentElement; if (L() !== 'en' || !card || $('#s-family [data-act=tog-himma-voice]')) return; const v = on();
    card.insertAdjacentHTML('beforeend', `<div class="switch"><div class="t"><b>${h(t('rvT'))}</b><span class="sub">${h(t('rvS'))}</span></div><button class="toggle ${v ? 'on' : ''}" role="switch" aria-checked="${v}" data-act="tog-himma-voice" aria-label="${h(t('rvT'))}"></button></div>`);
  }; }
  Act['tog-himma-voice'] = el => { const S = State.get().settings; S.himmaVoice = !on(); Speech.stop(); State.save(); el.classList.toggle('on', S.himmaVoice); el.setAttribute('aria-checked', S.himmaVoice); };
  return me;
})();
