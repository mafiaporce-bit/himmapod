#!/usr/bin/env python3
"""I'm lost (location in the message, call / WhatsApp / text links, voice trigger) and the QR emergency card
(the code is decoded here with OpenCV to prove a camera can read it)."""
import subprocess, sys, time, pathlib, datetime, urllib.parse
import cv2, numpy as np
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = sys.argv[1] if len(sys.argv) > 1 else "light"; PORT = 8785
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1", "-d", str(ROOT)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
FAKE = "window.__said = []; window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } }; Object.defineProperty(window, 'speechSynthesis', { value: { cancel() {}, speak(u) { window.__said.push(u.text + '|' + u.lang); }, getVoices() { return ['en-US', 'ar-SA', 'ur-PK', 'hi-IN', 'fil-PH', 'ml-IN'].map(lang => ({ lang, name: lang, localService: true })); }, speaking: false } });"
errors = []; sent = []
def shot(p, n, full=False): p.screenshot(path=str(OUT / f"{SCHEME}-safety-{n}.png"), full_page=full)
def decode(png):
    img = cv2.imdecode(np.frombuffer(png, np.uint8), cv2.IMREAD_COLOR); txt, pts, _ = cv2.QRCodeDetector().detectAndDecode(img); return txt
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, color_scheme=SCHEME, timezone_id="Asia/Dubai", geolocation={"latitude": 24.48818, "longitude": 54.60845, "accuracy": 18}, permissions=["geolocation"], accept_downloads=True)
        ctx.add_init_script(FAKE); p = ctx.new_page(); p.clock.set_fixed_time(datetime.datetime(2026, 12, 7, 10, 0, tzinfo=datetime.timezone.utc))
        p.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" and "Failed to load resource" not in m.text else None)
        p.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        p.route(lambda u: u.startswith("https://"), lambda r: (sent.append(r.request.url), r.abort()))
        p.goto(f"http://127.0.0.1:{PORT}/index.html"); p.wait_for_timeout(600); p.click("[data-act=ob-demo]"); p.click(".tab[data-tab=today]"); p.wait_for_timeout(500)
        # --- I'm lost, from the emergency card
        p.click("#s-today .tdquick [data-act=open-ecard]"); p.wait_for_timeout(300); assert p.locator("#ecard .ecrow .btn").count() == 2; shot(p, "00-ecard", True)
        p.click("#ecard [data-act=lost]"); p.wait_for_timeout(900); assert p.locator("#lost.show").count() == 1
        assert p.locator("#lost .lloc.ok").count() == 1, "location found"; said = p.evaluate("window.__said"); assert said and "Stay calm" in said[-1], said
        name = p.evaluate("State.get().person.name.split(' ')[0]"); assert name in p.locator("#lost .lcard").inner_text() and "اسمي" in p.locator("#lost .lcard .alt").inner_text()
        n = p.locator("#lost .lperson").count(); assert 1 <= n <= 3
        wa = p.locator("#lost .lperson a[href^='https://wa.me/']").first.get_attribute("href"); sms = p.locator("#lost .lperson a[href^='sms:']").first.get_attribute("href"); tel = p.locator("#lost .lperson a[href^='tel:']").first.get_attribute("href")
        msg = urllib.parse.unquote(wa.split("text=")[1]); assert "I am lost and I need help." in msg and "https://maps.google.com/?q=24.48818,54.60845" in msg and name in msg, msg
        assert wa.split("/")[3].split("?")[0].isdigit() and wa.split("/")[3].startswith("971"), wa; assert "body=" in sms and tel.startswith("tel:")
        assert p.locator("#lost a[href='tel:999']").count() == 1; assert p.locator("#lost a[href^='https://maps.google.com/?q=24.48818,54.60845']").count() == 1; shot(p, "01-lost", True)
        p.click("[data-act=lost-say]"); assert "I am lost" in p.evaluate("window.__said")[-1]
        assert not any("24.488" in u for u in sent), "the location is never sent anywhere by the app"
        p.keyboard.press("Escape"); p.wait_for_timeout(150); assert p.locator("#lost.show").count() == 0 and p.locator("#ecard.show").count() == 1 and p.evaluate("Lost.pos") is None
        # --- QR emergency card: names + contacts only by default
        p.click("#ecard [data-act=qr-open]"); p.wait_for_timeout(400); png = p.locator("#qrCanvas").screenshot(); txt = decode(png)
        want = p.evaluate("QR.text(false)"); assert txt == want, (txt, want); assert txt.startswith("EMERGENCY CARD") and "CALL " in txt and "+971" in txt and "Allergies" not in txt and "Medicines" not in txt, txt; shot(p, "02-qr", True)
        p.click("[data-act=qr-mode][data-v='1']"); p.wait_for_timeout(300); txt2 = decode(p.locator("#qrCanvas").screenshot()); assert txt2 == p.evaluate("QR.text(true)") and "Allergies:" in txt2, txt2
        assert p.evaluate("State.get().qr.full") is True; shot(p, "03-qr-medical", True)
        with p.expect_download() as d: p.click("[data-act=qr-save]")
        f = OUT / f"{SCHEME}-safety-poster.png"; d.value.save_as(str(f)); img = cv2.imread(str(f)); assert img.shape[:2] == (1920, 1080); t3, _, _ = cv2.QRCodeDetector().detectAndDecode(img); assert t3 == txt2, "the saved lock-screen picture scans"
        # Arabic names survive the trip
        p.evaluate("State.get().person.name = 'زين العابدين'; State.get().contacts[0].name = 'أم زين'; QR.open()"); p.wait_for_timeout(250); t4 = decode(p.locator("#qrCanvas").screenshot()); assert "زين العابدين" in t4 and "أم زين" in t4, t4
        p.click("[data-act=qr-back]"); p.wait_for_timeout(200); assert p.locator("#ecard .ecrow").count() == 1; p.click("[data-act=close-ecard]")
        # --- by voice / typing: opens at once, no network
        p.evaluate("UI.go('ask')"); p.wait_for_timeout(200); n0 = len(sent); p.fill("#askInput", "I'm lost"); p.evaluate("Act.send()"); p.wait_for_timeout(500)
        assert p.locator("#lost.show").count() == 1 and len(sent) == n0; p.click("[data-act=lost-close]")
        for bad in ["I'm lost with this form, what do I do?", "وضعت الدواء في الحقيبة"]: assert p.evaluate("Lost.heard(%r)" % bad) is False, bad
        for good in ["i am lost", "Im lost please help", "أنا تائه", "ضعت"]: assert p.evaluate("Lost.heard(%r)" % good) is True, good
        # --- Family screen buttons, no contacts, no location
        p.evaluate("UI.go('family')"); p.wait_for_timeout(200); assert p.locator("#famHelp [data-act=lost]").is_visible() and p.locator("#s-family [data-sub=medcard]").is_visible()
        p.evaluate("State.get().contacts = []; State.get().person.name=''; State.saveNow()")
        # Clearing permissions alone leaves Chrome's cached fix available in this document.
        # Start a fresh document with explicit denial, on the same saved demo profile.
        ctx.clear_permissions(); ctx.grant_permissions([], origin=f"http://127.0.0.1:{PORT}")
        p.reload(); p.evaluate("UI.go('family')")
        assert p.evaluate("async () => (await navigator.permissions.query({name:'geolocation'})).state") == "denied"
        p.click("#s-family [data-act=lost]"); p.wait_for_timeout(700)
        assert p.locator("#lost [data-act=lost-add]").count() == 1 and p.locator("#lost .lloc.ok").count() == 0 and p.locator("#lost [data-act=lost-locate]").count() == 1; shot(p, "04-lost-empty", True)
        p.click("[data-act=lost-close]"); p.click("#s-family [data-sub=medcard]"); p.wait_for_timeout(200); p.click("#s-family [data-act=qr-open]"); p.wait_for_timeout(300); assert p.locator("#qrCanvas").count() == 0 and "first" in p.locator("#ecardIn").inner_text().lower()
        p.click("[data-act=close-ecard]")
        # Arabic screen
        p.evaluate("Demo.load && 0"); p.evaluate("State.get().settings.lang='ar'; State.get().person.name='Sami'; UI.applySettings(); UI.render(); Lost.open()"); p.wait_for_timeout(500); assert "أنا تائه" in p.locator("#lost h1").inner_text(); shot(p, "05-lost-ar", True)
        b.close()
finally:
    srv.terminate()
print("ERRORS:" if errors else "No console/page errors.")
for e in errors: print(" -", e[:300])
