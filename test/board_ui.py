#!/usr/bin/env python3
"""Talk board and My day in pictures: packaged Deepgram clips, no phone voice, the sentence strip, Arabic and girl/boy wording,
own buttons, and the First-Then picture schedule with done states."""
import subprocess, sys, time, pathlib, datetime
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = sys.argv[1] if len(sys.argv) > 1 else "light"; PORT = 8784
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1", "-d", str(ROOT)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
FAKE = """
window.__phone = [];
window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
Object.defineProperty(window, 'speechSynthesis', {value:{
  cancel(){}, speak(u){ __phone.push(u.text); },
  getVoices(){ return ['en-US','ar-SA'].map(lang => ({lang,name:lang,localService:true})); },
  speaking:false
}});
"""
errors = []
def guard(route):
    req = route.request
    if not req.url.startswith('http'): return route.continue_()
    if req.method != 'GET' or not req.url.startswith(f'http://127.0.0.1:{PORT}/'):
        errors.append(f'unexpected {req.method} request')
        return route.abort()
    if '/api/' in req.url: return route.fulfill(json={'ok': True})
    return route.continue_()
def play(p, selector, *expected):
    p.evaluate('clips.length = 0')
    p.click(selector)
    p.wait_for_function('n=>clips.length>=n', arg=len(expected), timeout=6000)
    assert p.evaluate('clips') == list(expected)
    assert not p.evaluate('__phone.length')
def silent(p, selector, phrase=None):
    p.evaluate('clips.length = 0')
    p.click(selector)
    p.wait_for_timeout(250)
    if phrase:
        assert p.locator('#bWords .chipw').last.inner_text().rstrip('.') == phrase
    assert not p.evaluate('clips.length || __phone.length || Speech.speaking')
def shot(p, n, full=False): p.screenshot(path=str(OUT / f"{SCHEME}-board-{n}.png"), full_page=full)
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--disable-webgl']); ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, color_scheme=SCHEME, timezone_id="Asia/Dubai")
        ctx.add_init_script(FAKE); p = ctx.new_page(); p.clock.set_fixed_time(datetime.datetime(2026, 12, 7, 10, 0, tzinfo=datetime.timezone.utc))
        p.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" and "Failed to load resource" not in m.text else None)
        p.on("pageerror", lambda e: errors.append(f"pageerror: {e}")); p.route("**/*", guard)
        p.goto(f"http://127.0.0.1:{PORT}/index.html"); p.wait_for_timeout(600); p.click("[data-act=ob-demo]"); p.click(".tab[data-tab=today]"); p.wait_for_timeout(500)
        shot(p, "00-today")
        # --- talk board
        p.evaluate("UI.go('family')"); p.wait_for_timeout(200); p.click("#s-family [data-act=open-board]"); p.wait_for_timeout(300); assert p.locator("#board.show").count() == 1
        assert p.locator("#board .bgrid .bb").count() == 6
        assert p.locator("#board .bgrid .pa-needs").count() >= 4
        p.click("#board [data-act=board-next]"); assert p.locator("#board .bgrid .bb").first.inner_text() == "Sick"
        p.click("#board [data-act=board-prev]")
        # Observe actual audio start events instead of faking successful playback.
        p.evaluate("""()=>{ window.clips=[]; const cue=Speech.cue;
          Speech.cue=function(kind,text){
            if(kind==='start' && Speech.audio?.src.startsWith('blob:')) clips.push(text);
            return cue.apply(this,arguments);
          };
        }""")
        play(p, "#board .bgrid .bb >> nth=0", "I need the toilet")
        play(p, "#board .bcore .bb >> nth=0", "Yes")
        assert p.locator("#bWords .chipw").count() == 2
        play(p, "[data-act=board-speak]", "I need the toilet", "Yes")
        p.click("[data-act=board-back]"); assert p.locator("#bWords .chipw").count() == 1; shot(p, "01-talk")
        p.click("[data-act=board-all]"); p.click("[data-act=board-cat][data-c=food]"); p.wait_for_timeout(100); play(p, "#board .bgrid .bb >> nth=1", "I want milk")
        p.click("[data-act=board-cat][data-c=hurt]"); p.wait_for_timeout(100); play(p, "#board .bgrid .bb >> nth=1", "My tummy hurts"); shot(p, "02-hurts")
        # Arabic board (the app itself stays in English), and wording for a girl
        p.click("[data-act=board-lang]"); p.wait_for_timeout(200); assert p.get_attribute("#board", "dir") == "rtl" and p.evaluate("document.documentElement.dir") == "ltr"
        p.click("[data-act=board-cat][data-c=needs]"); p.wait_for_timeout(100); silent(p, "#board .bgrid .bb >> nth=2", "أنا جائع")
        p.click("[data-act=board-settings]"); p.wait_for_timeout(350); p.click("#bsGirl [data-v='1']"); p.click("#bsBig"); p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(350)
        silent(p, "#board .bgrid .bb >> nth=2", "أنا جائعة"); assert p.locator("#board .bgrid.big").count() == 1; shot(p, "03-arabic-big")
        p.click("[data-act=board-lang]"); p.wait_for_timeout(200)
        # The board language is independent from the family settings.
        assert p.evaluate("""()=>{
            const settings=State.get().settings, original=settings.lang;
            try {
                settings.lang='ar';
                const eight=Array(8).fill('Yes').join('. ');
                return L()==='ar' && Board.lang()==='en' && Recorded.find(eight)?.length===8 &&
                  !Recorded.find(eight + '. Yes');
            } finally {settings.lang=original;}
        }""")
        # own button
        p.click("[data-act=board-all]"); p.click("[data-act=board-add]"); p.wait_for_timeout(350); p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(150); assert p.locator("#sheet.show").count() == 1, "needs a word"
        p.fill("#bcLabel", "Teddy <b>"); p.fill("#bcSay", "I want my teddy"); p.fill("#bcEmoji", "🧸"); p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(350)
        assert p.locator("[data-act=board-cat][data-c=mine].on").count() == 1 and p.locator("#board .bgrid .bb.c-mine b").inner_text() == "Teddy <b>"
        # Never play only the recorded prefix of a custom message.
        play(p, "#board .bcore .bb >> nth=0", "Yes")
        silent(p, "#board .bgrid .bb.c-mine", "I want my teddy")
        silent(p, "[data-act=board-speak]")
        shot(p, "04-mine")
        # --- my day in pictures
        p.click("[data-act=board-view][data-v=pics]"); p.wait_for_timeout(300); n0 = p.locator("#board .prow").count(); assert n0 >= 2 and p.locator("#board .pcardx.first").count() == 1
        p.click("[data-act=pic-add]"); p.wait_for_timeout(350); p.click("#sheetBody .pg >> nth=2"); p.fill("#paTime", "06:30"); p.click("#paEvery"); p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(350)
        assert p.locator("#board .prow").count() == n0 + 1 and "Brush teeth" in p.locator("#board .pcardx.first").inner_text(), p.locator("#board .pcardx.first").inner_text(); shot(p, "05-pics", True)
        silent(p, "[data-act=pic-speak]")
        p.locator("#board .prow").first.locator("[data-act=pic-say]").click()
        assert p.locator("#board .pcardx.first").inner_text().find("Brush teeth") >= 0
        p.click("[data-act=pic-done]"); p.wait_for_timeout(370); assert p.locator("#board .prow.done").count() >= 1 and "Brush teeth" not in p.locator("#board .pcardx.first").inner_text()
        for _ in range(12):
            if p.locator("[data-act=pic-done]").count() == 0: break
            p.click("[data-act=pic-done]"); p.wait_for_timeout(370)
        p.wait_for_function("clips.at(-1) === 'All done! Great job!'", timeout=4000)
        assert p.locator("#board .pempty.win").count() == 1 and not p.evaluate('__phone.length')
        shot(p, "06-all-done")
        st = p.evaluate("JSON.parse(localStorage.getItem('himma.v1'))"); assert len(st["board"]["routine"]) == 1 and len(st["board"]["custom"]) == 1 and st["board"]["girl"] is True
        assert any(v == "done" for v in st["status"].values()), "reminders marked done from the pictures"
        p.locator("#board .prow.done [data-act=pic-toggle]").first.click(); p.wait_for_timeout(200); assert p.locator("#board .pempty.win").count() == 0, "tap again to undo"
        p.click("[data-act=pic-manage]"); p.wait_for_timeout(350); p.click("[data-act=pic-del]"); p.wait_for_timeout(350); assert p.evaluate("State.get().board.routine.length") == 0
        p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(350); p.click("[data-act=board-close]"); p.wait_for_timeout(200); assert p.locator("#board.show").count() == 0
        assert not p.evaluate('__phone.length || Speech.speaking')
        p.reload(); p.click(".tab[data-tab=today]"); p.wait_for_timeout(600); p.evaluate("UI.go('family')"); p.wait_for_timeout(200); p.click("#s-family [data-act=open-board]"); p.wait_for_timeout(200); p.click("#board [data-v=pics]"); p.wait_for_timeout(300); assert p.locator("#board.show .ph2").count() == 1
        assert not p.evaluate('__phone.length')
        b.close()
finally:
    srv.terminate()
print("ERRORS:" if errors else "No console/page errors.")
for e in errors: print(" -", e[:300])
sys.exit(1 if errors else 0)
