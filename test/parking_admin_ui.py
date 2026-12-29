#!/usr/bin/env python3
"""The parking import page (src/parking-admin.html) with a pretend server: sign in, CSV, Excel, GeoJSON, wrong files, swapped columns,
metres instead of degrees, two parts, a part that fails, delete, hide and keep, OpenStreetMap, 320 px, and that the key is never saved.
It builds the page by itself (not build.py). Made-up places only. Usage: parking_admin_ui.py [picture folder]"""
import base64, http.server, io, json, pathlib, re, subprocess, sys, threading, time, urllib.error, urllib.request, zipfile
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; IMP = ROOT / "test" / "import"; OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
KEY = "pretend-admin-key-1234"; HTML = (ROOT / "src" / "parking-admin.html").read_text()
font = "".join(f'@font-face{{font-family:"Readex Pro";font-weight:160 700;src:url(data:font/woff2;base64,{base64.b64encode((ROOT / "vendor/fonts" / f"readex-pro-{s}-wght-normal.woff2").read_bytes()).decode()}) format("woff2");unicode-range:{r}}}' for s, r in (("arabic", "U+0600-06FF"), ("latin", "U+0000-00FF,U+2000-206F")))
HTML = HTML.replace("<!--ICON-->", "data:image/png;base64," + base64.b64encode((ROOT / "assets/icon-192.png").read_bytes()).decode()).replace("/*FONT*/", font).encode()
CSP = re.search(r'Content-Security-Policy = "([^"]+)"', (ROOT / "netlify.toml").read_text()).group(1)

# ---------- the pretend server, made from netlify/PARKING.md ----------
S = {}
def clean(): S.update(off=False, real=0, lost=set(), wait={}, fail=set(), sets=[], posts=[], urls=[], heads=[], osm=True, n=0, hidden=[], rep=[
    {"id": "f-00000000000001", "src": "family", "kind": "bay", "lat": 25.2001, "lon": 55.2701, "name": "Test bay <b>1</b>", "area": "Test area", "em": "Dubai", "ok": 1, "bad": 3, "label": "new", "changed": True},
    {"id": "o-n1", "src": "osm", "kind": "place", "lat": 24.4501, "lon": 54.3801, "em": "Abu Dhabi", "ok": 0, "bad": 2, "label": "place", "changed": True}])
clean()
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def out(self, code, body, kind="application/json"):
        b = body if isinstance(body, bytes) else json.dumps(body).encode(); self.send_response(code); self.send_header("content-type", kind + "; charset=utf-8"); self.send_header("content-security-policy", CSP); self.send_header("content-length", str(len(b))); self.end_headers(); self.wfile.write(b)
    def pass_on(self, raw=None):   # to the real functions, on a pretend store
        q = urllib.request.Request(f"http://127.0.0.1:{S['real']}{self.path}", data=raw, headers={"content-type": "application/json", "x-admin-key": self.headers.get("x-admin-key") or ""})
        try: a = urllib.request.build_opener(urllib.request.ProxyHandler({})).open(q)
        except urllib.error.HTTPError as e: a = e
        self.out(a.status, a.read())
    def do_GET(self):
        S["urls"].append(self.path)
        if S["real"] and self.path.startswith("/api/"): return self.pass_on()
        if self.path == "/parking-admin": return self.out(200, HTML, "text/html")
        if self.path == "/api/parking?stats=1": return self.out(200, {"ok": True, "stats": {"at": "2026-12-28T04:00:00Z", "total": 57, "emirates": {e: {"osmBays": i, "osmPlaces": 5, "official": 0, "imported": 1, "family": 1, "map": 1 if i else 0} for i, e in enumerate(["Abu Dhabi", "Dubai", "Sharjah", "Ajman", "Umm Al Quwain", "Ras Al Khaimah", "Fujairah"])}}})
        self.out(404, b"no", "text/plain")
    def do_POST(self):
        S["urls"].append(self.path); raw = self.rfile.read(int(self.headers["content-length"])); j = json.loads(raw)
        if S["real"]: return self.pass_on(raw)
        if S["off"]: return self.out(503, {"ok": False, "why": "off"})
        if self.headers.get("x-admin-key") != KEY: return self.out(401, {"ok": False, "why": "key"})
        a = j["action"]; S["posts"].append(j)
        if a == "check": return self.out(200, {"ok": True})
        if a == "datasets": return self.out(200, {"ok": True, "datasets": S["sets"]})
        if a == "delete-dataset": S["sets"] = [d for d in S["sets"] if d["id"] != j["id"]]; S["wait"].pop(j["id"], None); return self.out(200, {"ok": True})
        if a == "reported": return self.out(200, {"ok": True, "spots": S["rep"]})
        if a in ("hide", "show"): S["hidden"].append((a, j["id"])); return self.out(200, {"ok": True})
        if a == "refresh-osm": return self.out(200, {"ok": True, "count": 41, "emirates": {}}) if S["osm"] else self.out(502, {"ok": False, "why": "osm"})
        if a == "import":
            if (j["dry"], j["part"]) in S["fail"]: S["fail"].discard((j["dry"], j["part"])); return self.out(500, b"<html>broken</html>", "text/html")
            assert len(j["rows"]) <= 1500 and len(raw) < 5e6
            did = j["dataset"].get("id", ""); k = lambda r: (r["kind"], r["lat"], r["lon"], r.get("floor"), r.get("ref")); ref = []; good = {}; dup = 0
            for i, r in enumerate(j["rows"]):
                if not isinstance(r.get("lat"), (int, float)): ref.append({"row": i, "why": "position"})
                elif not (22 < r["lat"] < 27 and 51 < r["lon"] < 57): ref.append({"row": i, "why": "outside"})
                elif k(r) in good: dup += 1
                else: good[k(r)] = r
            if not j["dry"]:   # nobody sees the parts before the last one is there
                if j["part"] == 1: S["wait"][did] = {}
                if did not in S["wait"]: return self.out(409, {"ok": False, "error": "This import is not open any more. Please start it again.", "why": "restart"})
                S["wait"][did][j["part"]] = len(good)
                if j["part"] == j["parts"]: S["sets"] = [d for d in S["sets"] if d["id"] != did] + [{**j["dataset"], "id": did, "count": sum(S["wait"].pop(did).values()), "at": "2026-12-29T08:00:00Z"}]
                if j["part"] in S["lost"]: S["lost"].discard(j["part"]); return self.out(502, b"", "text/html")
            return self.out(200, {"ok": True, "dataset": did, "added": len(good), "refused": ref, "duplicates": dup, "total": len(j["rows"])})
        self.out(400, {"ok": False})
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start(); URL = f"http://127.0.0.1:{srv.server_port}"

# ---------- an Excel file, made by hand ----------
def cell(ref, v, sst):
    if isinstance(v, str): sst.append(v); return f'<c r="{ref}" t="s"><v>{len(sst) - 1}</v></c>'
    return f'<c r="{ref}"><v>{v}</v></c>'
def xlsx(sheets, extra=b""):
    sst = []; X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'; NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"'; body = {}; esc = lambda s: s.replace("&", "&amp;").replace("<", "&lt;")
    for n, (_, rows) in enumerate(sheets, 1): body[f"xl/worksheets/sheet{n}.xml"] = f'{X}<worksheet {NS}><sheetData>' + "".join(f'<row r="{r}">' + "".join(cell(f"{chr(65 + c)}{r}", v, sst) for c, v in enumerate(vals) if v is not None) + "</row>" for r, vals in rows) + "</sheetData></worksheet>"
    R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"; P = "http://schemas.openxmlformats.org/package/2006/relationships"
    body["xl/workbook.xml"] = f'{X}<workbook {NS} xmlns:r="{R}"><sheets>' + "".join(f'<sheet name="{esc(s)}" sheetId="{n}" r:id="rId{n}"/>' for n, (s, _) in enumerate(sheets, 1)) + "</sheets></workbook>"
    body["xl/_rels/workbook.xml.rels"] = f'{X}<Relationships xmlns="{P}">' + "".join(f'<Relationship Id="rId{n}" Type="{R}/worksheet" Target="worksheets/sheet{n}.xml"/>' for n in range(1, len(sheets) + 1)) + f'<Relationship Id="rId99" Type="{R}/sharedStrings" Target="sharedStrings.xml"/></Relationships>'
    body["_rels/.rels"] = f'{X}<Relationships xmlns="{P}"><Relationship Id="rId1" Type="{R}/officeDocument" Target="xl/workbook.xml"/></Relationships>'
    body["[Content_Types].xml"] = f'{X}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>' + "".join(f'<Override PartName="/xl/worksheets/sheet{n}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' for n in range(1, len(sheets) + 1)) + "</Types>"
    body["xl/sharedStrings.xml"] = f'{X}<sst {NS}>' + "".join(f"<si><r><t>{esc(s[:3])}</t></r><r><t xml:space=\"preserve\">{esc(s[3:])}</t></r><rPh sb=\"0\" eb=\"1\"><t>NO</t></rPh></si>" for s in sst) + "</sst>"
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        for k in ("[Content_Types].xml", "_rels/.rels", *[x for x in body if x.startswith("xl/")]): z.writestr(zipfile.ZipInfo(k, (2026, 1, 1, 0, 0, 0)), body[k], zipfile.ZIP_DEFLATED)
    return buf.getvalue()
SAMPLE = xlsx([("Read me", [(1, ["Test file"]), (2, ["Pretend rows only"])]), ("مواقف", [(1, ["Pretend parking list"]), (3, ["الاسم", "خط العرض", "خط الطول", "الإمارة", "النوع", "عدد المواقف", None, "الرقم المرجعي"]), (4, ["موقف تجريبي 1", 25.200100000000001, 55.2701, "دبي", "bay", 2, None, 1001]), (5, ["Test car park 2", 24.4501, 54.3801, "أبو ظبي", "car park", None, None, 1002]), (7, ["Test bay 3", 25.33, 55.42, "الشارقة", "thing", 1, None, 1003])])])
(IMP / "sample.xlsx").write_bytes(SAMPLE)
def big(n, start=0): return ("lat,lon,name,ref\r\n" + "".join(f"{24 + i * .0001:.4f},{55 + i * .0001:.4f},Test bay {i},R{i}\r\n" for i in range(start, start + n))).encode()

bad = []; errors = []
def ok(c, name): print(("  ok   " if c else "  FAIL ") + name); c or bad.append(name)
def shot(p, n, full=True): p.wait_for_timeout(200); p.screenshot(path=str(OUT / f"dark-parking-{n}.png"), full_page=full)
def page(b, w=390, h=844, login=True, **k):
    c = b.new_context(viewport={"width": w, "height": h}, **k); p = c.new_page(); p.set_default_timeout(15000); p.on("pageerror", lambda e: errors.append(str(e)[:200])); p.on("console", lambda m: errors.append(m.text[:200]) if "Content Security" in m.text else None); p.goto(URL + "/parking-admin")
    if login: p.fill("#key", KEY); p.keyboard.press("Enter"); p.wait_for_selector("#app:visible")
    return p
def load(p, name, data, wait=True):
    p.evaluate("document.querySelector('#fileInfo').textContent='Reading'"); p.set_input_files("#file", {"name": name, "mimeType": "application/octet-stream", "buffer": data}); p.wait_for_function("!document.querySelector('#fileInfo').innerText.includes('Reading')")
    return p.inner_text("#fileE")
def about(p, what="bay", name="Test list"):
    if what: p.check(f"[name=what][value={what}]")
    p.fill("#dName", name); p.fill("#dDate", "2026-12-01")
def check(p): p.click("#check"); p.wait_for_selector("#repH"); return p.inner_text("#report")
wide = lambda p: p.evaluate("()=>{const W=innerWidth;return [...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&e.id!=='file'&&(r.right>W+1||r.left<-1)}).map(e=>e.id||e.className||e.tagName).concat(document.documentElement.scrollWidth>W?['page']:[])}")
small = lambda p: p.evaluate("()=>[...document.querySelectorAll('body *')].filter(e=>e.offsetParent&&([...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())&&parseFloat(getComputedStyle(e).fontSize)<16||e.matches('button,.btn,select,.pick,.sw,input:not([type=radio],[type=checkbox],[type=file])')&&e.offsetHeight<48||e.matches('main a')&&e.offsetHeight<48)).map(e=>e.id||e.textContent.slice(0,30))")
imports = lambda dry=None: [x for x in S["posts"] if x["action"] == "import" and (dry is None or x["dry"] == dry)]

with sync_playwright() as pw:
    b = pw.chromium.launch()
    print("Sign in"); p = page(b, login=False); shot(p, "01-signin")
    ok(p.locator("meta[name=robots]").get_attribute("content").startswith("noindex"), "noindex"); ok(p.inner_text("footer") == "Copyright © 2026 Jim Porce Sumicad. All rights reserved. Developed by JPSums", "credit line")
    p.click("#go"); ok("Type the admin key" in p.inner_text("#keyE"), "an empty key"); p.fill("#key", "wrong"); p.click("#go"); p.wait_for_selector("#keyE:has-text('wrong')"); ok(p.is_hidden("#app"), "a wrong key stays outside")
    S["off"] = True; p.fill("#key", KEY); p.click("#go"); p.wait_for_selector("#keyE:has-text('Netlify')"); ok(p.inner_text("#keyE") == "Set PARKING_ADMIN_KEY in Netlify first (16 letters or more).", "switched off"); S["off"] = False
    p.click("#go"); p.wait_for_selector("#app:visible"); ok(p.evaluate("document.activeElement.id") == "title" and p.input_value("#key") == "", "signed in, the key box is empty")

    print("CSV"); csv = (IMP / "sample.csv").read_bytes(); e = load(p, "sample.csv", b"\xef\xbb\xbf" + csv.replace(b"\n", b"\r\n")); ok(not e and "6 rows" in p.inner_text("#fileInfo"), "semicolons, BOM, CRLF, an empty line " + e)
    ok(p.evaluate("[...document.querySelectorAll('[data-col]')].map(x=>x.value)") == ["3", "4", "1", "2", "5", "-1", "6", "7", "8", "0"], "English and Arabic names of columns are matched")
    ok(p.locator("[name=what]:checked").count() == 0 and not p.is_checked("#dOff") and p.locator("#preview .item").count() == 5, "nothing chosen at first, five rows shown"); pv = p.inner_text("#preview"); ok("img src x onerror" in pv and p.locator("#preview img").count() == 0 and "Test bay 2" in pv and "=" not in pv and "25.2002, 55.2702" in pv and "منطقة تجريبية" in pv, "letters of the file are only text"); ok("Test Emirate" in p.inner_text("#colNote"), "an unknown emirate is named")
    p.click("#check"); ok(p.inner_text("#whatE") == "Choose one." and p.inner_text("#dNameE") and p.inner_text("#dDateE") and not imports(), "nothing goes out before the questions are answered"); shot(p, "02-missing")
    about(p); p.click("label[for=dOff]"); p.click("#check"); ok("needs the link" in p.inner_text("#dLinkE") and p.evaluate("document.activeElement.id") == "dLink", "an official file needs a link"); p.fill("#dLink", "http://example.gov.ae"); p.click("#check"); ok("https://" in p.inner_text("#dLinkE"), "https only"); p.fill("#dLink", "https://example.gov.ae/data"); p.fill("#dDate", "2031-01-01"); p.click("#check"); ok("future" in p.inner_text("#dDateE") and not imports(), "no date in the future"); p.fill("#dDate", "2026-12-01")
    r = check(p); j = imports()[-1]; ok(j["dry"] is True and j["part"] == 1 and j["parts"] == 1 and j["dataset"] == {"name": "Test list", "official": True, "date": "2026-12-01", "link": "https://example.gov.ae/data"} and not S["sets"], "the check saves nothing")
    ok(j["rows"][0] == {"lat": 25.2001, "lon": 55.2701, "kind": "bay", "name": "Test bay 1", "area": "منطقة تجريبية", "floor": "G", "landmark": 'Test door; north side', "ref": "T-1", "em": "Dubai", "bays": 2}, "a whole row"); ok(j["rows"][1]["em"] == "Dubai" and "em" not in j["rows"][-1] and "bays" not in j["rows"][-1], "Arabic emirate is known, an unknown one is left out")
    ok("Row 6" in r and "Row 7" in r and re.search(r"4\s*ready", r) and re.search(r"2\s*refused", r), "ready and refused with the row numbers of the file"); ok(p.inner_text("#imp") == "Import 4 parking places" and p.is_enabled("#imp") and p.evaluate("document.activeElement.id") == "repH", "the import button, focus on the report"); shot(p, "03-checked")
    p.fill("#dLic", "Test licence"); ok(p.is_disabled("#imp") and p.is_hidden("#imp") and "Check again" in p.inner_text("#progT"), "a change needs a new check"); check(p); p.click("#imp"); p.wait_for_selector("#resH"); ok("Done. 4 parking places are saved." in p.inner_text("#result") and S["sets"][0]["count"] == 4 and S["sets"][0]["licence"] == "Test licence" and p.is_hidden("#imp"), "imported, and not a second time"); shot(p, "04-done")
    p.click("#next"); ok(p.is_hidden("#rest") and p.is_enabled("#file"), "another file"); load(p, "sample.csv", csv); about(p); r = check(p); ok("newer copy" in r, "the same name again: a warning"); p.select_option("#dNew", label="Replace: Test list"); ok(p.is_hidden("#imp"), "replace needs a new check"); check(p); p.click("#imp"); p.wait_for_selector("#resH"); ok("old file is replaced" in p.inner_text("#result") and len(S["sets"]) == 1 and imports(False)[-1]["dataset"]["id"] == imports(False)[0]["dataset"]["id"], "a newer copy replaces the old file"); p.click("#next")

    print("Excel"); n = len(imports()); e = load(p, "sample.xlsx", SAMPLE); ok(p.is_visible("#sheetBox") and p.locator("#sheet option").count() == 2 and not p.locator("[name=what]:checked").count(), "two sheets to choose from"); p.select_option("#sheet", "1"); p.wait_for_function("document.querySelector('#fileInfo').innerText.includes('3 rows')"); ok("row 3" in p.inner_text("#fileInfo"), "names of columns below a title")
    ok(p.is_hidden("#whatBig") and "1 exact bay, 1 building or car park, 1 not clear" in p.inner_text("#whatCol"), "the column says bay or building"); about(p, None, "Test Excel"); shot(p, "05-excel"); r = check(p); j = imports()[-1]["rows"]; ok(j == [{"lat": 25.2001, "lon": 55.2701, "kind": "bay", "name": "موقف تجريبي 1", "ref": "1001", "em": "Dubai", "bays": 2}, {"lat": 24.4501, "lon": 54.3801, "kind": "place", "name": "Test car park 2", "ref": "1002", "em": "Abu Dhabi"}] and "Row 7" in r and "bay or building" in r, "Excel rows")
    try:
        import openpyxl; wb = openpyxl.Workbook(); wb.active.append(["lat", "lon", "name"]); wb.active.append([25.1, 55.1, "Test bay 9"]); f = io.BytesIO(); wb.save(f); e = load(p, "real.xlsx", f.getvalue()); ok(not e and p.is_hidden("#sheetBox") and "Test bay 9" in p.inner_text("#preview"), "a file made by a real Excel library " + e)
    except ImportError: print("  (openpyxl is not here)")

    print("GeoJSON"); e = load(p, "sample.geojson", (IMP / "sample.geojson").read_bytes()); i = p.inner_text("#fileInfo"); ok(not e and "5 places" in i and "2 places are drawn as an area" in i and "middle of the shape" in i and "1 area has more than one part" in i, "points and areas"); about(p, "place", "Test shapes"); r = check(p); j = imports()[-1]["rows"]; ok([(x["lat"], x["lon"]) for x in j] == [(25.2001, 55.2701), (25.2011, 55.2711), (25.2012, 55.2712), (25.211, 55.281), (25.402, 55.402)] and j[4]["name"] == "Test car park 4" and j[0]["ref"] == "1", "positions and the middle"); ok("This shape cannot be used" in r and "Place 5" in r and "Place 6" in r, "a line and an empty shape are refused"); shot(p, "06-geojson")
    ok("not in degrees (WGS84). Send the file to Claude" in load(p, "utm.geojson", (IMP / "utm.geojson").read_bytes()) and p.is_hidden("#rest"), "metres are refused"); shot(p, "07-utm", False); g = json.loads((IMP / "sample.geojson").read_text()); g["crs"] = {"type": "name", "properties": {"name": "urn:ogc:def:crs:EPSG::32640"}}; ok("WGS84" in load(p, "a.json", json.dumps(g).encode()), "another map system is refused"); g["crs"]["properties"]["name"] = "urn:ogc:def:crs:OGC:1.3:CRS84"; ok(not load(p, "a.json", json.dumps(g).encode()), "CRS84 is fine")

    print("Wrong files"); evil = xlsx([("A", [(1, ["lat", "lon"]), (2, [25.1, 55.1])])])
    bomb = io.BytesIO(); z = zipfile.ZipFile(io.BytesIO(evil)); o = zipfile.ZipFile(bomb, "w", zipfile.ZIP_DEFLATED)
    for k in z.namelist(): o.writestr(k, z.read(k) if "sheet1" not in k else z.read(k) + b" " * 61_000_000)
    o.close()
    for n, d, w in (("old.xls", b"\xd0\xcf\x11\xe0" + b"0" * 600, "old Excel file (.xls)"), ("a.pdf", b"%PDF-1.4", "does not work"), ("a.xlsx", b"hello", "broken"), ("cut.xlsx", evil[:len(evil) // 2], "broken"), ("bomb.xlsx", bomb.getvalue(), "too big when it is open"), ("a.csv", b"", "empty"), ("a.json", b'{"a":1}', "not GeoJSON"), ("a.geojson", b"{", "broken"), ("big.csv", b"a" * 15_000_001, "too big"), ("many.csv", b"lat,lon\n" + b"25.1,55.1\n" * 60001, "too many rows"), ("nohead.csv", b"25.1,55.1,Test\n25.2,55.2,Test\n", "names of the columns"), ("bin.csv", b"a\0b,c\n", "not a CSV")): e = load(p, n, d); ok(w in e and p.is_hidden("#runCard"), f"{n}: {e}")
    ok(not load(p, "win.csv", "الاسم,lat,lon\nموقف,25.1,55.1\n".encode("windows-1256")) and "موقف" in p.inner_text("#preview") and "old letters" in p.inner_text("#fileInfo"), "old Arabic letters, with a warning"); ok(not load(p, "tab.tsv", "lat\tlon\tname\n25.1\t55.1\tTest, bay\n".encode()) and "Test, bay" in p.inner_text("#preview"), "tabs"); load(p, "none.csv", b"a,b\n1,Test\n"); about(p); p.click("#check"); ok("Choose the column" in p.inner_text("#colsE"), "no position columns")
    q = b.new_context().new_page(); q.add_init_script("delete window.DecompressionStream"); q.goto(URL + "/parking-admin"); q.fill("#key", KEY); q.click("#go"); q.wait_for_selector("#app:visible"); ok("too old" in load(q, "a.xlsx", evil), "an old browser says so"); q.context.close()

    print("Swapped, metres"); load(p, "swap.csv", b"lon,lat,name\n25.1,55.1,Test bay 1\n25.2,55.2,Test bay 2\n"); ok("look swapped" in p.inner_text("#colNote"), "swapped columns are seen"); shot(p, "08-swapped"); p.click("#swap"); ok("swapped" not in p.inner_text("#colNote") and "25.1, 55.1" in p.inner_text("#preview"), "one tap puts them right"); load(p, "m.csv", b"x,y,name\n325000,2787000,Test bay 1\n"); about(p); n = len(imports()); p.click("#check"); ok("WGS84" in p.inner_text("#colNote") and len(imports()) == n, "metres in a CSV are not sent")
    p.evaluate("()=>{const d=new DataTransfer();d.items.add(new File(['lat,lon,name\\n25.1,55.1,Dropped bay'],'d.csv'));document.querySelector('#drop').dispatchEvent(new DragEvent('drop',{dataTransfer:d,bubbles:true,cancelable:true}))}"); p.wait_for_selector("#preview:has-text('Dropped bay')"); ok(True, "drop a file")

    print("1600 rows"); clean(); load(p, "big.csv", big(1600)); about(p, "bay", "Test big"); S["fail"] = {(True, 2), (False, 2)}; p.click("#check"); p.wait_for_selector("#again"); ok("Part 2 of 2 did not work" in p.inner_text("#fail") and "Nothing is saved" in p.inner_text("#fail") and p.locator("#repH").count() == 0, "a failed check is not a finished check"); p.click("#again"); p.wait_for_selector("#repH"); r = p.inner_text("#report"); ok(re.search(r"1,600\s*ready", r) and [len(x["rows"]) for x in imports()] == [1500, 100, 100], "two parts, 1500 and 100")
    p.click("#imp"); p.wait_for_selector("#again"); f = p.inner_text("#fail"); ok("The import is not finished." in f and not S["sets"] and p.locator("#resH").count() == 0 and p.is_disabled("#dName") and p.is_disabled("#check"), "a failed part is never shown as done"); shot(p, "09-failed"); p.click("#again"); p.wait_for_selector("#resH"); ok("Done. 1,600" in p.inner_text("#result") and len(S["sets"]) == 1 and S["sets"][0]["count"] == 1600 and len({x["dataset"]["id"] for x in imports(False)}) == 1, "the second try finishes the same file")
    p.click("#next"); p.wait_for_timeout(200); load(p, "big.csv", big(1600)); about(p, "bay", "Test lost"); check(p); S["lost"] = {2}; p.click("#imp"); p.wait_for_selector("#again"); p.click("#again"); p.wait_for_selector("#again:has-text('Start')"); p.click("#again"); p.wait_for_selector("#resH"); ok("Done. 1,600" in p.inner_text("#result") and [d["count"] for d in S["sets"]] == [1600, 1600], "a lost answer: start again, and the file is there only once"); S["sets"].pop()
    p.click("#next"); load(p, "o.csv", b"lat,lon\n" + b"48.1,2.1\n" * 54 + b"25.1,55.1\n" * 2); about(p); r = check(p); ok(re.search(r"1\s*double", r) and "and 34 more" in r and "2, 3, 4" in r and "Not in the UAE: 54" in r, "the first 20 rows, and 34 more")
    p.route("**/api/parking-admin", lambda x: x.abort()); p.click("#imp"); p.wait_for_selector("#again"); ok("No answer from the server" in p.inner_text("#fail"), "no internet"); p.click("#quit"); p.wait_for_selector("#resH"); ok("not finished" in p.inner_text("#result") and "Done" not in p.inner_text("#result"), "stop without internet: not finished"); p.unroute("**/api/parking-admin"); p.click("#next"); load(p, "big.csv", big(1600)); about(p); check(p); S["fail"] = {(False, 2)}; p.click("#imp"); p.wait_for_selector("#again"); p.click("#quit"); p.wait_for_selector("#resH"); ok("Nothing from this file is saved" in p.inner_text("#result") and len(S["sets"]) == 1 and not S["wait"], "stop takes the first part away"); p.click("#next")

    print("Files, reports, OpenStreetMap"); p.click("[data-tab=files]"); p.wait_for_selector("#files .item"); p.wait_for_timeout(200); p.click("[data-del]"); ok("Delete this file?" in p.inner_text("#files") and "1,600 places go away" in p.inner_text("#files") and len(S["sets"]) == 1, "delete asks once"); shot(p, "10-files"); p.click("[data-no]"); ok(p.is_visible("[data-del]"), "no keeps it"); p.click("[data-del]"); p.click("[data-yes]"); p.wait_for_selector("#files:has-text('No files yet')"); ok(not S["sets"], "deleted")
    p.click("[data-tab=reports]"); p.wait_for_selector("#reports .item"); p.wait_for_timeout(200); ok("Test bay <b>1</b>" in p.inner_text("#reports") and "(2)" in p.inner_text("[data-tab=reports]"), "reports, only text"); a = p.locator("#reports a").first; ok(a.get_attribute("href") == "https://www.google.com/maps/search/?api=1&query=25.2001%2C55.2701" and "noopener" in a.get_attribute("rel"), "map link"); shot(p, "11-reports"); p.locator("[data-do=hide]").first.click(); p.wait_for_selector("#reports .good"); p.locator("[data-do=show]").first.click(); p.wait_for_function("document.querySelectorAll('#reports .good').length===2"); ok(S["hidden"] == [("hide", "f-00000000000001"), ("show", "o-n1")], "hide and keep")
    p.click("[data-tab=osm]"); p.wait_for_selector("#stats .item"); ok(p.locator("#stats .item").count() == 7 and "57 parking places in all" in p.inner_text("#stats"), "numbers for seven emirates"); p.click("#osmGo"); p.wait_for_selector("#osmT.good"); ok("41" in p.inner_text("#osmT"), "read again"); shot(p, "12-osm"); S["osm"] = False; p.click("#osmGo"); p.wait_for_selector("#osmT.err"); ok("old copy stays" in p.inner_text("#osmT"), "a failed reading says so"); S["osm"] = True

    print("Privacy"); ok(p.evaluate("[localStorage.length,sessionStorage.length,document.cookie,location.href]") == [0, 0, "", URL + "/parking-admin"] and not any(KEY in u for u in S["urls"]), "the key is not saved and not in an address"); ok({u.split("?")[0] for u in S["urls"]} <= {"/parking-admin", "/api/parking-admin", "/api/parking", "/favicon.ico"}, "only its own two addresses"); ok(p.evaluate("window.__x") is None, "no code from the file ran"); p.click("#out"); p.wait_for_selector("#signin:visible"); ok(p.is_hidden("#app"), "sign out"); p.context.close()

    print("Sizes"); clean(); S["sets"] = [{"id": "x", "name": "TestParkingListWithAVeryLongNameWithoutAnySpaces" * 2, "official": True, "date": "2026-12-01", "at": "2026-12-29T08:00:00Z", "count": 12}]
    for w, hh in ((320, 640), (390, 844), (768, 1024), (1280, 800)):
        q = page(b, w, hh); load(q, "sample.csv", csv); f = wide(q) + small(q); about(q); check(q); f += wide(q) + small(q); w < 400 or shot(q, f"20-import-{w}"); w > 320 or shot(q, "20-import-320")
        for t in ("files", "reports", "osm"): q.click(f"[data-tab={t}]"); q.wait_for_selector(f"#t-{t} .item"); q.wait_for_timeout(100); f += wide(q) + small(q); w == 1280 and shot(q, f"21-{t}-1280")
        ok(not f, f"{w} px: nothing sticks out, letters 16 px, buttons 48 px {f[:4]}"); q.context.close()
    print("With the real server functions (pretend store)")
    node = subprocess.Popen(["node", "test/dev_server.mjs", "8861"], cwd=ROOT, stdout=subprocess.DEVNULL); time.sleep(2)
    try:
        clean(); S["real"] = 8861; mine = KEY; globals()["KEY"] = "test-admin-key-123456"; q = page(b); load(q, "big.csv", big(1600)); about(q, "bay", "Test real"); r1 = check(q); q.click("#imp"); q.wait_for_selector("#resH"); ok(re.search(r"1,600\s*ready", r1) and "Done. 1,600" in q.inner_text("#result"), "1600 rows in two parts")
        q.click("#next"); q.wait_for_timeout(300); load(q, "sample.csv", csv); about(q, "bay", "Test real 2"); r1 = check(q); shown = q.inner_text("#preview"); q.click("#imp"); q.wait_for_selector("#resH"); got = json.load(urllib.request.build_opener(urllib.request.ProxyHandler({})).open("http://127.0.0.1:8861/__store?name=parking")); mineRows = [x for k, v in got if k.startswith("dsr/") for x in json.loads(v) if x.get("ref", "").startswith("T-")]; ok("Not in the UAE: 1" in r1 and "Row 7" in r1 and len(mineRows) == 4, "the row numbers of the real server fit"); ok(all(str(x[k]) in shown for x in mineRows if x["ref"] < "T-5" for k in ("name", "area", "floor", "landmark") if k in x), "the first rows look as they are saved")
        q.click("#next"); q.wait_for_timeout(300); load(q, "sample.csv", csv); about(q, "bay", "Test real 2"); q.select_option("#dNew", label="Replace: Test real 2"); check(q); q.click("#imp"); q.wait_for_selector("#resH"); q.click("[data-tab=files]"); q.wait_for_timeout(500); ok(q.locator("#files .item").count() == 2, "replace: still two files"); q.locator("[data-del]").first.click(); q.click("[data-yes]"); q.wait_for_function("document.querySelectorAll('#files .item').length===1"); ok(True, "delete"); q.click("[data-tab=osm]"); q.wait_for_selector("#stats .item"); ok(q.locator("#stats .item").count() == 7 and "not known" not in q.inner_text("#stats"), "numbers"); q.click("#osmGo"); q.wait_for_selector("#osmT.good"); ok(True, "OpenStreetMap again"); q.context.close(); globals()["KEY"] = mine
    finally: node.kill(); clean()
    q = page(b, 390, 844); un = q.evaluate("()=>[...document.querySelectorAll('input,select')].filter(e=>!e.labels.length&&!e.getAttribute('aria-label')).map(e=>e.id)"); ok(not un, f"every field has a label {un}"); q.focus("#out"); seen = []
    for _ in range(6): q.keyboard.press("Tab"); seen.append(q.evaluate("document.activeElement.id||document.activeElement.dataset.tab"))
    ok(seen[:5] == ["import", "files", "reports", "osm", "file"], f"keyboard order {seen}"); q.context.close(); ok(not errors, f"no page errors {errors[:3]}"); b.close()
srv.shutdown(); print("FAILED" if bad else "ALL OK", bad); sys.exit(bool(bad))
