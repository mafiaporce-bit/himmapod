/* Himmapod 5.1 — a talk that flows like a phone call.
   The answer comes in while the AI is still writing it (agent.mjs, "stream"). Her first sentence is spoken at once, the steps, cards and
   question follow. When the AI needs longer she says so in two words, so nobody waits in silence.
   Flow.open(talk) starts it for one question, Agent.call feeds it, and the finished answer goes through Speech.nice as always: here only
   the part that was not said yet is spoken. Stopped or interrupted: the rest of that answer stays silent (it is on the screen).
   Stopped while she was still thinking (Back, Stop, another voice): nothing of that answer is said later.
   A false alarm (something loud, but no word followed): Speech.again() says the rest, from the sentence where she stopped. */
Object.assign(STR.en, { flLook: 'Let me look.', flWait: 'One moment.' });
const Flow = (() => {
  const nice = Speech.nice, eq = s => String(s || '').replace(/\s+/g, ' ').trim();
  return {
    on: false, early: '', said: '', voice: '', cut: false, q: [], busy: false, end: null, id: 0, timer: 0, look: 0, lost: [],
    /** the lists about parking and offers are only worth waiting for when the question is about them */
    wait(text) { return Know.PARK.test(text) || Know.PROMO.test(text) ? 2500 : 300; },
    /** the microphone opened: wake the server and read the lists now, not after the question */
    warm() { try { if (navigator.onLine === false || !State.get()?.settings.aiConsent) return; Agent.health(); Know.load(''); if (State.get().settings.liveVoice === true && L() === 'en') Natural.ready(); } catch (e) { } },
    open(talk) {
      this.off(); this.early = ''; this.voice = ''; const my = ++this.id; // A child's reply needs a privacy check on the whole answer before any voice request.
      this.on = !!talk && !Quiet.on && !window.Lock?.on && !AskSpeaker.child(); this.cut = false; Said.kept = null; this.lost = [];
      if (this.on && L() === 'en') this.timer = setTimeout(() => this.small(my, 'flWait'), 2600);
      return x => { if (my !== this.id) return; if (x.say) this.hear(eq(x.say)); else if (x.doing) this.small(my, 'flLook'); };
    },
    small(my, k) { if (my !== this.id || !this.on || this.said || this.busy || this.cut || Mic.active || L() !== 'en') return; clearTimeout(this.timer); this.play(t(k)); },
    hear(text) {
      if (L() === 'en' && Heard.claimsDone(text)) return; // wait for the outcome and the confirmation check
      clearTimeout(this.timer); if (!text) return; this.early = text; if (Agent.busy && UI.tab === 'ask') UI.renderAsk(); if (!this.on || this.said) return; this.said = text;
      if (Mic.active) this.cut = true;   // the person is talking right now: she does not talk over them. The answer is on the screen.
      if (this.cut) return; this.lead = text; if (this.busy) this.q.push(text); else this.play(text);
    },
    /** speaks one part and notices how it ended: read to the end, or stopped by the person */
    play(text) {
      const my = this.id, run0 = Speech.run, at = Date.now(); let run = -1; this.busy = true; clearInterval(this.look); Natural.used = ''; nice.call(Speech, text, null, false, null); const lead = text === this.lead;
      this.look = setInterval(() => {
        if (my !== this.id) { clearInterval(this.look); return; }
        if (lead && Natural.used) this.voice = Natural.used;   // the rest of this answer keeps the voice of its first sentence
        if (run < 0) { if (Speech.speaking) run = Speech.run; else if (Speech.run > run0 + 1 || Date.now() - at > 7000) this.over(false); return; }
        if (Speech.run !== run) { if (Speech.speaking && Speech.run === run + 1 && !this.cut) { run = Speech.run; return; } this.over(false); }   // the phone's voice took over the same words
        else if (!Speech.speaking) this.over(true);
      }, 50);
    },
    over(whole) { clearInterval(this.look); this.busy = false; if (!whole) { this.cut = true; this.lost = this.q; this.q = []; } if (this.q.length) { this.play(this.q.shift()); return; } const e = this.end; this.end = null; if (e) e(); },
    /** Stop, Back or another voice while she is still thinking: this answer stays silent */
    hush() { if (this.on && !this.busy) { clearTimeout(this.timer); this.cut = true; } },
    /** the whole answer is here: say what is missing */
    rest(text, done, reply) {
      const said = this.said, full = eq(text), left = said && full.startsWith(said) ? full.slice(said.length).trim() : full, me = this;
      clearTimeout(this.timer); this.on = false; this.said = '';
      if (Mic.active) this.cut = true;
      const go = () => { if (me.cut) { me.cut = false; Said.kept = { left, done, reply, lost: me.lost }; me.lost = []; if (done) done(); else if (!window.Hands?.on) Talk.again(120); return; } if (left) { Natural.keep = said ? me.voice : ''; return nice.call(Speech, left, done, false, reply); } if (done) done(); else Talk.again(); };
      if (this.busy) { this.end = go; if (reply) { Speech.reply = reply; Chat.paintSpeech(); } } else go();
    },
    off() { clearTimeout(this.timer); clearInterval(this.look); this.id++; this.on = this.busy = this.cut = false; this.said = ''; this.q = []; this.lost = []; this.end = null; },
  };
})();
{ const nice = Speech.nice; Speech.nice = function (text, done, tapped, reply) { if (Flow.on && !tapped) return Flow.rest(text, done, reply); if (Flow.busy || Flow.end) Flow.off(); return nice.apply(this, arguments); }; }
/* she is stopped while the answer is still being written: nothing of it is said later */
{ const stop = Speech.stop; Speech.stop = function () { Flow.hush(); return stop.apply(this, arguments); }; }
/** After a false alarm she goes on with the rest of her answer, from the sentence where she stopped. false = nothing was left to say. */
Speech.again = function () {
  const c = Said.cut, k = Said.kept; Said.cut = Said.kept = null; if (c && Date.now() - c.at > 8000 || !c && !k) return false;
  if (k) { const text = [c && c.rest, ...k.lost, k.left].filter(Boolean).join(' '); if (!text) return false; Natural.keep = Flow.voice; try { Speech.nice(text, k.done, false, k.reply); } finally { Natural.keep = ''; } return true; }   // her first sentence was cut: the rest of it, then the rest of the answer
  if (!c.rest) return false;
  if (c.live) Natural.say(c.rest, c.live, c.done, c.reply, ''); else { Natural.plain = !c.tape; try { Speech.speak(c.rest, c.done, c.reply, c.secret); } finally { Natural.plain = false; } }   // the same voice goes on
  return true;
};
Speech.again.can = () => !!(Said.kept || Said.cut && Said.cut.rest && Date.now() - Said.cut.at < 8000);
/* the first tap on the microphone */
{ const l = Mic.listen; Mic.listen = function () { const r = l.apply(this, arguments); if (this.active) Flow.warm(); return r; }; }
/* leaving Ask ends it */
{ const g = UI.go; UI.go = function (tab) { if (tab !== 'ask') Flow.off(); return g.apply(this, arguments); }; }
