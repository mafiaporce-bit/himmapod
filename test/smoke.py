#!/usr/bin/env python3
"""Smoke test for Himma: walks onboarding, every tab, sheets, reminders, letter reader (paste), emergency card,
Arabic RTL and settings. Collects console/page errors and saves screenshots."""
import subprocess, sys, time, pathlib, json
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = sys.argv[1] if len(sys.argv) > 1 else "light"
srv = subprocess.Popen([sys.executable, "-m", "http.server", "8781", "--bind", "127.0.0.1", "-d", str(ROOT)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
errors = []
def shot(p, name, full=False): p.screenshot(path=str(OUT / f"{SCHEME}-{name}.png"), full_page=full)
def close(p):
    if p.locator("#sheet.show").count(): p.click("#sheet .head [data-act=close-sheet]"); p.wait_for_timeout(300)
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, color_scheme=SCHEME, timezone_id="Asia/Dubai",
            user_agent="Mozilla/5.0 (Linux; Android 14; SM-S928B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36")
        p = ctx.new_page()
        p.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" and "Failed to load resource" not in m.text else None)
        p.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        p.route(lambda u: u.startswith("https://"), lambda r: r.abort())
        p.goto("http://127.0.0.1:8781/index.html"); p.wait_for_timeout(600)
        assert p.locator("#onboard.show").count() == 1, "onboarding should show"
        shot(p, "01-onboard")
        # 5.0: short pages (start.js): name, look, what to turn on, ready. Who Himma helps is asked later on Today.
        p.click("[data-act=ob-next]"); p.wait_for_timeout(200)
        assert p.locator("[data-act=hr-eng]").count() == 4, "5.4: the language and My English come first"; shot(p, "02-language"); p.click("[data-act=ob-next]"); p.wait_for_timeout(200)
        p.fill("#obU", "Mariam"); shot(p, "02-name"); p.click("[data-act=ob-next]"); p.wait_for_timeout(200)
        assert p.locator("#obNeeds .ppt").count() == 12, "5.5: what fits you"; shot(p, "02-fits"); p.click("[data-act=ob-skip2]"); p.wait_for_timeout(200)
        shot(p, "03-look"); p.click("[data-act=ob-next]"); p.wait_for_timeout(200)
        p.click("[data-act=ob-big]"); p.wait_for_timeout(150); shot(p, "04-turn-on"); p.click("[data-act=ob-next]"); p.wait_for_timeout(200)
        p.click(".obback"); p.wait_for_timeout(300); assert p.get_attribute("[data-act=ob-big]", "aria-checked") == "true", "Back keeps the choice"
        p.click("[data-act=ob-next]"); p.wait_for_timeout(200); p.click("[data-act=ob-around]"); p.wait_for_timeout(400)
        assert p.locator("#onboard.show").count() == 0, "onboarding closes"
        assert p.evaluate("State.get().user.name") == "Mariam" and p.evaluate("State.get().person.emirate") == "Abu Dhabi"
        p.click("#whoCard [data-act=edit-person]"); p.wait_for_timeout(350); p.fill("#ppName", "Omar"); p.fill("#ppAge", "7"); p.click("#ppNeeds [data-n=autism]"); p.click("#ppNeeds [data-n=speech]"); assert p.evaluate("State.get().person.name") == "", "saved only with Save"; p.click("[data-act=person-save]"); p.click("[data-act=md-no]", timeout=8000); p.wait_for_timeout(500)   # "Shall I make the Ask page fit Omar?" No: this test needs the normal page
        assert "Omar" in p.inner_text("#s-family .ppnm"), "Save shows the profile"; p.click(".tab[data-tab=today]"); p.wait_for_timeout(300)
        assert p.locator("#whoCard").count() == 0, "the card goes when there is a name"
        st = p.evaluate("JSON.parse(localStorage.getItem('himma.v1'))")
        assert st["person"]["name"] == "Omar" and set(st["person"]["needs"]) == {"autism", "speech"}, st["person"]
        assert st["settings"]["textSize"] == 2, st["settings"]["textSize"]
        shot(p, "05-today-empty")
        # add reminders: weekly medicine + one-off appointment
        p.click("#s-today [data-sub=plan]"); p.wait_for_timeout(200); assert "Today's plan" in p.inner_text(".ezhead"); p.click("#s-today .plancard [data-act=new-reminder]"); p.wait_for_timeout(250)
        p.fill("#rTitle", "Morning medicine"); p.fill("#rTime", "08:00"); shot(p, "06-reminder-form")
        p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(250)
        p.click("#s-today .plancard [data-act=new-reminder]"); p.wait_for_timeout(250)
        p.fill("#rTitle", "Speech therapy"); p.click("#rKind [data-k=therapy]"); p.fill("#rTime", "23:50"); p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(250)
        n_items = p.locator("#s-today .list .item").count(); print("today items:", n_items)
        assert n_items >= 2, "two reminders today"
        print("alerts:", p.locator("#s-today .alert").count())
        shot(p, "07-today")
        # mark done / undo
        p.locator("#s-today .list .item [data-act=occ-done]").first.click(); p.wait_for_timeout(200)
        assert p.locator("#s-today .list .item.done").count() >= 1, "done marks"
        # move therapy
        p.locator("#s-today .list .item .txt").nth(1).click(); p.wait_for_timeout(250); shot(p, "08-occ-sheet")
        p.click("#sheetFoot .btn:has-text('Move')"); p.wait_for_timeout(400); shot(p, "09-move")
        p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(300)
        st = p.evaluate("JSON.parse(localStorage.getItem('himma.v1'))"); print("moves:", list(st["moves"].values()))
        assert len(st["moves"]) == 1
        p.click("[data-act=day-next]"); p.wait_for_timeout(150); p.click("[data-act=day-prev]"); p.wait_for_timeout(150)
        # letter reader: paste path
        p.click(".tab.mid"); p.wait_for_timeout(200); p.click("#ezActs [data-act=read-letter]"); p.wait_for_timeout(250); shot(p, "10-letter-start")
        p.click("[data-act=doc-paste]"); p.wait_for_timeout(500)
        p.fill("#dText", "Dear parent,\nThe assessment is on 15/01/2027 at 10:30 am. Please also come on 3 February 2027.\nموعد المتابعة يوم ٢٠/٠٢/٢٠٢٧ الساعة 9:00 ص")
        p.wait_for_timeout(700); dates = p.locator("#dDates .row").count(); print("dates found:", dates)
        assert dates == 3, f"expected 3 dates, got {dates}"
        shot(p, "11-letter-result")
        p.locator("#dDates [data-act=doc-remind]").first.click(); p.wait_for_timeout(200)
        p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(300)
        st = p.evaluate("JSON.parse(localStorage.getItem('himma.v1'))"); assert len(st["docs"]) == 1 and any(r["date"] == "2027-01-15" and r["time"] == "10:30" for r in st["reminders"]), "doc saved and reminder added"
        # OCR offline path (CDN blocked) -> graceful message
        p.click(".tab.mid"); p.wait_for_timeout(200); p.click("#ezActs [data-act=read-letter]"); p.wait_for_timeout(250)
        p.set_input_files("#picFile", str(ROOT / "assets" / "icon-192.png")); p.wait_for_timeout(1200)
        txt = p.locator("#sheetBody").inner_text(); print("ocr offline msg:", txt[:80].replace("\n", " ")); shot(p, "12-ocr-offline"); close(p)
        # emergency card
        p.click(".tab[data-tab=today]"); p.click("#s-today .tdquick [data-act=open-ecard]"); p.wait_for_timeout(250); shot(p, "13-ecard"); p.click("#ecard [data-act=close-ecard]"); p.wait_for_timeout(150)
        # ask
        p.click(".tab[data-tab=ask]"); p.wait_for_timeout(250)
        p.fill("#askInput", "remind me about speech therapy"); p.click("[data-act=send]"); p.wait_for_timeout(1000)
        assert p.locator("#sheet.show").count() == 1, "ask opened reminder form"; close(p)
        p.fill("#askInput", "what is the weather"); p.click("[data-act=send]"); p.wait_for_timeout(300); shot(p, "14-ask")
        # benefits
        p.click(".tab[data-tab=today]"); p.evaluate("UI.go('benefits')"); p.wait_for_timeout(250); shot(p, "15-benefits", True)
        p.locator("#s-benefits [data-act=edit-benefit]").first.click(); p.wait_for_timeout(250)
        p.click(".bnseg [data-s=active]"); p.wait_for_timeout(150); p.fill("#bExp", "2026-12-20"); p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(250)
        # places
        p.evaluate("UI.go('places')"); p.wait_for_timeout(250)
        p.evaluate("Act._placeForm(null)"); p.wait_for_timeout(250); p.fill("#pName", "Test Mall"); p.click("#pPod [data-v=yes]"); p.fill("#pSpots", "Entrance B"); p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(250)
        p.locator("#s-places [data-act=open-place]").first.click(); p.wait_for_timeout(250); shot(p, "16-place")
        p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(600)
        assert p.input_value("#rTitle").startswith("Visit"), "plan visit prefilled"; close(p)
        assert p.locator("#s-places .ezp.yes").count() == 1; shot(p, "17-places")
        # family + settings
        p.click(".tab[data-tab=family]"); p.wait_for_timeout(250); shot(p, "18-family", True)
        p.click("[data-sub=people]"); p.wait_for_timeout(150); p.click("[data-act=add-contact]"); p.wait_for_timeout(200); p.fill("#cName", "Ahmed"); p.fill("#cPhone", "+971500000002"); p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(200)
        p.click("[data-act=ez-back]"); p.click("[data-sub=medcard]"); p.wait_for_timeout(150); p.click("#s-family [data-act=edit-medical]"); p.wait_for_timeout(200); p.fill("#mAll", "Peanuts"); p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(200)
        p.click("#s-family [data-act=ez-back]"); p.wait_for_timeout(150); p.click("[data-sub=settings]"); p.click("[data-sub=set-look]"); p.wait_for_timeout(150); p.click("[data-act=tog-contrast]"); p.wait_for_timeout(200); shot(p, "19-contrast")
        p.click("[data-act=tog-contrast]"); p.click("[data-act=tog-simple]"); p.wait_for_timeout(200)
        p.click(".tab[data-tab=today]"); p.wait_for_timeout(200); shot(p, "20-simple"); p.click(".tab[data-tab=family]"); p.evaluate("Easy.open('set-look')"); p.click("[data-act=tog-simple]"); p.click("[data-act=ez-back]"); assert "Settings" in p.inner_text("#s-family .ezhead"); p.click("[data-act=ez-back]"); assert p.locator("#s-family .tlme").is_visible()
        # Arabic
        p.click("[data-act=lang-toggle]"); p.wait_for_timeout(300)
        assert p.evaluate("document.documentElement.dir") == "rtl"
        p.click(".tab[data-tab=today]"); p.wait_for_timeout(250); shot(p, "21-ar-today")
        p.evaluate("UI.go('benefits')"); p.wait_for_timeout(200); shot(p, "22-ar-benefits")
        p.click(".tab[data-tab=family]"); p.wait_for_timeout(200); shot(p, "23-ar-family")
        p.click("[data-act=lang-toggle]"); p.wait_for_timeout(200)
        # read screen (speechSynthesis present in chromium?) — just ensure no crash
        p.click(".tab[data-tab=today]"); p.click("[data-act=set-voice]") if False else None
        p.evaluate("State.get().settings.voice='phone'"); p.click("#readBtn"); p.wait_for_timeout(300); p.click("#readBtn")
        # reload persistence
        p.reload(); p.wait_for_timeout(600); assert p.locator("#onboard.show").count() == 0
        p.click(".tab[data-tab=today]")
        p.click("#s-today [data-sub=plan]"); assert p.locator("#s-today .list .item").count() >= 1, "persisted"
        # demo
        p.click(".tab[data-tab=family]"); p.evaluate("Easy.open('set-help')"); p.click("[data-act=demo]"); p.wait_for_timeout(250); p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(500)
        shot(p, "24-demo-today"); shot(p, "24b-demo-full", True)
        print("demo alerts:", p.locator("#s-today .alert").count(), "items:", p.locator("#s-today .list .item").count())
        p.click(".tab[data-tab=services]"); p.click("[data-sub=letters]"); p.locator("#s-services [data-act=open-doc]").first.click(); p.wait_for_timeout(500)
        print("demo doc dates:", p.locator("#dDates .row").count()); shot(p, "25-demo-doc"); close(p)
        b.close()
finally:
    srv.terminate()
print("ERRORS:" if errors else "No console/page errors.")
for e in errors: print(" -", e[:300])
sys.exit(1 if errors else 0)
