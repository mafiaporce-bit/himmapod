"""Pictures, large letters, spoken steps and returning to a child's activity, using only demo data."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
theme = sys.argv[1] if len(sys.argv) > 1 else 'light'
errors, requests = [], []
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    p = browser.new_page(viewport={"width": 390, "height": 844}, reduced_motion="reduce",
                         timezone_id="Asia/Dubai", color_scheme=theme)
    p.on('pageerror', lambda err: errors.append(str(err)))
    def offline(route):
        if route.request.url.startswith("file:"):
            return route.continue_()
        requests.append(route.request.url.split('?')[0])
        route.abort()
    p.route("**/*", offline)
    p.set_default_timeout(6500)
    p.clock.set_fixed_time("2026-12-26T08:00:00+04:00")
    p.goto((root / "index.html").as_uri())
    p.click('[data-act=ob-demo]')
    p.evaluate("State.get().settings.nowCard=false; Pro.hide(); UI.go('family')")
    p.evaluate("Pro.show(Sched.on(todayKey()).find(o=>!o.status))")
    p.evaluate("FS.open()")
    assert p.locator('#fsv .nowchip').is_visible(), 'a waiting reminder is reachable inside the dialog'
    p.evaluate("""() => {
        Pro.waiting=null; Pro.hide(); Pro.paintChip();
        const child = FS.newProfile('Sami', '6-8');
        FS.profiles.push(child); FS.setActive(child.id);
        FS.go('home');
    }""")
    requests.clear()
    p.click('#fsv .fsparents > summary')
    p.click('#fsv [data-act=fs-talk]')
    assert p.evaluate("Board.isOpen() && FS.el.inert")
    p.keyboard.press("Escape")
    p.wait_for_selector("#board", state="hidden")
    assert p.evaluate("!FS.el.inert && FS.isOpen() && FS.view==='home'")
    p.click("#fsv [data-act=fs-child]")
    read = p.locator('#fsv [data-act=fs-read]')
    p.evaluate("""() => {
        window.spoken = [];
        const fake = {
            cancel: () => {},
            getVoices: () => [{localService:false, lang:'en-GB'}],
            speak: u => window.spoken.push(u)
        };
        Object.defineProperty(window, 'speechSynthesis', {value:fake, configurable:true});
        window.SpeechSynthesisUtterance = class { constructor(text) { this.text=text; } };
    }""")
    read.click()
    assert p.locator('#fsv .fsnotice').is_visible() and not p.evaluate('spoken.length')
    p.evaluate("() => {speechSynthesis.getVoices=()=>[{localService:true,lang:'en-US'}]}")
    read.click()
    assert p.evaluate("spoken[0].text===document.querySelector('.fscv-card h1').textContent && spoken[0].voice.localService")
    assert p.evaluate("""() => {
        FS.cvDo('done'); FS.cvDo('done');
        return !FS.reading && FS.cv.i===1 && FS.cvRun().steps.length===1;
    }""")
    p.evaluate("FS.endChild()")
    assert p.evaluate("""() => FS_ACTS.length===12 && FS_ACTS.every(a =>
        FS_PLAY[a.id].length===6 && FS_PLAY[a.id].every(row =>
          row.split('|').length===4 && row.split('|').every(label=>label.trim())))""")
    # The picture and instruction both change. Previewing all 48 steps must not log a trial.
    result = p.evaluate("""() => {
        const failures = [];
        for (const act of FS_ACTS) {
            const art = new Set();
            FS.go('act',act.id); FS.startPlay(act.id);
            for (let i=0;i<4;i++) {
                FS.cv.i=i; FS.render();
                const pic=FS.el.querySelector('.fscv-card .paper-art');
                if (!pic || pic.classList.contains('pa-alt') ||
                    FS.el.querySelector('.fscv-card h1').textContent !== FS_PLAY[act.id][0].split('|')[i]) {
                    failures.push(act.id+' step '+i);
                } else art.add(pic.outerHTML);
            }
            if (art.size!==4) failures.push(act.id+' pictures');
            FS.endChild();
        }
        return failures;
    }""")
    assert not result, result
    assert p.evaluate("FS.cur().acts.length===0")
    for width, lang in [(320,'en'),(320,'ar'),(320,'ur'),(320,'ml'),(390,'hi'),(390,'tl'),(768,'ar'),(1440,'en')]:
        p.set_viewport_size({"width":width, "height":740 if width<390 else 900})
        p.evaluate("""lang => {
            Object.assign(State.get().settings,{lang,textSize:3,contrast:true});
            UI.applySettings(); UI.go('family'); FS.go('home')
        }""", lang)
        assert p.evaluate("document.documentElement.dir") == ('rtl' if lang in ('ar','ur') else 'ltr')
        def fits(sel):
            problem = p.locator(sel).evaluate("""el => {
                const boxes = [el,...el.querySelectorAll('button,h1')];
                return boxes.filter(x=>x.clientWidth && (x.scrollWidth>x.clientWidth+2 ||
                    x.getBoundingClientRect().left < -1 || x.getBoundingClientRect().right>innerWidth+1))
                    .map(x=>[x.className,x.scrollWidth,x.clientWidth,x.textContent.slice(0,22)]);
            }""")
            assert not problem, (lang,width,sel,problem)
        fits('#fsv')
        p.click('#fsv .fsparents > summary')
        fits('#fsv')
        p.click('#fsv [data-act=fs-talk]')
        fits('#board')
        p.click('[data-act=board-cat][data-c=feel]')
        fits('#board')
        p.click('[data-act=board-close]')
        p.evaluate("FS.go('acts')")
        fits('#fsv')
        p.evaluate("FS.go('act','cups'); FS.startPlay('cups')")
        fits('#fsv')
        assert p.inner_text('.fscv-card h1') == p.evaluate("fsLocal(FS_PLAY.cups).split('|')[0]")
        p.evaluate("FS.endChild()")
    assert not errors and not requests, (errors,requests)
    browser.close()
    print("PASS",theme,"48 play steps, privacy, reminders, returning from the board, large text and contrast across 6 languages")
