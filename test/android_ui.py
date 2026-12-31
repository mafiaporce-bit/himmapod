#!/usr/bin/env python3
"""Tests the page as the Android app sees it: a fake window.HimmaAndroid records every call, and the test
plays the phone's part (heard text, speech finished, silence). Checks wake-up, the hands-free talk loop,
stop words, retries, back button, the wake-word settings and the agent address."""
import subprocess, sys, time, pathlib, json
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = sys.argv[1] if len(sys.argv) > 1 else "light"; PORT = 8783
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1", "-d", str(ROOT)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
FAKE = """
// these tests are about the phone's own voice; voice_ui.py checks the recordings
document.addEventListener('DOMContentLoaded', () => { Recorded.find = () => null; });
window.__calls = [];
window.__wake = {state:'ready', percent:100, wanted:false, running:false, listening:false, error:'', heard:'hey hima', sens:'normal', lastWake:'', lastWakeAgo:-1, lastReject:''};
const rec = (n) => (...a) => { window.__calls.push([n, ...a]); };
window.HimmaAndroid = {
  speak: rec('speak'), stopSpeaking: rec('stopSpeaking'), listen: rec('listen'), stopListening: rec('stopListening'), beep: rec('beep'),
  endConversation: rec('endConversation'), wakeDownload: rec('wakeDownload'), openOverlaySettings: rec('openOverlay'), openBatterySettings: rec('openBattery'), askMic: rec('askMic'),
  wakeSet: (on) => { window.__calls.push(['wakeSet', on]); window.__wake.wanted = on; window.__wake.running = on; window.__wake.listening = on; },
  wakeSens: (v) => { window.__calls.push(['wakeSens', v]); window.__wake.sens = v; },
  wakeStatus: () => JSON.stringify(window.__wake), canOverlay: () => false, batteryOk: () => true, micAllowed: () => true, version: () => '2.1.7',
  crashReport: () => JSON.stringify({ app: '2.1.7', android: '15', device: 'samsung SM-S928B', exits: [{ at: Date.now() - 3600e3, reason: 'native crash', code: 5, bad: true, detail: 'signal 11 (SIGSEGV) in libvosk.so' }, { at: Date.now() - 7200e3, reason: 'closed by the user', code: 10, bad: false, detail: '' }], java: '', notes: [{ at: Date.now() - 3500e3, text: 'wake listener failed: IOException' }] }),
  crashSeen: () => window.__seen || 0, crashClear: () => { window.__calls.push(['crashClear']); window.__seen = Date.now(); },
};
"""
errors = []
def calls(p, name=None): c = p.evaluate("window.__calls"); return [x for x in c if name is None or x[0] == name]
def last(p, name): c = calls(p, name); return c[-1] if c else None
def clear(p): p.evaluate("window.__calls = []")
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, color_scheme=SCHEME, timezone_id="Asia/Dubai")
        ctx.add_init_script(FAKE)
        p = ctx.new_page()
        p.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" and "Failed to load resource" not in m.text else None)
        p.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        p.route(lambda u: u.startswith("https://"), lambda r: r.abort())
        p.goto(f"http://127.0.0.1:{PORT}/index.html"); p.wait_for_timeout(600)
        assert p.evaluate("document.documentElement.classList.contains('in-app')")
        p.click("[data-act=ob-demo]"); p.wait_for_timeout(500); p.wait_for_timeout(900); p.evaluate("Pro.hide(); State.get().settings.nowCard = false")   # these tests are not about the reminder card (the missed-medicine card shows on opening)
        p.click(".tab[data-tab=today]")
        assert p.evaluate("[Agent.urls(), CMap.url(), Fam.url()]") == [["https://himmapod.netlify.app/api/agent"], "https://himmapod.netlify.app/api/map", "https://himmapod.netlify.app/api/family"], p.evaluate("Agent.urls()")   # a freshly installed app knows its server: nobody types an address
        # Private steps never use general speech, even with an older Android bridge.
        p.evaluate("FS.open()")
        p.evaluate("() => {\n            const pr = FS.newProfile('Sami', '6-8');\n            FS.profiles.push(pr); FS.setActive(pr.id);\n            pr.routines[0].steps[0].name = 'Take the demo bag';\n            FS.startChild(pr.routines[0].id);\n        }")
        read = p.locator("#fsv [data-act=fs-read]")
        clear(p); read.click()
        assert p.locator("#fsv .fsnotice").is_visible() and not calls(p, "speak")
        p.evaluate("() => { window.HimmaAndroid.speakLocal = (...args) => window.__calls.push(['local', ...args]); }")
        p.evaluate("HimmaNative.onWake(false)")
        assert p.evaluate("Hands.on && Mic.active")
        clear(p); read.click()
        sp = last(p, "local")
        assert sp and sp[1:3] == ["Take the demo bag", "en"] and not calls(p, "speak")
        assert calls(p).index(last(p, "stopListening")) < calls(p).index(sp)
        p.evaluate("id => HimmaNative.noLocalStep(id)", sp[3])
        assert not p.evaluate("!!FS.reading") and p.locator("#fsv .fsnotice").is_visible()
        read.click()
        p.evaluate("id => HimmaNative.onSpeakDone(id)", last(p,"local")[3])
        assert not p.evaluate("!!FS.reading") and not p.locator("#fsv .fsnotice").count()
        read.click(); clear(p); p.evaluate("Lock.set(true)")
        assert not p.evaluate("!!FS.reading") and calls(p, "stopSpeaking")
        p.evaluate("Lock.set(false); FS.close(); UI.go('today')")
        # --- wake-up: goes to Ask and listens right away, no spoken greeting
        clear(p); p.evaluate("HimmaNative.onWake()"); p.wait_for_timeout(300)
        assert p.locator(".tab.active[data-tab=ask]").count() == 1 and last(p, "listen") == ["listen", "en"] and not calls(p, "speak")
        p.evaluate("HimmaNative.onListening()"); assert not calls(p, "beep") and p.evaluate("Cue.last") == "listen", "one soft sound, not two"
        assert p.locator("#handsBar:not([hidden])").count() == 1 and "Listening" in p.inner_text("#handsBar"); shot = OUT / f"{SCHEME}-and-01-listening.png"; p.screenshot(path=str(shot))
        # The same microphone drives the circle. Only a real playback cue means speaking.
        assert p.evaluate("document.querySelector('#bigMic .hm-orb').dataset.mode === 'listening'")
        p.evaluate("HimmaNative.onMicLevel(7); HimmaNative.onHeard('Hello, Himma.')")
        p.wait_for_function("window.__calls.some(c=>c[0]==='speak')")
        greeting = last(p, 'speak')
        assert greeting[1] == "Hello! So happy to see you! What shall we do today?", greeting
        assert not p.evaluate("State.get().chat.length") and not p.locator("#chat .msg").count()
        p.evaluate("id=>HimmaNative.onSpeakStart(id)", greeting[3])
        assert p.evaluate("document.querySelector('#bigMic .hm-orb').dataset.mode === 'speaking'")
        p.evaluate("id=>HimmaNative.onSpeakError(id)", greeting[3])
        assert not p.evaluate("Hands.on || Mic.active || Speech.speaking")
        assert 'read aloud' in p.locator('#toast').inner_text()
        p.click('#bigMic')
        p.evaluate("id=>HimmaNative.onSpeakDone(id)", greeting[3])
        assert p.evaluate("Hands.on && Mic.active")
        # --- something heard -> answered out loud -> listens again
        clear(p); p.evaluate("HimmaNative.onHeard('which school is good for him')"); p.wait_for_timeout(1500)
        sp = last(p, "speak"); assert sp and sp[2] == "en" and len(sp[1]) > 10, sp
        assert "needs my ai" in sp[1].lower(), sp[1]
        assert "Speaking" in p.inner_text("#handsBar"); p.screenshot(path=str(OUT / f"{SCHEME}-and-02-speaking.png"))
        p.evaluate(f"HimmaNative.onSpeakDone('{sp[3]}')"); p.wait_for_timeout(1400)   # 5.5: one second, then she listens
        assert last(p, "listen"), "listens again after answering"; assert not calls(p, "endConversation")
        # --- tap answers are read out, and a tap counts as the reply during the talk
        p.evaluate("""(() => { const st = State.get(); st.chat.push({ role: 'bot', ai: true, text: 'Shall I go ahead?', choices: ['Confirm', 'Cancel'] }); State.save(); UI.renderAsk(); })()""")
        assert p.locator("#chat .choice").count() == 2
        clear(p); p.click("#chat .choice >> nth=1"); p.wait_for_timeout(1200)
        assert any(m["role"] == "me" and m["text"] == "Cancel" for m in p.evaluate("State.get().chat")), "tap sent as the reply"
        sp = last(p, "speak"); assert sp, "answered out loud"; p.evaluate(f"HimmaNative.onSpeakDone('{sp[3]}')"); p.wait_for_timeout(1400); assert last(p, "listen"), "still in the talk"
        p.evaluate("""(() => { const st = State.get(); st.chat.push({ role: 'bot', ai: true, text: 'Which one?', choices: ['The card', 'Therapy', 'School support'] }); State.save(); })()""")
        assert p.evaluate("(() => { const m = State.get().chat.slice(-1)[0]; return m.choices.length; })()") == 3
        # saying "Cancel" when it is one of the offered answers is an answer too, not "stop talking"
        p.evaluate("""(() => { const st = State.get(); st.chat.push({ role: 'bot', ai: true, text: 'Shall I go ahead?', choices: ['Confirm', 'Cancel'] }); State.save(); UI.renderAsk(); })()""")
        clear(p); p.evaluate("HimmaNative.onHeard('cancel')"); p.wait_for_timeout(1200); sp = last(p, "speak"); assert sp and "Hey Himma" not in sp[1], sp
        p.evaluate(f"HimmaNative.onSpeakDone('{sp[3]}')"); p.wait_for_timeout(1400); assert last(p, "listen") and not calls(p, "endConversation")
        # --- the phone closes its microphone too early: she goes on listening quietly; when the time is over she stops and hands the mic back to the wake listener
        clear(p); p.evaluate("HimmaNative.onListenEnd('nomatch')"); p.wait_for_timeout(300); assert last(p, "listen") and not last(p, "speak")
        clear(p); p.evaluate("Wait.t0 -= 60000"); p.wait_for_timeout(400)
        assert calls(p, "endConversation") and p.locator("#handsBar[hidden]").count() == 1, "silence ends the talk"
        # --- the Talk tile and the mic both start the hands-free talk; "thank you" ends it politely
        p.click(".tab[data-tab=today]"); clear(p); p.click(".tab.mid"); p.wait_for_timeout(300); assert last(p, "listen") and p.evaluate("Hands.on && Mic.active"), "changed: one tap on Ask starts the talk (before: Ask, then a tap on her)"
        clear(p); p.evaluate("HimmaNative.onHeard('thank you')"); p.wait_for_timeout(300); sp = last(p, "speak"); assert "Hey Himma" in sp[1]
        p.evaluate(f"HimmaNative.onSpeakDone('{sp[3]}')"); p.wait_for_timeout(1400); [p.wait_for_timeout(150) for _ in range(20) if not calls(p, "endConversation")]; assert calls(p, "endConversation") and p.locator("#handsBar[hidden]").count() == 1
        # --- tapping the bar stops at once
        clear(p); p.click("#micBtn"); p.wait_for_timeout(200); assert last(p, "listen"); p.click("#handsBar"); p.wait_for_timeout(200)
        assert calls(p, "stopListening") and calls(p, "endConversation")
        # --- emergency said out loud: card opens, no network wait
        clear(p); p.click("#micBtn"); p.wait_for_timeout(200); p.evaluate("HimmaNative.onHeard('emergency he is not breathing')"); p.wait_for_timeout(700)
        assert p.locator("#ecard.show").count() == 1 and "998" in last(p, "speak")[1]
        # --- back button: closes the talk, then the card, then goes Today, then leaves
        assert p.evaluate("HimmaNative.back()") is True; assert p.evaluate("HimmaNative.back()") is True and p.locator("#ecard.show").count() == 0
        assert p.evaluate("HimmaNative.back()") is True and p.locator(".tab.active[data-tab=today]").count() == 1; assert p.evaluate("HimmaNative.back()") is False
        # --- Listen on Today (the plan is private) uses a voice on this phone and gives the mic back when done
        clear(p); p.click("#readBtn"); p.wait_for_timeout(200); sp = last(p, "local"); assert sp and not last(p, "speak"); [p.evaluate("id => HimmaNative.onSpeakDone(id)", last(p, "local")[3]) for _ in range(12) if p.evaluate("Speech.speaking")]; p.wait_for_timeout(100); assert calls(p, "endConversation")
        # Arabic text goes to the Arabic voice
        p.click("[data-act=lang-toggle]"); p.wait_for_timeout(300); clear(p); p.click("#readBtn"); p.wait_for_timeout(200); assert last(p, "local")[2] == "ar"; p.click("#readBtn"); p.click("[data-act=lang-toggle]"); p.wait_for_timeout(300)
        # --- Family: wake-word settings work
        p.click(".tab[data-tab=family]"); p.wait_for_timeout(300)
        assert p.locator("[data-act=set-voice]").count() == 0; p.evaluate("Easy.open('set-help')"); assert "2.1.7" in p.inner_text("#s-family [data-act=about]"); assert p.evaluate("HimmaNative.back()") and p.evaluate("Easy.sub") == "settings" and p.evaluate("HimmaNative.back()") and p.evaluate("[Easy.sub, UI.tab]") == ["", "family"], "the phone's Back button goes up one page"; p.evaluate("Easy.open('set-voice')")
        p.click("#s-family [data-act=wake-settings]"); p.wait_for_timeout(400); assert "Off" in p.inner_text("#wkState")
        clear(p); p.click("#wkOn"); p.wait_for_timeout(1800); assert last(p, "wakeSet") == ["wakeSet", True] and "Listening for" in p.inner_text("#wkState")
        p.click("#wkSens [data-v=low]"); p.wait_for_timeout(200); assert last(p, "wakeSens") == ["wakeSens", "low"]
        p.click("#wkOverlay"); assert calls(p, "openOverlay"); assert p.locator("#wkBattery").count() == 0
        p.screenshot(path=str(OUT / f"{SCHEME}-and-03-wake-settings.png"), full_page=False)
        # --- why it closed by itself: only real crashes are listed, the report can be copied and cleared
        p.click("#wkCrash"); p.wait_for_timeout(400); txt = p.inner_text("#sheetBody")
        assert "native crash" in txt and "SIGSEGV" in txt and "closed by the user" not in txt and "wake listener failed" in txt, txt
        p.screenshot(path=str(OUT / f"{SCHEME}-and-04-crash.png"), full_page=False)
        p.click("#sheetFoot .btn:not(.primary)"); p.wait_for_timeout(300); assert calls(p, "crashClear")
        # --- agent address: a plain site address gets /api/agent added
        p.evaluate("State.get().settings.agentUrl = 'https://himma.example/'; Agent.reset()"); assert p.evaluate("Agent.urls()")[0] == "https://himma.example/api/agent"
        b.close()
finally:
    srv.terminate()
print("ERRORS:" if errors else "No console/page errors.")
for e in errors: print(" -", e[:300])
sys.exit(1 if errors else 0)
