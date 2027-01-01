#!/usr/bin/env python3
"""Sign language: hints (left and right from the person's own side), signs that move and the word on the screen in about 1 second, every known sign with noise, turn, size and both hands, order, not sure, a yes before she speaks,
teach 3 times and find it again, mixed up signs, delete, nothing outside this phone, camera off on close / hidden / lock, Back, refused camera, failed files, small phone with big letters.
Made-up hands go into Sign.feed(). One part uses the real hand finder (vendor/hands) on two drawings. Not tested here: a real camera, real hands, a real phone."""
import subprocess, sys, time, pathlib, json, base64
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = sys.argv[1] if len(sys.argv) > 1 else "dark"; PORT = 8847; BASE = f"http://127.0.0.1:{PORT}"
srv = subprocess.Popen(["node", str(ROOT / "test" / "dev_server.mjs"), str(PORT)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.2); errors = []; sent = []; n = 0
def ok(c, m):
    global n; n += 1
    if not c: raise AssertionError(m)
ARGS = ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"]
# made-up hands: the time goes on by 84 ms for each picture. s = hand size (part of the height), x and y = middle of the hand, flip = the other hand
HANDS = """
window.said = []; Speech.nice = (t) => { said.push(t); }; window.buzzed = []; navigator.vibrate = p => { buzzed.push(p); return true; };
window.T = { now: 1e5, seed: 7, rnd() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647 - .5; }, W: 480, H: 640,
  hand(p, o = {}) { const q = Array.isArray(p) ? p : SgCore.tpl(p), s = (o.s || .2) * this.H, r = (o.rot || 0) * Math.PI / 180, c = Math.cos(r), n = Math.sin(r), N = o.noise ?? .05, f = o.flip ? -1 : 1, mx = q.reduce((a, b) => a + b[0], 0) / 21, my = q.reduce((a, b) => a + b[1], 0) / 21;
    return q.map(([x, y]) => { x = (x - mx) * f; y -= my; const X = x * c - y * n + this.rnd() * N, Y = x * n + y * c + this.rnd() * N; return { x: (o.x ?? .5) + X * s / this.W, y: (o.y ?? .5) + Y * s / this.H, z: this.rnd() * .02 }; }); },
  feed(hands, luma = 120) { this.now += 84; Sign.feed({ hands, luma, w: this.W, h: this.H }, this.now); },
  play(p, sec, o = {}) { const k = Math.round(sec * 1000 / 84); for (let i = 0; i < k && Sign.live; i++) { const m = o.move ? o.move(i / Math.max(1, k - 1)) : {}; this.feed([this.hand(p, { ...o, ...m }), ...(o.two ? [this.hand(o.two, { ...o, x: .75, ...(o.move2 ? o.move2(i / k) : {}) })] : [])]); } },
  gone(sec) { for (let i = 0; i < sec * 1000 / 84 && Sign.live; i++) this.feed([]); },
  wave(sec, o = {}) { this.play('stop', sec, { ...o, move: u => ({ x: (o.x ?? .5) + Math.sin(u * sec * 2 * Math.PI * 1.1) * .1 }) }); },
  hint() { return document.querySelector('.sgsay')?.dataset.k; }, items() { return Sign.res?.items.map(x => x.my ? 'my ' + x.my.text : x.ask ? 'ask ' + x.ask : x.unsure ? '?' : x.id).join(' | '); } };
Sign.manual = true;
// teaching without waiting: start = the hand before "Go", sign = the sign itself
window.teach=async(text,f)=>{ if(!Sign.isOpen())await Sign.open(); Sign.teach={text,ex:[],go:0,from:0,pause:0}; Sign.go('teach'); while(!Sign.live)await new Promise(r=>setTimeout(r,20)); T.now+=5000; for(let k=0;k<3&&Sign.view==='teach'&&Sign.live;k++){ while(Sign.live&&!Sign.teach.go)f.start(k); const n=Sign.teach.ex.length; f.sign(k); for(let i=0;i<40&&Sign.live&&Sign.teach&&Sign.teach.ex.length===n&&Sign.teach.go;i++)f.start(k,1); } await new Promise(r=>setTimeout(r,150)); return Sign.view+' '+(Sign.savedSign?.text||'')+' still='+Sign.savedSign?.still+' thr='+Sign.savedSign?.thr+' bl='+Sign.savedSign?.bl+(Sign.teach?.like?' like '+Sign.word(Sign.teach.like):'')};
    const W=SgCore.pose([0,1,1,1,0]), L=SgCore.pose([1,1,0,0,0]), F=SgCore.pose([0,0,0,0,0]);
    window.G={ still:(p,o={})=>({start:(k)=>T.play(p,.084,{rot:k*6-6,s:.18+k*.02,...o}),sign:()=>{}}),
      down:(p,o={})=>{const at=u=>({y:.35+.3*u});return{start:(k,e)=>T.play(p,.084,{rot:k*4-4,s:.17+k*.02,...o,...at(e?1:0)}),sign:k=>T.play(p,.7+k*.2,{rot:k*4-4,s:.17+k*.02,...o,move:at})}},
      circle:(p,o={})=>{const at=u=>({x:.5+.17*Math.sin(u*6.283),y:.5-.13*Math.cos(u*6.283)});return{start:(k)=>T.play(p,.084,{s:.17+k*.015,...o,...at(0)}),sign:k=>T.play(p,1.1+k*.3,{s:.17+k*.015,...o,move:at})}},
      two:(a,b2)=>({start:k=>T.play(a,.084,{x:.28,two:b2,s:.15+k*.01}),sign:()=>{}}) }; window.PL=L; window.PH=SgCore.pose([0,1,0,0,1]); window.PF=F;
"""
MV = """
{ const mix=(A,B,u)=>A.map((p,i)=>[p[0]+(B[i][0]-p[0])*u,p[1]+(B[i][1]-p[1])*u]);
 const O=SgCore.pose([1,1,1,1,1]),F=SgCore.pose([0,0,0,0,0]),P2=SgCore.pose([1,1,1,0,0]); const P0=P2.map(p=>[...p]); [[4,[-.42,-1.12]],[3,[-.45,-.8]],[8,[-.4,-1.2]],[7,[-.42,-1.28]],[6,[-.4,-1.2]],[12,[-.36,-1.2]],[11,[-.3,-1.32]],[10,[-.2,-1.25]]].forEach(([i,q])=>{P0[i]=q});
 const run=(sec,f)=>{const k=Math.round(sec*1000/84);for(let i=0;i<k&&Sign.live;i++){const o=f(i/(k-1),i*.084);T.feed([T.hand(o.q,o)])}};
 window.MV={ yes:(o={})=>run(1.5,(u,t)=>({q:F,...o,y:.5+.035*Math.sin(t*2*Math.PI*1.6)})), no:(o={})=>run(1.5,(u,t)=>({q:mix(P2,P0,.5-.5*Math.cos(t*2*Math.PI*1.5)),...o})), bye:(o={})=>run(1.8,(u,t)=>({q:mix(O,F,.5-.5*Math.cos(t*2*Math.PI*1.3)),...o})),
  please:(o={})=>run(1.5,u=>({q:O,rot:62,...o,x:.5+.13*Math.cos(u*7.2),y:.55+.1*Math.sin(u*7.2)})), sorry:(o={})=>run(1.5,u=>({q:F,rot:40,...o,x:.5+.13*Math.cos(u*7.2),y:.55+.1*Math.sin(u*7.2)})),
  thanks:(o={})=>run(1.2,u=>{const v=Math.min(1,u/.5);return{q:O,s:.18+.03*v,rot:8+20*v,...o,y:.36+.24*v}}), welcome:(o={})=>run(1.2,u=>{const v=Math.min(1,u/.5);return{q:O,s:.18,rot:82,...o,x:.36+.22*v,y:.45+.12*v}}), ily:(o={})=>run(1.4,(u,t)=>({q:SgCore.tpl('ily'),...o,x:.5+.09*Math.sin(t*2*Math.PI*1.2)})) };
 window.fast=(k,o)=>{Sign.reset();Sign.live=true;T.now+=9000;const t0=T.now,q=Sign.quick;let at=0;Sign.quick=function(t){q.call(this,t);if(!at&&this.now)at=t};MV[k](o);const now=document.querySelector('.sgnow')?.innerText||'';Sign.live&&T.gone(3);Sign.quick=q;return [T.items(),at?at-t0:0,now]}; }
void 0;
"""
def page(b, w=390, hh=844, extra="", app=False, perm=True):
    c = b.new_context(viewport={"width": w, "height": hh}, is_mobile=True, has_touch=True, color_scheme=SCHEME, timezone_id="Asia/Dubai"); p = c.new_page(); p.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
    p.on("request", lambda r: sent.append(r.url) if not r.url.startswith(("blob:", "data:")) else None); p.route(lambda u: u.startswith("https://"), lambda r: r.abort())
    if app: p.add_init_script("window.HimmaAndroid = new Proxy({ isLocked: () => window.__locked === true, wakeStatus: () => '{}', micAllowed: () => true, canOverlay: () => true, batteryOk: () => true, crashReport: () => '', crashSeen: () => 0, smsState: () => 'off', version: () => '1' }, { get: (t, k) => t[k] || (() => {}) });")
    p.goto(f"{BASE}/index.html"); p.wait_for_timeout(400); p.click("[data-act=ob-demo]"); p.wait_for_timeout(400)
    p.evaluate("Pro.hide(); State.get().settings.nowCard = false; State.get().settings.liveVoice = false; State.save(); UI.go('services')"); p.evaluate(HANDS + extra); p.wait_for_timeout(150); return p
def live(p):   # the camera is on (Chromium's pretend camera)
    if not p.evaluate("Sign.isOpen()"): p.evaluate("Act['sg-open']()"); p.wait_for_timeout(250)
    if p.locator("#sign [data-act=sg-start]").count(): p.click("#sign [data-act=sg-start]")
    elif p.evaluate("Sign.view") != "live": p.evaluate("Sign.go('live')")
    p.wait_for_function("Sign.live && Sign.view === 'live'", timeout=8000); p.evaluate("T.now += 5000")
def sign(p, js):   # makes signs, waits for the answer
    live(p); p.evaluate(js); p.evaluate("Sign.live && T.gone(4)"); ok(p.evaluate("Sign.view") == "res", ("an answer", js)); return p.evaluate("T.items()")
def shot(p, name): p.screenshot(path=str(OUT / f"{SCHEME}-sg-{name}.png"))
def sticks(p): return p.evaluate("(() => { const W = innerWidth, bad = []; if (Sign.el.scrollWidth > W + 1) bad.push('page ' + Sign.el.scrollWidth); Sign.el.querySelectorAll('button,b,h1,h2,p,small,span,input').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > W + 1 || r.left < -1)) bad.push(e.className + ' ' + e.textContent.slice(0, 20)); if (e.matches('button') && r.width && (r.height < 47.5 || r.width < 47.5)) bad.push('small button ' + e.textContent.slice(0, 20)); if (r.width && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 11) bad.push('small text ' + e.textContent.slice(0, 20)); }); return bad; })()")
FIX = lambda f: "data:image/jpeg;base64," + base64.b64encode((ROOT / "test" / "fixtures" / f).read_bytes()).decode()
CAM = "window.fakeCam = src => { const c = document.createElement('canvas'); c.width = 480; c.height = 640; const g = c.getContext('2d'), i = new Image(); i.src = src; const d = () => { g.fillStyle = '#dfe9ee'; g.fillRect(0, 0, 480, 640); if (i.complete) g.drawImage(i, 0, 80, 480, 480); }; d(); setInterval(d, 60); navigator.mediaDevices.getUserMedia = async () => c.captureStream(15); };"
# === RUN
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=ARGS); p = page(b, extra=MV)
        # --- before the first camera picture: one short sentence, and nothing is loaded or opened before the tap
        ALL = "JSON.stringify(localStorage).replace(/\\\\/g, '') + JSON.stringify(sessionStorage) + JSON.stringify(State.get())"; ls0 = p.evaluate(ALL); n0 = len(sent); p.evaluate("window.asked = 0; { const g = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); navigator.mediaDevices.getUserMedia = async c => { asked++; window.want = c; const s = await g(c); (window.streams = window.streams || []).push(s); return s; }; } void 0")
        ok(p.evaluate("Sign.can() && !Sign.isOpen()"), "can"); p.evaluate("Act['sg-open']()"); p.wait_for_timeout(300); ok("The camera picture stays on this phone. I do not save it or send it." in p.inner_text("#sign") and p.evaluate("asked") == 0 and p.locator("#sign [data-act=open-ecard]").is_visible(), "told first"); shot(p, "start"); ok(len(sent) == n0, sent[n0:])
        live(p); ok(p.evaluate("asked === 1 && want.audio === false && want.video.facingMode.ideal === 'user' && Sign.mirror === true"), "front camera, no sound")
        # --- hints. The front picture is a mirror. Camera picture left = the person's right side, so the hand must go to the person's LEFT (also left on the screen)
        def hint(js, k): p.evaluate("Sign.reset(); Sign.live = true; T.now += 9000"); p.evaluate(js); ok(p.evaluate("T.hint()") == k, (js, k, p.evaluate("T.hint()")))
        F = "for (let i = 0; i < 12; i++) T.feed([T.hand('n5', %s)])"
        for o, k in (("{x:.06}", "left"), ("{x:.94}", "right"), ("{y:.05}", "down"), ("{y:.96}", "up"), ("{s:.8}", "back"), ("{s:.05}", "closer"), ("{}", "good")): hint(F % o, k)
        p.evaluate("Sign.reset(); Sign.live = true"); p.evaluate(F % "{x:.06}"); x = p.evaluate("(() => { const c = document.querySelector('.sgcam canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let s = 0, n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) { s += (i >> 2) % c.width; n++; } return s / n / c.width; })()"); ok(x < .3 and p.evaluate("getComputedStyle(document.querySelector('.sgmir')).transform") == "matrix(-1, 0, 0, 1, 0, 0)", ("the hand is drawn on the right side of the mirror, the arrow says left", x)); shot(p, "left")
        hint("for (let i = 0; i < 12; i++) T.feed([])", "none"); hint("for (let i = 0; i < 12; i++) T.feed([], 12)", "dark")
        p.evaluate("Sign.mirror = false"); hint(F % "{x:.06}", "right"); hint(F % "{x:.94}", "left"); p.evaluate("Sign.mirror = true")
        # --- calm: a hint that changes all the time is not shown and not said; at most one in 4 seconds; each one has its own vibration
        p.evaluate("Sign.reset(); Sign.live = true; T.now += 9000; said.length = 0; buzzed.length = 0; window.seen = []; for (let i = 0; i < 60; i++) { T.feed([T.hand('n5', { x: i % 6 < 3 ? .06 : .94 })]); seen.push(T.hint()); }"); ok(p.evaluate("said.length") == 0 and p.evaluate("new Set(seen).size") == 1, ("no jumping", p.evaluate("said")))
        p.evaluate("Sign.reset(); Sign.live = true; T.now += 9000; said.length = 0; const at = []; { const s = Speech.nice; Speech.nice = x => { at.push(T.now); s(x); }; for (let k = 0; k < 8; k++) for (let i = 0; i < 14; i++) T.feed([T.hand('n5', { x: k % 2 ? .06 : .94 })]); Speech.nice = s; } window.at = at; void 0"); at = p.evaluate("at"); ok(len(at) >= 2 and all(b2 - a >= 4000 for a, b2 in zip(at, at[1:])) and p.evaluate("said.every(x => /^Move a little to the (left|right)$/.test(x)) && buzzed.length > 2"), ("one spoken hint in 4 s", at))
        # --- 1.4 seconds still: not before, then an answer. A hand that only goes by gives nothing.
        live(p); p.evaluate("Sign.reset(); Sign.live = true; T.play('ok', 1.2)"); ok(p.evaluate("Sign.view === 'live' && document.querySelector('.sgring').classList.contains('on')"), "not before 1.4 s"); shot(p, "ring"); p.evaluate("T.play('ok', .6)"); ok(p.evaluate("Sign.view === 'res' && T.items()") == "ok", "after 1.4 s"); ok(p.evaluate("streams.every(s => s.getTracks().every(t => t.readyState === 'ended'))"), "the camera is off while the words are shown")
        live(p); p.evaluate("Sign.reset(); Sign.live = true; T.play('n5', .2); T.gone(5)"); ok(p.evaluate("Sign.view") == "live", "a hand that goes by")
        # --- every known sign: noise, turned, near and far, the other hand
        for s in ("thumb", "bad", "ok", "ily", "n1", "n2", "n3", "n4"):
            for o in ("{}", "{flip:1,rot:14,s:.13}", "{rot:-16,noise:.09,s:.24}"): r = sign(p, f"T.play('{s}', 1.2, {o})"); ok(r == s, (s, o, r))
        for o in ("{}", "{flip:1,rot:12}"): ok(sign(p, f"T.play('stop', 1.2, {o})") == "ask stop,n5", "Stop or 5: she asks"); ok(sign(p, f"T.wave(1.8, {o})") == "hello", "Hello")
        ok(sign(p, "for (let i = 0; i < 40; i++) T.feed([T.hand('n2', { x: .5 + (i % 2) * .008 })])") == "n2", "a hand that shakes a little")
        ok(sign(p, "for (let i = 0; i < 6; i++) { T.now += 260; T.feed([T.hand('n2')]); } for (let i = 0; i < 12 && Sign.live; i++) { T.now += 260; T.feed([T.hand('n2')]); }") == "n2", "a slow phone"); ok(sign(p, "for (let i = 0; i < 12 && Sign.live; i++) { T.now += 620; T.feed([T.hand('n2')]); }") == "n2", "a very slow phone: 1 or 2 pictures a second")
        # --- signs that move, and how fast the word stands on the screen: about 1 second from the START of the sign (made-up hands, 12 pictures a second)
        slow = {}
        for k in ("yes", "no", "bye", "please", "sorry", "thanks", "welcome", "ily"):
            for o in ("{}", "{noise:.03}", "{flip:1,noise:.08}", "{s:.14}", "{rot:-10,noise:.09,s:.24}" if k in ("yes", "no", "bye", "ily") else "{noise:.09}"):
                live(p); r = p.evaluate(f"fast('{k}', {o})"); ok(r[0] == k and 0 < r[1] <= 1500 and r[2], ("a sign that moves", k, o, r)); slow[k] = max(slow.get(k, 0), r[1])
        for k in ("ok", "thumb", "n2", "n4"): live(p); r = p.evaluate("k => { MV.h = () => T.play(k, 1.2); return fast('h'); }", k); ok(r[0] == k and 0 < r[1] <= 850, ("a held sign", k, r)); slow[k] = r[1]
        print("ms until the word is on the screen:", slow)
        live(p); p.evaluate("Sign.reset(); Sign.live = true; T.now += 9000; said.length = 0; MV.thanks()"); ok("Thank you." in p.inner_text(".sgnow") and not p.evaluate("said.some(x => /thank/i.test(x))"), "on the screen, not spoken"); p.wait_for_timeout(200); shot(p, "now")
        for js, r in (("MV.thanks(); MV.ily()", "thanks | ily"), ("MV.yes(); T.gone(.4); MV.thanks()", "yes | thanks"), ("MV.please(); T.gone(.4); MV.no()", "please | no"), ("T.wave(1.7); T.gone(.5); MV.bye()", "hello | bye"),
                      ("T.play('n5', .5); T.play('n5', .5, { move: u => ({ y: .5 + .6 * u }) })", "ask stop,n5"), ("T.play('n5', .5, { move: u => ({ y: 1.1 - .6 * u }) }); T.play('stop', .8)", "ask stop,n5"), ("T.play('n5', .3, { x: .3 }); T.play('n5', .8, { move: u => ({ x: .3 + .4 * u }) })", "ask stop,n5"), ("T.play('thumb', 1.2, { move: u => ({ y: .5 + .03 * Math.sin(u * 20) }) })", "thumb"), ("T.play(PF, 1.2, { move: u => ({ x: .4 + .2 * u }) })", "?")):
            live(p); p.evaluate("Sign.reset(); Sign.live = true; T.now += 9000"); x = sign(p, js); ok(x == r, (js, r, x))
        # --- the order, and words only after a yes
        ok(sign(p, "T.play('n1', .9); T.play('n2', .9); T.play('n3', .9)") == "n1 | n2 | n3" and p.evaluate("Sign.sentence()") == "1 2 3.", "numbers in order")
        p.evaluate("said.length = 0"); ok(sign(p, "T.wave(1.7); T.gone(.6); T.play('thumb', 1)") == "hello | thumb", "two signs"); p.evaluate("said.length = 0"); p.wait_for_timeout(300); ok("I think you said" in p.inner_text("#sign") and "Hello. Good." in p.inner_text("#sign") and p.evaluate("said.length") == 0, "not spoken without a yes"); shot(p, "said"); p.click("#sign [data-act=sg-yes]"); ok(p.evaluate("said") == ["Hello. Good."], p.evaluate("said"))
        ok(sign(p, "T.play('stop', 1.2)") == "ask stop,n5" and p.locator("#sign [data-act=sg-yes]").count() == 0, "asks first"); shot(p, "which"); p.click("#sign .sgpick button >> nth=0"); ok(p.evaluate("Sign.sentence()") == "Stop.", "Stop chosen")
        p.evaluate("said.length = 0"); p.click("#sign [data-act=sg-no]"); ok("Sorry. Can you sign it again?" in p.inner_text("#sign") and p.evaluate("said.length") == 0, "not right")
        # --- not sure: up to 3 guesses, never a made-up word
        p.evaluate("window.W3 = SgCore.pose([0,0,1,1,1])"); ok(sign(p, "T.play(PH, 1)") == "?", "not known"); x = p.inner_text("#sign"); ok("I am not sure. Can you sign it again?" in x and 1 <= p.locator("#sign .sgpick button").count() <= 3 and p.locator("#sign [data-act=sg-yes]").count() == 0, x); shot(p, "unsure"); ok(sign(p, "T.play(PF, 1)") == "?", "a closed hand is no word")
        # --- teach 3 times, then she knows it (also with the other hand, in a sentence); taught signs win
        p.click("#sign [data-act=sg-teach]"); p.click("#sign [data-act=sg-next]"); ok(p.evaluate("Sign.view") == "pick", "empty: stays"); p.click("#sign [data-act=sg-word][data-k=water]"); shot(p, "pick"); p.click("#sign [data-act=sg-next]"); p.wait_for_function("Sign.live && Sign.view === 'teach'"); ok("Hold up your hand" in p.inner_text("#sign"), "calm start")
        ok(p.evaluate("teach('Water', G.still(PH))").startswith("saved Water still=true"), "a still sign"); shot(p, "saved"); ok(p.evaluate("teach('Food', G.down(PL))").startswith("saved Food still=false"), "a sign that moves"); ok(p.evaluate("teach('Help', G.two('thumb', 'stop'))").startswith("saved Help still=true"), "two hands")
        for js, r in (("T.play(PH, 1)", "my Water"), ("T.play(PH, 1, { flip: 1, rot: 8 })", "my Water"), ("T.play(PL, .9, { move: u => ({ y: .3 + .32 * u }) })", "my Food"), ("T.play(PL, .5, { flip: 1, move: u => ({ y: .3 + .32 * u }) })", "my Food"), ("T.play('thumb', 1.2, { x: .28, two: 'stop', s: .16 })", "my Help"), ("T.wave(1.7); T.gone(.5); T.play(PH, 1)", "hello | my Water"), ("T.play(PH, .9); T.play(PL, .6, { y: .35 }); T.play(PL, .9, { move: u => ({ y: .35 + .3 * u }) }); T.play(PL, .5, { y: .65 }); T.play('thumb', .9)", "my Water | my Food | thumb"),
                      ("T.play(PL, 1)", "?"), ("T.play(PL, .9, { move: u => ({ y: .65 - .32 * u }) })", "?"), ("T.play(W3, 1)", "?"), ("T.play('n1', 1)", "n1"), ("T.play('ily', 1)", "ily")): x = sign(p, js); ok(x == r, (js, r, x))
        # --- too near an old sign, and 3 times not the same
        ok("near" in p.evaluate("teach('Pain', G.still(PH))") and 'This looks like "Water". Make it a little different?' in p.inner_text("#sign"), "near an old one"); shot(p, "near"); ok(p.evaluate("Sign.back() && Sign.view") == "pick" and p.evaluate("SignDB.all().then(l => l.length)") == 3, "not saved")
        ok("near" in p.evaluate("teach('Mother', G.still('thumb'))") and 'like "Good"' in p.inner_text("#sign"), "near a known one"); p.click("#sign [data-act=sg-keep]"); p.wait_for_function("Sign.view === 'saved'"); ok(sign(p, "T.play('thumb', 1)") == "my Mother", "the taught sign wins")
        p.evaluate("teach('Mix', { start: k => T.play(['n1', 'stop', 'ily'][k], .084), sign: () => {} })"); ok("were not the same" in p.inner_text("#sign") and p.evaluate("Sign.my.length") == 4, "not the same 3 times")
        # --- only numbers, only here
        raw = p.evaluate("SignDB.all().then(l => JSON.stringify(l))"); ok("data:" not in raw and len(raw) < 400000 and set(json.loads(raw)[0]) == {"id", "text", "still", "bl", "thr", "ex"}, "numbers only"); ls = p.evaluate(ALL); ok(not [w for w in ('himmapod-signs', '"thr"', '"hold"', 'still') if w in ls and w not in ls0], "nothing in the main storage"); ok(len(sent) == n0, ("no request", sent[n0:]))
        # --- the list, delete one, delete all
        p.evaluate("Sign.go('list')"); x = p.inner_text("#sign"); ok("Emirati signs can be different. You can teach me your own." in x and p.locator("#sign .sggrid svg").count() == 18 and p.locator("#sign .sgmine > div").count() == 4, "list"); shot(p, "list")
        p.evaluate("Sign.my[0].text = '<img src=x onerror=window.bad=1>'; Sign.draw()"); ok(p.evaluate("!window.bad && !document.querySelector('#sign img')"), "typed words are only words")
        p.click("#sign .sgmine [data-act=sg-del] >> nth=0"); p.wait_for_timeout(350); ok(p.evaluate("Sign.my.length") == 4, "asks first"); p.locator("#sheet button").last.click(); p.wait_for_timeout(500); ok(p.evaluate("SignDB.all().then(l => l.length)") == 3 and p.locator("#sign .sgmine > div").count() == 3, "one deleted"); p.click("#sign [data-act=sg-delall]"); p.wait_for_timeout(350); p.locator("#sheet button").last.click(); p.wait_for_timeout(500); ok(p.evaluate("SignDB.all().then(l => l.length)") == 0, "all deleted")
        # --- the camera goes off at once: close, hidden page, the other camera; Emergency; typing
        live(p); p.evaluate("Act['sg-flip']()"); p.wait_for_function("Sign.live"); ok(p.evaluate("want.video.facingMode.ideal") == "environment" and p.evaluate("streams.slice(0, -1).every(s => s.getTracks().every(t => t.readyState === 'ended')) && Sign.stream.active"), "the other camera")
        p.evaluate("Object.defineProperty(document, 'hidden', { get: () => window.hid === true, configurable: true }); hid = true; document.dispatchEvent(new Event('visibilitychange'))"); ok(p.evaluate("!Sign.stream && streams.every(s => s.getTracks().every(t => t.readyState === 'ended'))"), "hidden: off"); p.evaluate("hid = false; document.dispatchEvent(new Event('visibilitychange'))"); p.wait_for_function("Sign.live"); p.evaluate("Sign.front = true")
        p.click("#sign [data-act=open-ecard]"); ok(p.evaluate("(() => { const e = document.querySelector('#ecard'), r = document.elementFromPoint(innerWidth / 2, innerHeight / 2); return e.classList.contains('show') && e.contains(r); })()"), "the emergency card is on top"); p.evaluate("ECard.close()"); p.wait_for_timeout(150)
        p.evaluate("Sign.close()"); ok(p.evaluate("!Sign.isOpen() && !Sign.stream && streams.every(s => s.getTracks().every(t => t.readyState === 'ended')) && !document.body.classList.contains('board-open') && !Sign.el.innerHTML"), "closed: off")
        p.evaluate("Act['sg-open']()"); p.wait_for_function("Sign.live", timeout=6000); ok(p.evaluate("Sign.view") == "live", "the second time the tap opens the camera"); p.evaluate("Sign.close()"); p.evaluate("Act['sg-open'](); Sign.close()"); p.wait_for_timeout(500); ok(p.evaluate("!Sign.stream && streams.every(s => s.getTracks().every(t => t.readyState === 'ended'))"), "closed while it opens: off")
        # --- Back: one page, then closed
        p.evaluate("Act['sg-open']()"); p.wait_for_function("Sign.live"); p.evaluate("Act['sg-list']()"); p.wait_for_timeout(150)
        if p.evaluate("!!Overlays.add"): p.go_back(); p.wait_for_timeout(300); ok(p.evaluate("Sign.view") == "live", "browser Back: one page"); p.go_back(); p.wait_for_timeout(300); ok(p.evaluate("!Sign.isOpen()"), "browser Back: closed")
        else: print("Overlays.add is not in this copy: the browser's Back was not tested"); p.click("#sign [data-act=sg-back]"); ok(p.evaluate("Sign.view") == "live", "Back"); p.click("#sign [data-act=sg-back]"); ok(p.evaluate("!Sign.isOpen()"), "Back closes")
        p.evaluate("Act['sg-open']()"); p.wait_for_function("Sign.live"); p.click("#sign [data-act=sg-type]"); p.wait_for_timeout(500); ok(p.evaluate("!Sign.isOpen() && UI.tab === 'ask' && document.activeElement.id === 'askInput'"), "typing")
        # --- refused, no camera, files that do not come
        p.evaluate("window.real = navigator.mediaDevices.getUserMedia; navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('no', 'NotAllowedError'); }; Act['sg-open']()"); p.wait_for_timeout(400); ok("The camera is not allowed yet" in p.inner_text("#sign"), "refused"); shot(p, "off"); p.evaluate("navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('no', 'NotFoundError'); }; Act['sg-retry']()"); p.wait_for_timeout(300); ok("I cannot find a camera" in p.inner_text("#sign"), "no camera"); p.evaluate("navigator.mediaDevices.getUserMedia = real; void 0")
        p.route("**/vendor/hands/*.tflite", lambda r: r.fulfill(status=404, body="no")); p.evaluate("Sign.manual = false; Act['sg-retry']()"); p.wait_for_function("Sign.view === 'err'", timeout=30000); ok("I could not get the hand finder ready" in p.inner_text("#sign") and p.evaluate("!Sign.stream && window.Hands === undefined"), "files failed"); p.click("#sign [data-act=sg-back]"); ok(p.evaluate("!Sign.isOpen()"), "Back works"); p.context.close()
        # --- the Android app: locked = closed and it does not open; "Hands" of the hands-free talk is still ours
        p = page(b, app=True); live(p); ok(p.evaluate("Sign.live"), "app")
        if p.evaluate("!!Overlays.add"): ok(p.evaluate("HimmaNative.back()") is True and p.evaluate("!Sign.isOpen()"), "phone Back"); live(p); p.evaluate("window.Lock.set(true)"); p.wait_for_function("!Sign.isOpen() && !Sign.stream", timeout=2500); n += 1 
        else: p.evaluate("Sign.close(); window.Lock.set(true)")
        p.evaluate("Act['sg-open']()"); p.wait_for_timeout(200); ok(p.evaluate("!Sign.isOpen()"), "locked: does not open"); p.context.close()
        # --- 320 px with the biggest letters: nothing sticks out, buttons are big enough
        for size, con in ((3, ""), (3, "high")):
            p = page(b, 320, 568); p.evaluate(f"State.get().settings.textSize = {size}; State.get().settings.contrast = '{con}'; State.save(); UI.applySettings(); Act['sg-open']()"); p.wait_for_timeout(300); bad = {"start": sticks(p)}; live(p); p.evaluate(F % "{x:.06}"); bad["live"] = sticks(p); shot(p, f"small{con}"); sign(p, "Sign.reset(); Sign.live = true; T.wave(1.7); T.gone(.6); T.play('thumb', 1)"); bad["said"] = sticks(p); sign(p, "T.play('stop', 1)"); bad["which"] = sticks(p)
            p.evaluate("teach('Water', G.still(PH))"); bad["saved"] = sticks(p)
            for v in ("list", "pick"): p.evaluate(f"Sign.go('{v}')"); bad[v] = sticks(p)
            p.evaluate("Sign.fail('off')"); bad["off"] = sticks(p); ok(not any(bad.values()), bad); p.context.close()
        # --- the real hand finder, from our own files, on two drawings. It asks nobody else.
        p = page(b, extra=CAM + "Sign.manual = false; fakeCam('" + FIX("hand-a.jpg") + "'); window.LG = []; { const f = Sign.feed; Sign.feed = function (r, t) { LG.push([r.hands.length, r.hands[0]?.length, r.hands[0] ? SgCore.label(r.hands[0].map(q => [q.x * r.w, q.y * r.h, q.z * r.w])) : '']); return f.call(this, r, t); }; } window.OLD = window.Hands = { on: false, paint() { } }; void 0"); k = len(sent); p.evaluate("Act['sg-open']()"); p.click("#sign [data-act=sg-start]"); p.wait_for_function("Sign.live || Sign.view === 'err'", timeout=120000)
        ok(p.evaluate("Sign.view") == "live" and p.evaluate("window.Hands === OLD"), "ready, and our own Hands is back"); p.wait_for_function("Sign.view === 'res'", timeout=60000); ok(p.evaluate("LG.filter(x => x[1] === 21 && x[2] === 'open').length > 2") and p.evaluate("T.items()") in ("ask stop,n5",), ("real: an open hand", p.evaluate("LG.slice(-3)"), p.evaluate("T.items()")))
        p.evaluate("LG.length = 0; fakeCam('" + FIX("hand-b.jpg") + "'); Sign.go('live')"); p.wait_for_function("LG.length > 3", timeout=60000); ok(p.evaluate("LG.slice(-1)[0][1]") == 21, "real: the second drawing"); shot(p, "real"); own = [u for u in sent[k:]]; ok(own and all(u.startswith(BASE + "/vendor/hands/") for u in own) and not any("full" in u for u in own), own); ok(len(own) == 7, ("each file one time", own)); p.context.close(); b.close()
    ok(not errors, errors); print(f"sign_ui {SCHEME}: {n} checks passed")
finally: srv.kill()
