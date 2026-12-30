#!/usr/bin/env python3
"""New checked guides (Hafilat bus permit, Sharjah and northern-emirates parking, therapy centres, school inclusion)
and the carer languages (Urdu, Hindi, Tagalog, Malayalam): complete key sets, placeholders, screens, voice language, what the AI is told."""
import subprocess, sys, time, pathlib, json, datetime, re
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = sys.argv[1] if len(sys.argv) > 1 else "light"; PORT = 8795
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1", "-d", str(ROOT)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
FAKE = "window.__said = []; window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } }; Object.defineProperty(window, 'speechSynthesis', { value: { cancel() {}, speak(u) { window.__said.push(u.lang + '|' + u.text); }, getVoices() { return ['en-US', 'ar-SA', 'ur-PK', 'hi-IN', 'fil-PH', 'ml-IN'].map(lang => ({ lang, name: lang, localService: true })); }, speaking: false } });"
errors = []; asked = []
def agent(route):
    rq = route.request
    if rq.method == "GET": return route.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True, "service": "himma-agent", "hasKey": True, "model": "test", "places": "osm"}))
    body = json.loads(rq.post_data); asked.append(body); return route.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True, "message": "Sige, naidagdag ko na ang paalala para sa iyo.", "actions": [], "choices": ["Oo", "Hindi"]}))
def shot(p, n, full=False): p.screenshot(path=str(OUT / f"{SCHEME}-more-{n}.png"), full_page=full)
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, color_scheme=SCHEME, timezone_id="Asia/Dubai")
        ctx.add_init_script(FAKE); p = ctx.new_page(); p.clock.set_fixed_time(datetime.datetime(2026, 12, 7, 10, 0, tzinfo=datetime.timezone.utc))
        p.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" and "Failed to load resource" not in m.text else None)
        p.on("pageerror", lambda e: errors.append(f"pageerror: {e}")); p.route(lambda u: u.startswith("https://"), lambda r: r.abort()); p.route("**/api/agent", agent)
        p.goto(f"http://127.0.0.1:{PORT}/index.html"); p.wait_for_timeout(600)
        # the welcome screen offers the carer languages
        assert p.locator("#obRoot .langmore .chip").count() == 4; p.click("#obRoot .langmore [data-v=tl]"); p.wait_for_timeout(200); assert p.evaluate("document.documentElement.lang") == "tl"; shot(p, "00-welcome-tl")
        p.click("[data-act=ob-demo]"); p.wait_for_timeout(500); p.wait_for_timeout(900); p.evaluate("Pro.hide(); State.get().settings.nowCard = false")   # these tests are not about the reminder card (the missed-medicine card shows on opening)
        # --- every carer language: same keys, same placeholders as English, nothing empty
        bad = p.evaluate("""() => { const out = []; const ph = s => (String(s).match(/\\{\\w+\\}/g) || []).sort().join(); const keys = Object.keys(STR.tl);
          for (const l of ['ur','hi','tl','ml']) { const d = STR[l]; if (Object.keys(d).length !== keys.length) out.push(l + ' has ' + Object.keys(d).length + ' keys, tl has ' + keys.length);
            for (const k of keys) { if (!(k in d)) { out.push(l + ' misses ' + k); continue; } if (!(k in STR.en)) { out.push(k + ' is not an English key'); continue; }
              if (Array.isArray(d[k])) { if (d[k].length !== STR.en[k].length) out.push(l + '.' + k + ' length'); continue; } if (!String(d[k]).trim()) out.push(l + '.' + k + ' empty'); if (ph(d[k]) !== ph(STR.en[k])) out.push(l + '.' + k + ' placeholders ' + ph(d[k]) + ' vs ' + ph(STR.en[k])); } } return out; }""")
        assert not bad, bad[:8]; print("carer language keys:", p.evaluate("Object.keys(STR.tl).length"), "x 4")
        # --- screens in each language
        want = {"tl": ("Ngayon", "ltr", "Magandang hapon", "Emergency card", "fil-PH"), "hi": ("आज", "ltr", "नमस्ते", "इमरजेंसी कार्ड", "hi-IN"), "ur": ("آج", "rtl", "السلام علیکم", "ایمرجنسی کارڈ", "ur-PK"), "ml": ("ഇന്ന്", "ltr", "നമസ്കാരം", "എമർജൻസി കാർഡ്", "ml-IN")}
        for lang, (tab, direction, hello, ecard, voice) in want.items():
            p.evaluate(f"Act['set-lang']({{ dataset: {{ v: '{lang}' }} }}); UI.go('today')"); p.wait_for_timeout(300)
            assert p.locator(".tab[data-tab=today]").inner_text().strip().startswith(tab), (lang, p.locator(".tab[data-tab=today]").inner_text()); assert p.evaluate("document.documentElement.dir") == direction
            p.evaluate("Easy.open('needs')"); brief = p.locator("#brief").inner_text(); assert hello in brief, (lang, brief[:120]); assert "Speech therapy" in p.evaluate("(() => { Easy.open('plan'); const x = $('#plan').innerText; Easy.open('needs'); return x; })()"), "reminder titles stay as typed"
            p.click("[data-act=brief-listen]"); p.wait_for_function("window.__said.length > 0"); p.wait_for_timeout(300); said = p.evaluate("window.__said")[-1]; assert said.startswith(voice + "|"), (lang, said[:60])
            p.evaluate("ECard.open()"); p.wait_for_timeout(200); assert ecard in p.locator("#ecard h1").inner_text(); assert p.locator("#ecard a[href='tel:998']").count() == 1
            p.click("#ecard [data-act=lost]"); p.wait_for_timeout(500); card = p.locator("#lost .lcard").inner_text(); assert "I am lost" in card and "أنا تائه" in card, "the card a stranger reads stays English + Arabic"
            if lang in ("tl", "ur"): shot(p, f"01-{lang}-lost", True)
            p.click("[data-act=lost-close]"); p.click("[data-act=close-ecard]"); shot(p, f"02-{lang}-today", True)
        tags = p.evaluate("[speechTag('مرحبا كيف حالك اليوم'), speechTag('Open the letter please'), speechTag('आज दवा का समय है'), speechTag('ഇന്ന് മരുന്ന്'), speechTag('آج دوا کا وقت ہے')]"); assert tags == ["ar-AE", "en-US", "hi-IN", "ml-IN", "ur-PK"], tags
        # --- the AI is told the language, and the consent text is in it
        p.evaluate("Act['set-lang']({ dataset: { v: 'tl' } }); UI.go('ask')"); p.wait_for_timeout(1200); p.fill("#askInput", "Paalalahanan mo ako bukas ng 9 para sa therapy"); p.click("[data-act=send]"); p.wait_for_timeout(900)
        assert "Bago tumulong ang AI agent" in p.locator("#sheetTitle").inner_text() and "Hindi kailanman ipinapadala" in p.locator("#sheetBody").inner_text(); shot(p, "03-consent-tl")
        p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(1500); assert asked and asked[-1]["context"]["lang"] == "tl", asked[-1]["context"] if asked else "no call"
        assert "Sige, naidagdag" in p.locator("#chat").inner_text() and p.locator("#chat .choice").count() == 2
        assert p.evaluate("speechTag('Sige, naidagdag ko na ang paalala para sa iyo.')") == "fil-PH"
        ctx_sent = json.dumps(asked[-1]); st = p.evaluate("State.get()"); assert st["contacts"][0]["phone"] not in ctx_sent and st["person"]["allergies"] not in ctx_sent
        # back to English from the Family screen
        p.evaluate("UI.go('family'); Easy.open('set-lang')"); p.wait_for_timeout(200); assert p.locator("#s-family .langmore .chip.on").count() == 1; shot(p, "04-family-tl", True)
        p.click("#s-family .seg [data-act=set-lang][data-v=en]"); p.wait_for_timeout(200); assert p.evaluate("L()") == "en" and p.locator("#s-family .langmore .chip.on").count() == 0
        # --- guides: every guide is complete in English and Arabic, every link is a real web, phone or mail link
        bad = p.evaluate("""() => { const out = []; for (const [key, ems] of Object.entries(GUIDES)) for (const [em, g] of Object.entries(ems)) { const id = key + '/' + em;
            if (!g.who || !g.who.en || !g.who.ar) out.push(id + ' who'); if (!g.docs.length || g.docs.some(d => !d.en || !d.ar)) out.push(id + ' docs');
            if (g.steps.length < 4 || g.steps.length > 6) out.push(id + ' steps ' + g.steps.length); g.steps.forEach((s, i) => { if (!s.en || !s.ar) out.push(id + ' step ' + i); if (s.link && !GUIDE_LINKS[s.link]) out.push(id + ' link ' + s.link); }); if (g.note && (!g.note.en || !g.note.ar)) out.push(id + ' note'); }
          for (const [k, l] of Object.entries(GUIDE_LINKS)) if (!l.en || !l.ar || !/^(https:\\/\\/[a-z0-9.-]+\\.[a-z]{2,}(\\/|$)|tel:\\d+$|mailto:[^@ ]+@[a-z0-9.-]+$)/i.test(l.url)) out.push('link ' + k);
          return out; }""")
        assert not bad, bad
        def guide(em, key): return p.evaluate(f"(() => {{ State.get().person.emirate = '{em}'; const g = Guide.build('{key}'); return g && {{ title: g.title, who: g.who, n: g.steps.length, links: g.steps.filter(s => s.link).map(s => s.link.url) }}; }})()")
        g = guide("Abu Dhabi", "nol"); assert g["title"] == "Free bus travel (Hafilat)" and g["n"] == 6 and "tel:800850" in g["links"], g
        assert guide("Dubai", "nol")["title"] == "Nol card privileges"
        g = guide("Sharjah", "parking"); assert "Sharjah City Municipality" in g["who"] and g["links"] == ["https://portal.shjmun.gov.ae/"], g
        assert "traffic police" in guide("Ajman", "parking")["who"] and "RTA" in guide("Dubai", "parking")["who"]
        assert "ZHO" in guide("Abu Dhabi", "therapy")["who"] and guide("Fujairah", "therapy")["links"][0].startswith("https://moce.gov.ae/")
        assert "ADEK" in guide("Abu Dhabi", "school")["who"] and "KHDA" in guide("Dubai", "school")["who"] and guide("Sharjah", "school") is None, "no checked school guide for Sharjah: the AI plan covers it"
        # open one from Benefits and walk through it
        p.evaluate("State.get().person.emirate = 'Abu Dhabi'; State.save(); UI.go('benefits'); Easy.open('na')"); p.wait_for_timeout(300); assert "Free bus travel (Hafilat)" in p.locator("#s-benefits").inner_text()
        p.evaluate("Act['guide-open']({ dataset: { key: 'nol' } })"); p.wait_for_timeout(400); assert "Abu Dhabi Mobility" in p.locator("#sheetBody").inner_text(); shot(p, "05-hafilat-guide")
        p.evaluate("UI.closeSheet()"); p.evaluate("Act['guide-open']({ dataset: { key: 'school' } })"); p.wait_for_timeout(400); assert "ADEK" in p.locator("#sheetBody").inner_text(); shot(p, "06-school-guide")
        b.close()
finally:
    srv.terminate()
print("ERRORS:" if errors else "No console/page errors.")
for e in errors: print(" -", e[:300])
