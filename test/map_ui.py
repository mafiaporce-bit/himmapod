#!/usr/bin/env python3
"""Shared PoD parking map with the real server function (pretend store) and the real map library:
open from Places, add a place with "I'm here now", a second family confirms/corrects, counts and markers,
save to my places, remove my report, nothing personal is sent, and the list still works when the map picture can't load."""
import subprocess, sys, time, pathlib, json, urllib.request
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = sys.argv[1] if len(sys.argv) > 1 else "light"; PORT = 8793; BASE = f"http://127.0.0.1:{PORT}"
LEAF = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None   # folder with leaflet.js / leaflet.css (optional)
srv = subprocess.Popen(["node", str(ROOT / "test" / "dev_server.mjs"), str(PORT)], stdout=subprocess.DEVNULL, stderr=subprocess.PIPE); time.sleep(1.2)
errors = []; posted = []
def store(): return json.loads(urllib.request.urlopen(BASE + "/__store?name=map").read().decode())
def shot(p, n, full=False): p.screenshot(path=str(OUT / f"{SCHEME}-map-{n}.png"), full_page=full)
def phone(b, name, leaflet=True):
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, color_scheme=SCHEME, timezone_id="Asia/Dubai", geolocation={"latitude": 24.48818, "longitude": 54.60845}, permissions=["geolocation"], extra_http_headers={"x-nf-client-connection-ip": "10.9.9." + str(ord(name[0]))}); p = ctx.new_page()
    p.on("console", lambda m: errors.append(f"{name} console.{m.type}: {m.text}") if m.type == "error" and "Failed to load resource" not in m.text else None)
    p.on("pageerror", lambda e: errors.append(f"{name} pageerror: {e}"))
    def ext(r):
        u = r.request.url
        if leaflet and LEAF and u.endswith("/dist/leaflet.js"): return r.fulfill(path=str(LEAF / "leaflet.js"), content_type="application/javascript", headers={"access-control-allow-origin": "*"})
        if leaflet and LEAF and u.endswith("/dist/leaflet.css"): return r.fulfill(path=str(LEAF / "leaflet.css"), content_type="text/css", headers={"access-control-allow-origin": "*"})
        return r.abort()
    p.route(lambda u: u.startswith("https://"), ext); p.on("request", lambda q: posted.append(q.post_data) if q.method == "POST" and "/api/map" in q.url else None)
    p.goto(BASE + "/index.html"); p.wait_for_timeout(600); p.click("[data-act=ob-demo]"); p.wait_for_timeout(400); return p
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(); A = phone(b, "A")
        A.evaluate("UI.go('services')"); A.wait_for_timeout(200); assert A.locator("#s-services [data-act=pk-open]").count() == 1; shot(A, "00-places")
        A.click("#s-services [data-act=pk-open]"); A.wait_for_timeout(1500); A.click("#pk [data-act=pk-places]"); A.wait_for_timeout(1200); assert A.locator("#cmap.show").count() == 1 and "No places yet" in A.locator("#cmList").inner_text()
        if LEAF: assert A.locator("#cmMap.leaflet-container").count() == 1, "real map library drew the map"
        # add a place: nothing can be sent without a position, a name and an answer
        A.click("[data-act=cmap-add]"); A.wait_for_timeout(350); A.click("#sheetFoot .btn.primary"); A.wait_for_timeout(150); assert A.locator("#sheet.show").count() == 1
        A.click("#cfHere"); A.wait_for_timeout(600); assert "Position set" in A.locator("#cfPos").inner_text(); A.fill("#cfName", "Yas Mall"); A.fill("#cfArea", "Yas Island")
        A.click("#sheetFoot .btn.primary"); A.wait_for_timeout(150); assert A.locator("#sheet.show").count() == 1, "needs an answer"
        A.click("#sheetBody .seg[data-f=pod] [data-v=yes]"); assert A.locator("#cfWhereBox").is_visible(); A.click("#cfWhere [data-w=basement]"); A.click("#sheetBody .seg[data-f=toilet] [data-v=yes]"); shot(A, "01-add", True)
        A.click("#sheetFoot .btn.primary"); A.wait_for_timeout(1200); assert A.locator("#cmList .cmcard").count() == 1
        card = A.locator("#cmList .cmcard").inner_text(); assert "Yas Mall" in card and "1 of 1 say yes" in card and "Basement" in card and "1 family" in card and "You checked this" in card, card
        if LEAF: assert A.locator("#cmMap path.leaflet-interactive").count() >= 1, "marker on the map"
        shot(A, "02-map")
        # what was sent: the place and answers only
        body = json.loads(posted[-1]); assert set(body) == {"em", "key", "name", "area", "lat", "lon", "device", "pod", "entrance", "lift", "toilet", "where"}, body
        st = A.evaluate("State.get()"); blob = json.dumps(store())
        for secret in [st["person"]["name"], st["user"]["name"], st["contacts"][0]["phone"], body["device"]]: assert secret not in blob, f"map holds: {secret}"
        if LEAF:
            # tap the map: a pin drops there, "Add a place here" opens the form with that spot already set
            assert A.locator("#cmTip").is_visible()
            A.locator("#cmMap path.leaflet-interactive").first.click(); A.wait_for_timeout(300); assert A.locator(".cmpin").count() == 0, "tapping a place marker picks it, no pin"
            A.locator("#cmMap").click(position={"x": 300, "y": 90}); A.wait_for_timeout(400); assert A.locator(".cmpin").count() == 1 and A.locator(".cmpop .btn").is_visible(); shot(A, "02b-pin")
            tap = A.evaluate("CMap.tap"); A.click(".cmpop .btn"); A.wait_for_timeout(400)
            assert A.locator("#sheet.show").count() == 1 and "Spot set from the map" in A.locator("#cfPos").inner_text(); shot(A, "02c-pinform")
            A.fill("#cfName", "Tap test"); A.click("#sheetBody .seg[data-f=lift] [data-v=yes]"); n = len(posted); A.click("#sheetFoot .btn.primary"); A.wait_for_timeout(1200)
            sent = json.loads(posted[n]); assert abs(sent["lat"] - round(tap["lat"], 4)) < 1e-9 and abs(sent["lon"] - round(tap["lon"], 4)) < 1e-9, (sent, tap)
            assert A.locator("#cmList .cmcard").count() == 2; A.click("#cmList .cmcard:has-text('Tap test') [data-act=cmap-edit]"); A.wait_for_timeout(350); A.click("#sheetFoot .btn.danger"); A.wait_for_timeout(1200); assert A.locator("#cmList .cmcard").count() == 1
        # a second family, standing at the same place, is offered the existing place and corrects one answer
        B = phone(b, "B"); B.evaluate("CMap.open()"); B.wait_for_timeout(1200); assert B.locator("#cmList .cmcard").count() == 1 and "You checked this" not in B.locator("#cmList").inner_text()
        B.click("[data-act=cmap-add]"); B.wait_for_timeout(350); B.click("#cfHere"); B.wait_for_timeout(600); assert "Yas Mall" in B.locator("#cfNear").inner_text(); B.click("#cfNear .chip"); B.wait_for_timeout(600)
        assert B.locator("#sheetTitle").inner_text() == "Yas Mall"; B.click("#sheetBody .seg[data-f=pod] [data-v=yes]"); B.click("#sheetBody .seg[data-f=toilet] [data-v=no]"); B.click("#sheetBody .seg[data-f=lift] [data-v=yes]"); B.click("#sheetFoot .btn.primary"); B.wait_for_timeout(1200)
        card = B.locator("#cmList .cmcard").inner_text(); assert "2 families" in card and "2 of 2 say yes" in card and "1 of 2 say yes" in card, card
        assert len([k for k, v in store() if k.startswith("r/abu-dhabi/")]) == 2
        # save to my places, near me, another emirate is separate
        n0 = B.evaluate("State.get().places.length"); B.click("[data-act=cmap-save]"); B.wait_for_timeout(200); p = B.evaluate("State.get().places.find(x => x.name === 'Yas Mall')"); assert p and p["pod"] == "yes" and p["lift"] == "yes" and p["toilet"] == "unknown", p
        B.click("[data-act=cmap-near]"); B.wait_for_timeout(700); assert "0.0 km" in B.locator("#cmList .cmcard").inner_text()
        B.select_option("#cmEm", "Dubai"); B.wait_for_timeout(900); assert B.locator("#cmList .cmcard").count() == 0; B.select_option("#cmEm", "Abu Dhabi"); B.wait_for_timeout(900)
        # take my report back
        B.click("[data-act=cmap-edit]"); B.wait_for_timeout(350); assert B.locator("#sheetBody .seg[data-f=lift] .on").get_attribute("data-v") == "yes"; B.click("#sheetFoot .btn.danger"); B.wait_for_timeout(1200)
        assert "1 family" in B.locator("#cmList .cmcard").inner_text() and B.evaluate("Object.keys(State.get().mapMine).length") == 0
        B.keyboard.press("Escape"); B.wait_for_timeout(200); assert B.locator("#cmap.show").count() == 0
        # Google Maps: paste a full link, a shared short link, or share straight into Himmapod
        B.evaluate("CMap.open()"); B.wait_for_timeout(800); B.click("[data-act=cmap-add]"); B.wait_for_timeout(350)
        href = B.get_attribute("#cfGm", "href"); assert href.startswith("https://www.google.com/maps/search/?api=1&query=") and "Abu%20Dhabi" in href, href
        B.fill("#cfName", "Mashreq"); B.dispatch_event("#cfGm", "click") if False else None
        B.fill("#cfLink", "https://www.google.com/maps/place/Al+Wahda+Mall/@24.4705,54.3720,17z/data=!3m1!4b1!4m6!3m5!1s0x0:0x2!8m2!3d24.47055!4d54.37229"); B.press("#cfLink", "Enter"); B.wait_for_timeout(500)
        assert "Found it on Google Maps" in B.locator("#cfPos").inner_text() and B.input_value("#cfName") == "Al Wahda Mall", B.input_value("#cfName"); shot(B, "05-gmaps-link")
        B.fill("#cfLink", "Mashreq Bank - Khalifa Street\nhttps://maps.app.goo.gl/Test1234"); B.press("#cfLink", "Enter"); B.wait_for_timeout(1200)
        assert "Found it on Google Maps" in B.locator("#cfPos").inner_text() and B.input_value("#cfName") == "Mashreq Bank - Khalifa Street"
        B.click("#sheetBody .seg[data-f=pod] [data-v=yes]"); B.click("#sheetFoot .btn.primary"); B.wait_for_timeout(1200)
        assert "Mashreq Bank" in B.locator("#cmList").inner_text(); st = store(); assert any('"lat": 24.487' in v.replace('"lat":', '"lat": ') or '"lat":24.487' in v for k, v in st if k.startswith("r/abu-dhabi/")), "position from the link, rounded"
        # a link with no position falls back to a name search
        B.click("[data-act=cmap-add]"); B.wait_for_timeout(350); B.fill("#cfLink", "https://maps.app.goo.gl/NoPos123"); B.press("#cfLink", "Enter"); B.wait_for_timeout(1500)
        assert B.input_value("#cfQ").startswith("Mashreq Bank Khalifa Street") and not B.locator("#cfSearch").is_hidden(); B.evaluate("UI.closeSheet()"); B.wait_for_timeout(300)
        # junk is refused politely
        B.click("[data-act=cmap-add]"); B.wait_for_timeout(350); B.fill("#cfLink", "hello"); B.press("#cfLink", "Enter"); B.wait_for_timeout(400); assert "could not read" in B.locator("#cfPos").inner_text(); B.evaluate("UI.closeSheet()"); B.wait_for_timeout(300)
        B.evaluate("CMap.close()")
        # Share → Himmapod: the installed website gets ?share_text=…, the Android app calls HimmaNative.onShared(…)
        B.goto(BASE + "/index.html?share_text=" + __import__('urllib.parse').parse.quote("Mashreq Bank\nhttps://www.google.com/maps/place/Mashreq/@24.48,54.37,17z/data=!3d24.48702!4d54.37011")); B.wait_for_timeout(2000)
        assert B.evaluate("CMap.isOpen()") and B.evaluate("UI.sheetOpen") and "Found it on Google Maps" in B.locator("#cfPos").inner_text() and "share_text" not in B.url
        B.evaluate("UI.closeSheet(); CMap.close()"); B.wait_for_timeout(300)
        # the map picture cannot load: the list still works
        C = phone(b, "C", leaflet=False); C.evaluate("CMap.open()"); C.wait_for_timeout(1500); assert C.locator("#cmList .cmcard").count() >= 1 and "could not load" in C.locator("#cmMap").inner_text(); shot(C, "03-no-picture")
        # Arabic
        C.evaluate("CMap.close(); State.get().settings.lang='ar'; UI.applySettings(); UI.render(); CMap.open()"); C.wait_for_timeout(1200); assert "خريطة" in C.locator("#cmap h1").inner_text() and "عائلة واحدة" in C.locator("#cmList").inner_text(); shot(C, "04-ar")
        b.close()
finally:
    srv.terminate(); err = srv.stderr.read().decode()[-600:]
    if err.strip(): print("server stderr:", err)
print("ERRORS:" if errors else "No console/page errors.")
for e in errors: print(" -", e[:300])
