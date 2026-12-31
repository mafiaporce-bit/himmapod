#!/usr/bin/env python3
"""My card: the photo stays on this phone (no request, not in the main storage, the backup, family sharing or the AI), hidden place data is removed, it closes when the phone
locks, Delete and Delete all remove it. Please help me: the sign in English and Arabic without names or medical notes, up to 3 needs, Back, six languages, small phone, big letters."""
import subprocess, sys, time, pathlib, json, io
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = sys.argv[1] if len(sys.argv) > 1 else "light"; PORT = 8816; BASE = f"http://127.0.0.1:{PORT}"
srv = subprocess.Popen(["node", str(ROOT / "test" / "dev_server.mjs"), str(PORT)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.2); errors = []; sent = []
def card(name, color, exif=True):   # a made-up card with a place hidden in the picture, like a phone camera adds
    im = Image.new("RGB", (2400, 1500), color); d = ImageDraw.Draw(im); d.rectangle((80, 80, 2320, 1420), fill="#eef7f4"); d.text((300, 300), "SAMPLE", fill="#111", font_size=300); ex = Image.Exif(); ex[0x010F] = "SECRETPHONE"; ex[0x8825] = {1: "N", 2: (24.0, 27.0, 0.0), 3: "E", 4: (54.0, 22.0, 0.0)}; b = io.BytesIO(); im.save(b, "JPEG", exif=ex); return {"name": name, "mimeType": "image/jpeg", "buffer": b.getvalue()}
def agent(r):
    if r.request.method == "GET": o = {"ok": True, "service": "himma-agent", "hasKey": True, "model": "m", "places": "osm"}
    else: o = {"ok": True, "message": "Here it is.", "actions": [{"type": "open", "what": "helpsign"}], "questions": [], "choices": []}
    r.fulfill(status=200, content_type="application/json", body=json.dumps(o))
FAKE = "window.HimmaAndroid = new Proxy({ isLocked: () => window.__locked === true, wakeStatus: () => '{}', micAllowed: () => true, canOverlay: () => true, batteryOk: () => true, crashReport: () => '', crashSeen: () => 0, smsState: () => 'off', version: () => '1' }, { get: (t, k) => t[k] || (() => {}) });"
def page(b, w=360, hh=740, app=False):
    c = b.new_context(viewport={"width": w, "height": hh}, is_mobile=True, has_touch=True, color_scheme=SCHEME, timezone_id="Asia/Dubai"); p = c.new_page(); p.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
    if app: p.add_init_script(FAKE)
    p.on("request", lambda r: sent.append((r.method, r.url, r.post_data_buffer or b"")) if not r.url.startswith("blob:") and not r.url.startswith("data:") else None)
    p.route(lambda u: u.startswith("https://"), lambda r: r.abort()); p.route("**/api/agent", agent); p.goto(f"{BASE}/index.html"); p.wait_for_timeout(500); p.click("[data-act=ob-demo]"); p.wait_for_timeout(500)
    p.evaluate("Pro.hide(); State.get().settings.nowCard = false; State.get().settings.aiConsent = true; State.save(); UI.go('services')"); p.wait_for_timeout(200); return p
def add(p, f, sel="#mycard [data-act=mc-pick]"):
    with p.expect_file_chooser() as fc: p.locator(sel).last.click()
    p.evaluate("document.querySelector('#toast').textContent = ''"); fc.value.set_files(f); p.wait_for_function("/on this phone only|could not read/.test(document.querySelector('#toast').textContent)", timeout=15000); p.wait_for_timeout(250)
KEYS = "CardDB.tx('readonly', s => s.getAllKeys())"
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(); p = page(b)
        # --- told first, then added
        assert "Only on this phone" in p.inner_text("[data-act=mc-open]"); p.click("#s-services [data-act=mc-open]"); p.wait_for_timeout(300); tx = p.inner_text("#mycard"); assert "Your card stays on this phone. Himmapod does not upload it or share it with anyone. You can delete it any time." in tx and "the photo is gone" in tx and "real card" in tx; p.screenshot(path=str(OUT / f"{SCHEME}-mc-new.png"))
        n0 = len(sent); add(p, card("card.jpg", "#0b6b5c")); assert p.locator("#mycard .mcphoto img").is_visible() and p.evaluate(KEYS) == ["front"]
        p.click("#mycard [data-act=mc-add][data-side=back]"); p.wait_for_timeout(350); add(p, card("back.jpg", "#884400"), "#sheetBody [data-act=mc-pick]"); assert p.evaluate(KEYS) == ["back", "front"] and "on" in p.locator("#mycard [data-act=mc-side][data-side=back]").get_attribute("class"); p.click("#mycard [data-act=mc-side][data-side=front]"); p.screenshot(path=str(OUT / f"{SCHEME}-mc-card.png"))
        assert len(sent) == n0, ("adding a card makes no request", sent[n0:])
        # --- the saved picture is smaller and has no hidden place or phone name
        raw = bytes(p.evaluate("CardDB.get('front').then(v => Array.from(new Uint8Array(v.buf)))")); im = Image.open(io.BytesIO(raw)); assert max(im.size) == 1600 and not dict(im.getexif()) and b"SECRETPHONE" not in raw and b"Exif" not in raw
        # --- nowhere else: main storage, backup, family sharing, the AI
        needle = raw[2000:2040]; import base64; b64 = base64.b64encode(raw).decode()[4000:4040]
        assert b64 not in p.evaluate("JSON.stringify(localStorage)") and "data:image/jpeg" not in p.evaluate("JSON.stringify(localStorage)") and "mycard" not in p.evaluate("JSON.stringify(State.get())").lower()
        with p.expect_download() as dl: p.evaluate("Act['export']()")
        assert b64 not in open(dl.value.path()).read(); assert "mycard" not in p.evaluate("JSON.stringify([Agent.context(), Fam.pack()])").lower()
        # --- turn it big; the phone's Back makes it small, then closes
        p.click("#mycard .mcphoto"); assert p.locator(".mcfull").is_visible(); p.evaluate("history.back()"); p.wait_for_timeout(250); assert not p.locator(".mcfull").count() and p.locator("#mycard.show").count(); p.evaluate("history.back()"); p.wait_for_timeout(250); assert not p.locator("#mycard.show").count() and p.locator("#mycard img").count() == 0; assert "Ready to show" in p.inner_text("#s-services [data-act=mc-open]")
        # --- a picture that is not a picture; a phone that cannot keep it
        p.evaluate("MyCard.open()"); p.wait_for_timeout(200); p.click("#mycard [data-act=mc-add][data-side=front]"); p.wait_for_timeout(350); add(p, {"name": "x.jpg", "mimeType": "image/jpeg", "buffer": b"not a picture"}, "#sheetBody [data-act=mc-pick]"); assert "could not read" in p.inner_text("#toast"); assert p.evaluate("CardDB.get('front').then(v => v.buf.byteLength)") == len(raw), "the old photo is kept"
        # --- after opening the app again it is still there; delete asks first
        p.reload(); p.wait_for_timeout(600); p.evaluate("UI.go('services')"); p.wait_for_timeout(300); assert "Ready to show" in p.inner_text("#s-services [data-act=mc-open]"); p.evaluate("MyCard.open()"); p.wait_for_timeout(300)
        p.click("#mycard [data-act=mc-del]"); p.wait_for_timeout(300); assert "removed from this phone" in p.inner_text("#sheet"); p.locator("#sheetFoot button").last.click(); p.wait_for_timeout(500); assert p.evaluate(KEYS) == [] and "Add a photo" in p.inner_text("#mycard")
        # --- "Delete all" removes the card too
        add(p, card("card.jpg", "#0b6b5c")); p.evaluate("MyCard.close(); void Act['delete-all']()"); p.wait_for_timeout(400); p.locator("#sheetFoot button").last.click(); p.wait_for_timeout(1200); assert p.evaluate(KEYS) == [] and not p.evaluate("State.get().onboarded"); p.context.close()
        # --- the sign: who, up to three needs, English and Arabic, nothing private
        p = page(b); p.evaluate("Object.assign(State.get().person, { conditions: 'EPILEPSYX', name: 'Omar' }); State.save(); UI.go('family')"); p.click("#s-family [data-act=hc-open]"); p.wait_for_timeout(200)
        for k in ["quiet", "free", "hear", "see"]: p.click(f".hcpick[data-k={k}]")
        assert p.locator(".hcpick.on").count() == 3 and "up to 3" in p.inner_text("#toast"); p.click("[data-act=hc-who][data-k=with]"); p.click("[data-act=hc-show]"); p.wait_for_timeout(150); tx = p.inner_text("#helpcard"); assert "Please help us" in tx and "من فضلكم ساعدونا" in tx and "I am with a Person of Determination." in tx and "This person cannot hear well" in tx and "هل يوجد مكان هادئ" in tx, tx; assert "Omar" not in tx and "EPILEPSYX" not in tx; assert p.locator("#helpcard section").first.get_attribute("lang") == "ar"
        fits = p.evaluate("[...document.querySelectorAll('#helpcard section')].pop().getBoundingClientRect().bottom <= document.querySelector('#helpcard .hcfoot').getBoundingClientRect().top + 2"); assert fits, "the whole sign fits on one phone screen"; p.wait_for_timeout(3000); p.screenshot(path=str(OUT / f"{SCHEME}-hc-sign.png"))
        p.evaluate("window.__said = []; Board.say = (x) => window.__said.push(x); 0"); p.click("[data-act=hc-say]"); s = p.evaluate("__said[0]"); assert "Please help us." in s and "من فضلكم" in s
        p.click("[data-act=hc-edit]"); p.click("[data-act=hc-who][data-k=me]"); p.click("[data-act=hc-show]"); assert "I cannot hear well" in p.inner_text("#helpcard") and "Please help me" in p.inner_text("#helpcard"); p.click("[data-act=hc-close]"); assert p.evaluate("State.get().helpCard.picks.length") == 3 and not p.evaluate("document.body.classList.contains('board-open')")
        assert "helpCard" not in p.evaluate("JSON.stringify([Agent.context(), Fam.pack()])")
        # --- from an offer, and from the chat (typed without the AI, and opened by the AI)
        p.evaluate("State.get().helpCard = null; Offers.open('louvre')"); p.wait_for_timeout(350); assert not p.locator("#sheetBody [data-act=mc-open]").count(); assert not p.locator('#sheetBody [data-act=hc-open]').count() and p.locator('#sheetBody [data-act=offer-help]').count() == 1, 'the button helps, it does not open the sign'
        assert p.evaluate("[Ask.route('show my card').go, Ask.route('open the help sign').go]") == ["mc-open", "hc-open"]
        out = p.evaluate("Actions.apply([{ type: 'open', what: 'helpsign' }, { type: 'open', what: 'mycard' }]).go"); assert out == "mc-open", out; p.context.close()
        # --- inside the Android app: one button, Back, and a locked phone shows nothing
        a = page(b, app=True); a.evaluate("MyCard.open()"); a.wait_for_timeout(300); assert a.locator("#mycard [data-act=mc-pick]").count() == 1; add(a, card("card.jpg", "#0b6b5c")); a.evaluate("HelpCard.open()"); a.wait_for_timeout(100); a.click("[data-act=hc-show]"); back = "HimmaNative.back()"
        assert a.evaluate(back) and a.evaluate("HelpCard.view") == "show" and not a.evaluate("HelpCard.isOpen()"), "Back closes the one on top"; assert a.evaluate("MyCard.isOpen()"); a.evaluate("MyCard.close(); HelpCard.open(); MyCard.open()"); a.wait_for_timeout(300); assert a.evaluate("document.elementFromPoint(180, 300).closest('.mclayer').id") == "mycard"; a.evaluate(back); assert a.evaluate("[MyCard.isOpen(), HelpCard.isOpen()]") == [False, True]
        a.evaluate("MyCard.open()"); a.wait_for_timeout(200); a.evaluate("Lock.set(true)"); assert a.evaluate("[MyCard.isOpen(), HelpCard.isOpen()]") == [False, False] and a.locator("#mycard img").count() == 0; a.evaluate("MyCard.open(); HelpCard.open()"); a.wait_for_timeout(200); assert a.evaluate("[MyCard.isOpen(), HelpCard.isOpen()]") == [False, False]; a.context.close()
        # --- six languages, a 320 px phone, very big letters
        q = page(b, 320, 640); q.evaluate("MyCard.open()"); q.wait_for_timeout(200); add(q, card("card.jpg", "#0b6b5c")); q.evaluate("MyCard.close()")
        for lang in ["en", "ar", "tl", "hi", "ur", "ml"]:
            miss = q.evaluate("l => Object.keys(STR.en).filter(k => /^(mc|hc)[A-Z_]/.test(k) && !(STR[l] || {})[k])", lang); assert not miss, (lang, miss)
            for size in [1, 3]:
                q.evaluate("([l, z]) => { const s = State.get().settings; s.lang = l; s.textSize = z; State.save(); UI.applySettings(); UI.render(); }", [lang, size]); wide = lambda i: q.evaluate("i => { const e = document.getElementById(i); return e.scrollWidth <= e.clientWidth + 1; }", i)
                q.evaluate("MyCard.open()"); q.wait_for_timeout(120); assert wide("mycard"), (lang, size, "card"); q.evaluate("MyCard.close(); HelpCard.open('access')"); assert wide("helpcard"), (lang, size, "pick"); q.evaluate("Act['hc-show']()"); assert wide("helpcard"), (lang, size, "sign"); q.evaluate("HelpCard.close()")
        # --- in all of this, no picture left the phone
        assert not [u for m, u, d in sent if needle in d or b"JFIF" in d or b64.encode() in d], "no photo in any request"
        b.close()
    assert not errors, errors
    print("mycard_ui ok", SCHEME)
finally: srv.terminate()
