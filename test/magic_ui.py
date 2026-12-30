#!/usr/bin/env python3
"""Save a place: the light and the stars, the green "Saved" button, no place twice, tidy buttons. Made-up chat, no outside service.
Usage: python3 test/magic_ui.py [folder for pictures]"""
import pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True); PORT = 8974
srv = subprocess.Popen(["node", "test/dev_server.mjs", str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL); time.sleep(1.5); bad = []; errors = []
def ok(c, n): print(("  ok   " if c else "  FAIL ") + n); c or bad.append(n)
CHAT = """([l,z,theme,hc,extra])=>{State.get().settings.lang=l;Demo.load();Object.assign(State.get().settings,{lang:l,theme,contrast:hc,nowCard:false,brief:false,liveVoice:false,showChat:true,speakOut:false,textSize:z,...extra});const st=State.get();st.places=[];
 const pl=(name,address,lat,lng)=>({name,address,lat,lng,mapsUrl:'',pod:'unknown',entrance:'yes',toilet:'unknown',note:'',source:'osm'});
 st.chat=[{role:'me',text:'Plan a visit to the mall'},{role:'bot',ai:true,text:'Which day would you like to go?',places:[pl('The Dubai Mall','The Dubai Mall, Financial Center Street, Burj Khalifa, Downtown Dubai, Dubai, Dubai Emirate',25.1972,55.2797)],choices:['Saturday morning']}];State.saveNow()}"""
def fresh(b, lang="en", w=360, size=1, theme="dark", hc=False, extra=None, clock=False, **k):
    c = b.new_context(viewport={"width": w, "height": 780}, device_scale_factor=2, **k); p = c.new_page(); p.set_default_timeout(9000); p.on("pageerror", lambda e: errors.append(str(e)[:200]))
    if clock: p.clock.install()
    p.route("**/api/agent", lambda r: r.fulfill(status=503, body="{}")); p.route("https://**", lambda r: r.abort()); p.goto(f"http://127.0.0.1:{PORT}/index.html"); p.evaluate(CHAT, [lang, size, theme, hc, extra or {}]); p.reload(); show(p, clock); return p
def show(p, clock=False):   # the first page shows only a button for the earlier chat: the person opens it
    p.evaluate("Pro.hide();UI.go('ask');document.querySelector('#oldChat').click();0"); assert p.evaluate("!document.body.classList.contains('hm-front')&&!!document.querySelector('.pcard .plsave')?.offsetParent"), "the earlier chat is open"; p.clock.run_for(600) if clock else p.wait_for_timeout(400)
    p.evaluate("document.querySelector('.pcard .placts').scrollIntoView({block:'center'});0"); p.clock.run_for(100) if clock else p.wait_for_timeout(100)
SAVE = ".pcard .plsave"; n = lambda p: p.evaluate("State.get().places.length"); saved = lambda p: p.evaluate("document.querySelector('.pcard .plsave').classList.contains('is-saved')")
try:
  with sync_playwright() as pw:
    b = pw.chromium.launch()
    print("the magic"); p = fresh(b, clock=True); p.screenshot(path=str(OUT / "0-before.png")); ok(p.inner_text(SAVE) == "Save place" and not saved(p), "first: Save place")
    p.clock.pause_at(p.evaluate("Date.now()") / 1000 + 1); p.evaluate("document.querySelector('.pcard .plsave').click()"); cv = p.evaluate("(()=>{const c=document.querySelectorAll('canvas.magic');const s=getComputedStyle(c[0]);return [c.length,s.pointerEvents,c[0].getAttribute('aria-hidden'),s.position]})()"); ok(cv == [1, "none", "true", "fixed"], f"one canvas, no taps, silent {cv}")
    ok(n(p) == 1 and saved(p) and p.inner_text(SAVE) == "Saved" and p.inner_text("#toast") == "Place saved" and "The Dubai Mall" in p.get_attribute(SAVE, "aria-label"), "saved once, green, and said")
    light = []; at = 0
    for i, ms in enumerate((250, 550, 850, 1150, 1500, 1850)):
        while at < ms:
            p.clock.run_for(50); at += 50; light.append(p.evaluate("(()=>{const c=document.querySelector('canvas.magic');if(!c)return 0;const k=document.createElement('canvas');k.width=90;k.height=195;const g=k.getContext('2d');g.drawImage(c,0,0,90,195);const d=g.getImageData(0,0,90,195).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i+3];return s/(90*195*255)})()"))
        if ms == 550: p.evaluate("UI.render()")   # the page is drawn again in the middle
        p.screenshot(path=str(OUT / f"{i + 1}-{ms}ms.png"))
    ok(max(light) < .06 and max(abs(a - c) for a, c in zip(light, light[1:])) < .012 and light[-1] < max(light) / 2, f"soft: at most {max(light):.3f} of the screen, no jumps"); p.clock.run_for(500); ok(p.evaluate("!document.querySelector('canvas.magic')&&!Magic.on"), "about 2 seconds, then the canvas is gone")
    ok(saved(p), "still saved after a new drawing"); p.context.close()
    print("never twice"); p = fresh(b); p.dblclick(SAVE); p.wait_for_timeout(300); ok(n(p) == 1 and not p.evaluate("UI.sheetOpen"), "a double tap saves once and opens nothing"); p.wait_for_timeout(1000); p.reload(); show(p); ok(saved(p) and n(p) == 1, "saved after a reload"); p.click(SAVE); p.wait_for_timeout(350); ok(p.inner_text("#sheetTitle") == "The Dubai Mall" and n(p) == 1, "a tap opens the saved place"); p.evaluate("UI.closeSheet();State.get().places=[];State.save();UI.render()"); p.wait_for_timeout(300); ok(not saved(p), "deleted: Save place again")
    p.evaluate("Actions.apply([{type:'save_place',name:'Dubai Mall',area:'Downtown Dubai'}]);UI.render()"); ok(saved(p), "saved by the AI as Dubai Mall")
    same = lambda a, o: p.evaluate("([a,o])=>{State.get().places=[{id:'x',pod:'unknown',area:'',...a}];return !!Places.saved(o)}", [a, o])
    ok(same({"name": "dubai mall!"}, {"name": "The Dubai  Mall", "address": "Dubai"}) and same({"name": "Lulu, Test", "lat": 25.1, "lng": 55.2}, {"name": "LuLu Test", "lat": 25.101, "lon": 55.201}), "signs, capitals and 'the' do not count")
    ok(not same({"name": "Test Mall", "area": "Dubai"}, {"name": "Test Mall", "address": "Dubai Street, Abu Dhabi"}) and not same({"name": "Test Mall", "lat": 25.1, "lng": 55.2}, {"name": "Test Mall", "lat": 25.2, "lng": 55.2}) and not same({"name": "Test Mall"}, {"name": "Test Mall North"}), "another emirate, far away or another name = another place")
    p.evaluate("State.get().places=[];['Test Mall','The Test Mall','test mall'].forEach(name=>Places.upsert({name,area:'Dubai'}))"); ok(n(p) == 1, "the AI makes no doubles either"); p.context.close()
    print("Places page and shared map"); p = fresh(b); p.evaluate("UI.placeResults=[Places.clean({name:'Test Mall',address:'Test Street, Dubai',lat:25.2,lng:55.2})];UI.go('places')"); p.wait_for_timeout(300); p.focus("#s-places .plsave"); p.keyboard.press("Enter"); p.wait_for_timeout(200); ok(p.evaluate("document.activeElement.matches('#s-places .plsave.is-saved')&&Magic.on"), "the search: saved, stars, focus stays")
    p.wait_for_timeout(900); p.evaluate("CMap.open()"); p.wait_for_timeout(500); p.evaluate("CMap.state='ok';CMap.places=[{key:'t1',name:'Test Park',area:'Test area',lat:25.1,lon:55.1,n:1,pod:[1,0]}];CMap.paint()"); p.click("#cmap .plsave"); p.wait_for_timeout(500); p.screenshot(path=str(OUT / "map.png")); ok(p.inner_text("#cmap .plsave") == "Saved" and n(p) == 2 and p.evaluate("Magic.on"), "the shared map does the same"); p.wait_for_timeout(900); p.click("#cmap .plsave"); p.wait_for_timeout(350); ok(p.inner_text("#sheetTitle") == "Test Park", "and opens it"); p.context.close()
    print("nothing moves"); p = fresh(b, reduced_motion="reduce"); p.click(SAVE); ok(saved(p) and p.evaluate("!Magic.on"), "reduced motion: only the button"); p.context.close(); p = fresh(b, extra={"moving": False}); p.click(SAVE); ok(p.evaluate("document.body.classList.contains('nomove')&&!Magic.on") and saved(p), "moving pictures off: only the button"); p.context.close()
    print("looks"); 
    for name, k in (("light", {"theme": "light"}), ("contrast-light", {"theme": "light", "hc": True}), ("contrast-dark", {"hc": True})): p = fresh(b, **k); p.click(SAVE); p.wait_for_timeout(750); p.screenshot(path=str(OUT / f"look-{name}.png")); ok(saved(p), name); p.context.close()
    p = fresh(b, theme="light"); p.evaluate("UI.placeResults=[Places.clean({name:'Test Mall',address:'Test Street, Dubai'})];UI.go('places')"); p.wait_for_timeout(300); p.click("#s-places .plsave"); p.wait_for_timeout(650); p.screenshot(path=str(OUT / "look-light-places.png")); p.context.close()
    print("tidy buttons")
    for lang in ("en", "ar", "ur", "hi", "tl", "ml"):
        for w, size in ((360, 1), (320, 3)):
            p = fresh(b, lang=lang, w=w, size=size)
            for state in ("save", "saved"):
                r = p.evaluate("(()=>{const e=[...document.querySelectorAll('.pcard .placts>*')],q=e.map(x=>x.getBoundingClientRect()),a=document.querySelector('.pcard .placts').getBoundingClientRect(),near=(x,y)=>Math.abs(x-y)<1.5,big=e.filter(x=>{const s=x.querySelector('span').getBoundingClientRect(),b=x.getBoundingClientRect();return x.scrollWidth>x.clientWidth+1||s.left<b.left||s.right>b.right||s.bottom>b.bottom});return {wide:near(q[0].width,a.width),same:near(q[1].width,q[2].width)&&near(q[1].top,q[2].top)&&near(q[1].height,q[2].height),rtl:q[1].left>q[2].left,big:big.map(x=>x.textContent),h:Math.min(...q.map(x=>x.height)),page:document.documentElement.scrollWidth<=innerWidth+1}})()")
                ok(r["wide"] and r["same"] and r["rtl"] == (lang in ("ar", "ur")) and not r["big"] and r["h"] >= 44 and r["page"], f"{lang} {w}px size {size} {state} {r['big'] or ''}"); (w == 320 or lang == "ar") and p.screenshot(path=str(OUT / f"row-{lang}-{w}-{state}.png")); state == "save" and (p.click(SAVE), p.wait_for_timeout(2300))
            p.context.close()
    p = fresh(b); ok(p.evaluate("['en','ar','ur','hi','tl','ml'].every(l=>STR[l].plSavedB&&STR[l].plOpenB.includes('{place}')&&(l==='en'||STR[l].plSavedB!==STR.en.plSavedB))"), "six languages"); ok(p.evaluate("['ar','ur','hi','tl','ml'].every(l=>['savePlace','placeSaved','openMaps','planVisitAi','cmSaveMine'].every(k=>STR[l][k]&&STR[l][k]!==STR.en[k]))"), "also the other words of the card"); p.context.close(); b.close(); ok(not errors, f"no page errors {errors[:3]}")
finally: srv.kill()
print("FAILED" if bad else "ALL OK", bad); sys.exit(bool(bad))
