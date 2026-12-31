#!/usr/bin/env python3
"""Family Support, on a narrow Android-size screen (360 px), with made-up test data only:
flag off = nothing changes -> flag on -> two children -> edit the morning routine (rename, add, reorder, timer)
-> Child View (done, skip, break, back one step, finish) -> a note and a mood check-in (edit, filter, delete)
-> an activity (timer, "we tried it") -> sensory and a goal -> records do not mix between children
-> report for one child: identifying details off by default, preview, PDF (text checked) -> delete that child.
Also: nothing goes over the network, nothing goes into Himmapod's main storage, it works offline after loading,
Back and Escape, keyboard focus stays inside, Arabic right-to-left (screen and PDF), and the other tabs still work.
Then, from the tester's list: M04 a corrected routine step saves, C09 an out-of-date preview cannot be printed,
C08 drafts never cross children or survive a delete, and FS.hasData() / FS.wipeSilent() for "Delete everything"."""
import subprocess, sys, time, pathlib, json, re
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = sys.argv[1] if len(sys.argv) > 1 else "light"; PORT = 8799
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1", "-d", str(ROOT)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
errors = []; requests = []
SAMI, NOTE, MOOD_NOTE, GOAL_NOTE, LIKE = "Sami", "Covered ears when the blender started", "Quiet after the park", "Pointed to the break card twice", "Soft music in the car"

def shot(p, name, full=False): p.screenshot(path=str(OUT / f"{SCHEME}-fs-{name}.png"), full_page=full)
def idb(p): return p.evaluate("""() => new Promise(res => { const r = indexedDB.open('himmapod-family-support'); r.onsuccess = () => { const tx = r.result.transaction('profiles'); const q = tx.objectStore('profiles').getAll(); q.onsuccess = () => { res(q.result); r.result.close(); }; }; })""")
def click(p, sel, wait=250): p.click(sel); p.wait_for_timeout(wait)
def parent_tools(p):
    if p.locator("#fsv .fsparents:not([open])").count():
        click(p, "#fsv .fsparents > summary")
def foot(p, label): p.click(f"#sheetFoot .btn:has-text('{label}')"); p.wait_for_timeout(350)
def pdf_text(p, name):
    path = OUT / f"{SCHEME}-fs-{name}.pdf"; p.emulate_media(media="print"); p.pdf(path=str(path), format="A4", print_background=True); p.emulate_media(media="screen")
    return subprocess.run(["pdftotext", "-layout", str(path), "-"], capture_output=True, text=True).stdout
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={"width": 360, "height": 780}, device_scale_factor=2, is_mobile=True, has_touch=True, color_scheme=SCHEME, timezone_id="Asia/Dubai"); p = ctx.new_page()
        p.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" and "Failed to load resource" not in m.text else None)
        p.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        p.route(lambda u: u.startswith("https://"), lambda r: r.abort())
        p.route("**/api/**", lambda r: r.fulfill(status=503, body="{}"))
        # ---- switched off with ?fs=0: Himmapod shows no entry
        p.goto(f"http://127.0.0.1:{PORT}/index.html?fs=0"); p.wait_for_timeout(600); p.click("[data-act=ob-demo]"); p.wait_for_timeout(500)
        p.evaluate("UI.go('family')"); p.wait_for_timeout(300); assert p.locator("[data-act=fs-open]").count() == 0, "hidden without the flag"
        # ---- flag on
        p.goto(f"http://127.0.0.1:{PORT}/index.html?fs=1"); p.wait_for_timeout(800); p.evaluate("UI.go('today')"); p.wait_for_timeout(300)
        p.evaluate("UI.go('family')"); p.wait_for_timeout(300); assert p.locator("#s-family [data-act=fs-open]").count() == 1; shot(p, "00-entry")
        p.on("request", lambda r: requests.append(r.url))   # from here on, everything that leaves the page is recorded
        click(p, "#s-family [data-act=fs-open]", 500); assert p.locator("#fsv.show").count() == 1 and "Learn and play" in p.inner_text("#fsv h1") and p.locator("#fsv .fsages button").count() == 6 and idb(p) == [], "opens without a child, and nothing is saved"
        parent_tools(p); click(p, "#fsv [data-act=fs-go][data-v=profiles]", 300); assert "No child added yet" in p.inner_text("#fsv")
        # ---- two children
        click(p, "#fsv [data-act=fs-prof-edit]", 400); p.fill("#fsNick", SAMI); click(p, "#fsAge [data-v='6-8']", 100); foot(p, "Save"); p.wait_for_timeout(300)
        assert "Age: 6 to 8" in p.inner_text("#fsv .fsagebtn") and "For: Sami" in p.inner_text("#fsv .fswho"); shot(p, "01-home"); parent_tools(p); assert "Today's routine" in p.inner_text("#fsv")
        click(p, "#fsv [data-act=fs-talk]"); assert p.locator("#board.show").is_visible()
        p.keyboard.press("Escape"); p.wait_for_timeout(300)
        assert p.locator("#fsv.show").is_visible() and not p.evaluate("FS.el.inert")
        assert "For: Sami" in p.inner_text("#fsv .fswho")
        click(p, "#fsv .fswho", 300); click(p, "#fsv [data-act=fs-prof-edit]:has-text('Add a child')", 400); click(p, "#fsAge [data-v='3-5']", 100); foot(p, "Save"); p.wait_for_timeout(300)
        assert "For: Child 2" in p.inner_text("#fsv .fswho"), "a child without a nickname is 'Child 2'"
        click(p, "#fsv .fswho", 300); assert p.locator("#fsv .fsprof").count() == 2; shot(p, "02-children")
        click(p, f"#fsv .fspick:has-text('{SAMI}')", 400); assert "For: Sami" in p.inner_text("#fsv .fswho")
        # ---- edit the morning routine: rename, add, reorder, timer
        click(p, "#fsv [data-act=fs-go][data-v=routines]", 300); click(p, "#fsv .fsroutine:has-text('School morning') [data-act=fs-go]", 400)
        p.fill("#fsSN0", "Wake up slowly"); click(p, "#fsAddStep", 300); n = p.locator("#fsv .fsstep").count(); assert n == 8
        p.fill(f"#fsSN{n-1}", "Hug goodbye"); p.select_option(f"#fsSI{n-1}", "⭐"); p.fill(f"#fsST{n-1}", "2")
        click(p, f".fsstep[data-i='{n-1}'] [data-sact=up]", 300); assert p.input_value(f"#fsSN{n-2}") == "Hug goodbye", "moved up"
        assert p.evaluate("document.activeElement && document.activeElement.dataset.sact") == "up", "focus follows the moved step"
        shot(p, "03-edit"); click(p, "#fsRSave", 400)
        st = next(x for x in idb(p) if x["nick"] == SAMI); r = next(x for x in st["routines"] if x["key"] == "morning")
        assert [s["name"] for s in r["steps"]][0] == "Wake up slowly" and r["steps"][-2]["name"] == "Hug goodbye" and r["steps"][-2]["mins"] == 2 and len(r["steps"]) == 8
        # ---- Child View: done, skip, break, back one step, finish
        rid = r["id"]; p.evaluate(f"FS.startChild('{rid}')"); p.wait_for_timeout(300)
        assert "now" in p.inner_text("#fsv .fscv-card").lower() and "Wake up slowly" in p.inner_text("#fsv .fscv-card") and "Next" in p.inner_text("#fsv .fscv-next"); shot(p, "04-child")
        click(p, "#fsv [data-do=done]", 365); click(p, "#fsv [data-do=skip]", 365); click(p, "#fsv [data-do=break]")
        assert "Break time" in p.inner_text("#fsv"); shot(p, "05-break"); click(p, "#fsv [data-do=ready]")
        assert "Step 3 of 8" in p.inner_text("#fsv .fscv-top"); click(p, "#fsv [data-do=prev]"); assert "Step 2 of 8" in p.inner_text("#fsv .fscv-top")
        click(p, "#fsv [data-do=skip]", 365)
        for _ in range(4): click(p, "#fsv [data-do=done]", 365)
        assert "Hug goodbye" in p.inner_text("#fsv .fscv-card") and "2:00" in p.inner_text("#fsv .fscv-timer"); click(p, "#fsv [data-do=timer]", 1300)
        assert p.inner_text("#fsTime") in ("1:59", "1:58"), p.inner_text("#fsTime"); click(p, "#fsv [data-do=timer]")
        click(p, "#fsv [data-do=done]", 365); click(p, "#fsv [data-do=done]", 365); assert "All done for now!" in p.inner_text("#fsv") and "⭐" in p.inner_text("#fsv"); shot(p, "06-finish")
        st = next(x for x in idb(p) if x["nick"] == SAMI); run = st["runs"][-1]
        assert [s["s"] for s in run["steps"]] == ["done", "skip", "done", "done", "done", "done", "done", "done", "done"][:len(run["steps"])] and run["breaks"] == 1 and run["finished"], run
        assert sum(1 for s in run["steps"] if s["s"] == "skip") == 1, "the step skipped, then gone back to, counts once"
        click(p, "#fsv [data-act=fs-child-exit]:not(.fsexit)", 300); assert p.evaluate("FS.view") == "home"; parent_tools(p); assert "Today's routine" in p.inner_text("#fsv")
        assert "Used today" in p.inner_text("#fsv") if p.evaluate("FS.view") == "routines" else True
        # ---- a note and a mood check-in (edit, filter, delete)
        parent_tools(p); click(p, "#fsv [data-act=fs-note-new]", 400); foot(p, "Save"); assert p.locator("#sheet.show").count() == 1, "needs one answer"
        p.fill("#fsN_before", "Making a smoothie in the kitchen"); p.fill("#fsN_noticed", NOTE); p.fill("#fsN_helped", "Headphones and a hug"); foot(p, "Save"); p.wait_for_timeout(300)
        assert NOTE in p.inner_text("#fsv") and "What helped?" in p.inner_text("#fsv"); click(p, "#fsv [data-act=fs-mood-new]", 400)
        click(p, ".fsmood[data-v=tired]", 100); p.fill("#fsMNote", MOOD_NOTE); foot(p, "Save"); p.wait_for_timeout(300); shot(p, "07-notes", True)
        click(p, "#fsv [data-act=fs-note-edit]", 400); p.fill("#fsN_after", "Went back to the kitchen later"); foot(p, "Save"); p.wait_for_timeout(300); assert "Went back to the kitchen later" in p.inner_text("#fsv")
        p.fill("#fsFrom", "2020-01-01"); p.dispatch_event("#fsFrom", "change"); p.fill("#fsTo", "2020-01-31"); p.dispatch_event("#fsTo", "change"); p.wait_for_timeout(200)
        assert "No notes in these dates" in p.inner_text("#fsv"); p.evaluate("FS.from=''; FS.to=''; FS.render()"); p.wait_for_timeout(200)
        click(p, "#fsv [data-act=fs-mood-edit]", 400); p.click("#sheetFoot .btn.danger"); p.wait_for_timeout(450); foot(p, "Delete"); p.wait_for_timeout(300)
        assert MOOD_NOTE not in p.inner_text("#fsv") and NOTE in p.inner_text("#fsv")
        click(p, "#fsv [data-act=fs-mood-new]", 400); click(p, ".fsmood[data-v=calm]", 100); foot(p, "Save")
        # ---- an activity
        click(p, "#fsv [data-act=fs-back]", 300); click(p, "#fsv .fsrows [data-v=acts]", 300); assert p.locator("#fsv .fsact").count() == 12
        click(p, "#fsv [data-act=fs-cat][data-v=daily]", 200); assert p.locator("#fsv .fsact").count() == 2 and p.evaluate("document.activeElement.dataset.v") == "daily"
        click(p, "#fsv .fsact:has-text('Sock sorting')", 300); assert "Simpler version" in p.inner_text("#fsv") and "You need" in p.inner_text("#fsv"); shot(p, "08-activity", True)
        click(p, "#fsv [data-act=fs-play]"); assert p.locator(".fscv-card .paper-art").is_visible()
        click(p, "#fsv [data-do=done]", 400); click(p, "#fsv [data-do=break]", 400)
        assert "Break time" in p.inner_text("#fsv")
        click(p, "#fsv [data-do=ready]", 400); assert "Step 2 of 4" in p.inner_text("#fsv")
        click(p, "#fsv .fsexit"); assert not p.evaluate("FS.cur().acts.length")
        click(p, "#fsv [data-act=fs-act-timer]", 1200); assert p.inner_text("#fsTime") in ("9:59", "9:58"); click(p, "#fsv [data-act=fs-act-timer]")
        click(p, "#fsv [data-act=fs-act-tried]", 400); p.fill("#fsTNote", "Matched by colour"); foot(p, "Save"); p.wait_for_timeout(300); assert "Matched by colour" in p.inner_text("#fsv .fslog")
        click(p, "#fsv [data-act=fs-cat][data-v='']", 200); click(p, "#fsv .fsact:has-text('Pouring station')", 300); assert "Stay close" in p.inner_text("#fsv"); click(p, "#fsv [data-act=fs-act-skip]", 300); assert p.locator("#fsv .fsact").count() >= 2
        # ---- sensory and a goal
        click(p, "#fsv [data-act=fs-back]", 300); parent_tools(p); click(p, "#fsv [data-act=fs-go][data-v=sensory]", 300)
        p.click("#fsv .fssense:has-text('Sound') summary"); p.fill("#fsS_sound_likes", LIKE + "\nThe sound of rain"); p.fill("#fsS_sound_avoids", "Hand dryers"); p.fill("#fsHelps", "A quiet corner after school"); click(p, "#fsSensSave", 300)
        click(p, "#fsv [data-act=fs-goal-edit]:has-text('Add a goal')", 400); click(p, "#fsGEx .chip:has-text('Asks for a break')", 100); foot(p, "Save"); p.wait_for_timeout(300)
        click(p, "#fsv [data-act=fs-goal-log]", 400); p.fill("#fsGNote", GOAL_NOTE); foot(p, "Save"); p.wait_for_timeout(300); assert GOAL_NOTE in p.inner_text("#fsv"); shot(p, "09-sensory", True)
        st = next(x for x in idb(p) if x["nick"] == SAMI); assert st["sensory"]["sound"]["likes"] == [LIKE, "The sound of rain"] and st["goals"][0]["log"][0]["note"] == GOAL_NOTE
        # ---- records do not mix: Child 2 has none of Sami's
        click(p, "#fsv .fswho", 300); click(p, "#fsv .fspick:has-text('Child 2')", 400)
        parent_tools(p); click(p, "#fsv [data-act=fs-go][data-v=notes]", 300); assert NOTE not in p.inner_text("#fsv") and "No notes in these dates" in p.inner_text("#fsv")
        click(p, "#fsv [data-act=fs-back]", 300); parent_tools(p); assert "steps" in p.inner_text("#fsv .fstoday") and "done today" not in p.inner_text("#fsv .fstoday")
        c2 = next(x for x in idb(p) if not x["nick"]); assert not c2["notes"] and not c2["runs"] and not c2["acts"] and not c2["goals"] and c2["sensory"] == {}
        # ---- report for Sami only: identifying details off by default
        click(p, "#fsv .fswho", 300); click(p, f"#fsv .fspick:has-text('{SAMI}')", 400); parent_tools(p); click(p, "#fsv .fsquick [data-v=report]", 300)
        assert p.get_attribute("#fsRName", "aria-checked") == "false" and p.get_attribute("#fsRAge", "aria-checked") == "false"
        p.fill("#fsRQ", "How can we make mornings calmer?"); click(p, "#fsRPrev", 400); rep = p.inner_text("#fsReport")
        assert "not a clinical assessment" in rep and NOTE in rep and LIKE in rep and GOAL_NOTE in rep and "Sock sorting" in rep and "How can we make mornings calmer?" in rep, rep
        assert SAMI not in rep and "6 to 8" not in rep, "no name or age by default"
        assert "Used 1 times" in rep and "Hug goodbye: done 1, skipped 0" in rep and "skipped 1" in rep, rep
        shot(p, "10-report", True)
        click(p, "#fsRName", 300); click(p, "#fsRPrev", 300); assert "Child: Sami" in p.inner_text("#fsReport"); click(p, "#fsRName", 300)
        for part in ["moods", "sensory", "acts", "routines"]: p.click(f"#fsv [data-part={part}]"); p.wait_for_timeout(150)
        click(p, "#fsRPrev", 300); rep = p.inner_text("#fsReport"); assert NOTE in rep and LIKE not in rep and "Sock sorting" not in rep and SAMI not in rep
        p.evaluate("document.body.classList.add('fs-print')"); txt = pdf_text(p, "report")
        assert "Notes from home for an appointment" in txt and "not a clinical assessment" in txt and NOTE in txt and GOAL_NOTE in txt, txt
        for leak in [SAMI, LIKE, "Sock sorting", "Today's routine", "Learn and play is saved only", "Show the nickname", "Omar", "Mariam"]: assert leak not in txt, f"in the PDF: {leak}"
        p.evaluate("document.body.classList.remove('fs-print')")
        # ---- nothing left the page, nothing in Himmapod's main storage
        bad = [u for u in requests if not u.startswith(f"http://127.0.0.1:{PORT}/index.html")]; assert not bad, bad
        main = p.evaluate("localStorage.getItem('himma.v1')") or ""; assert NOTE not in main and LIKE not in main and SAMI not in main and GOAL_NOTE not in main
        assert NOTE not in p.evaluate("JSON.stringify(Agent.context('full'))")
        # ---- offline after loading: still works
        ctx.set_offline(True); click(p, "#fsv [data-act=fs-back]", 300); parent_tools(p); click(p, "#fsv [data-act=fs-note-new]", 400); p.fill("#fsN_noticed", "Offline note"); foot(p, "Save"); p.wait_for_timeout(300)
        assert "Offline note" in p.inner_text("#fsv"); ctx.set_offline(False)
        # ---- delete Sami: only Child 2 remains, Sami's records are gone
        click(p, "#fsv .fswho", 300); click(p, "#fsv .fsprof:has-text('Sami') [data-act=fs-prof-edit]", 400); click(p, "#fsDelChild", 500)
        assert "Delete Sami?" in p.inner_text("#sheetTitle"); shot(p, "11-delete"); foot(p, "Delete"); p.wait_for_timeout(300)
        rows = idb(p); assert len(rows) == 1 and not rows[0]["nick"] and NOTE not in json.dumps(rows) and "Offline note" not in json.dumps(rows)
        assert p.locator("#fsv .fsprof").count() == 1
        # ---- on Today: the routine card opens Child View and comes back to Today
        p.evaluate("FS.close(); UI.go('family')"); p.wait_for_timeout(400); card = p.inner_text("#s-family [data-act=fs-open]")
        assert "Learn and play" in card, card; p.wait_for_timeout(1500); shot(p, "11b-today")
        p.evaluate("Act['fs-today-child']({ dataset: { id: FS.cur().routines[0].id } })"); p.wait_for_timeout(700); assert p.locator("#fsv.child").count() == 1
        click(p, "#fsv [data-do=done]", 365); click(p, "#fsv .fsexit", 400); assert p.locator("#fsv.show").count() == 0
        click(p, "#s-family [data-act=fs-open]", 500); assert p.locator("#fsv.show").count() == 1
        assert not p.locator("#fsv .fswho").count(), "one child without a name: no name on the page"; parent_tools(p); click(p, "#fsv [data-act=fs-go][data-v=profiles]", 300)
        # ---- keyboard: focus stays inside, Escape goes back; browser Back closes it; other tabs work
        click(p, "#fsv .fspick", 400); click(p, "#fsv [data-act=fs-go][data-v=routines]", 300)
        for _ in range(25): p.keyboard.press("Tab")
        assert p.evaluate("!!document.activeElement.closest('#fsv')"), "Tab stays in Family Support"
        p.keyboard.press("Escape"); p.wait_for_timeout(250); assert p.evaluate("FS.view") == "home", "Escape: up one screen"
        p.go_back(); p.wait_for_timeout(400); assert p.locator("#fsv.show").count() == 0, "Back closes it from the dashboard"
        for tab in ["today", "ask", "benefits", "places", "family"]: p.evaluate(f"UI.go('{tab}')"); p.wait_for_timeout(250); assert p.locator(f"#s-{tab}.show, #s-{tab}.active, #s-{tab}:not([hidden])").count() >= 1
        assert p.locator("#s-services [data-act=fs-open]").count() == 0, "on Family only"
        # ---- Arabic, right to left, screen and PDF
        p.evaluate("State.get().settings.lang='ar'; UI.applySettings(); UI.go('family')"); p.wait_for_timeout(300); click(p, "#s-family [data-act=fs-open]", 500)
        assert p.get_attribute("#fsv", "dir") == "rtl" and "دعم الأسرة" in p.inner_text("#fsv h1"); shot(p, "12-ar-home")
        rid2 = p.evaluate("FS.cur().routines[0].id"); p.evaluate(f"FS.startChild('{rid2}')"); p.wait_for_timeout(300); assert "الآن" in p.inner_text("#fsv") and "الاستيقاظ" in p.inner_text("#fsv .fscv-card"), "unchanged starting steps follow the app language"; shot(p, "13-ar-child")
        click(p, "#fsv .fsexit", 300); parent_tools(p); click(p, "#fsv .fsquick [data-v=report]", 300); p.evaluate("FS.rep = null; FS.render()"); click(p, "#fsRPrev", 400); shot(p, "14-ar-report", True)
        p.evaluate("document.body.classList.add('fs-print')"); txt = pdf_text(p, "report-ar"); assert "ليست تقييماً سريرياً" in txt or "تقييم" in txt, txt[:400]
        # ==== the tester's list, with a new made-up family
        Q = "Private question about Omar only"
        def page(ctx, init=None):
            q = ctx.new_page(); q.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" and "Failed to load resource" not in m.text else None); q.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
            q.route(lambda u: u.startswith("https://"), lambda r: r.abort()); q.route("**/api/**", lambda r: r.fulfill(status=503, body="{}"))
            q.add_init_script("window.__n = 0; window.print = () => { window.__n++; window.__txt = document.body.classList.contains('fs-print') ? document.querySelector('#fsReport').innerText : 'NOT THE REPORT'; window.dispatchEvent(new Event('afterprint')); };" + (init or ""))
            q.goto(f"http://127.0.0.1:{PORT}/index.html?fs=1"); q.wait_for_timeout(600); return q
        opts = dict(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, color_scheme=SCHEME, timezone_id="Asia/Dubai")
        ctx = b.new_context(**opts); p = page(ctx)
        # ---- hasData only looks: it does not make the database; wiping nothing is fine
        dbs = "indexedDB.databases().then(l => l.some(d => d.name === 'himmapod-family-support'))"
        assert p.evaluate("FS.loaded") is False and p.evaluate(dbs) is False, "nothing yet on a new phone"
        assert p.evaluate("FS.hasData()") is False and p.evaluate(dbs) is False, "hasData made no database"
        assert p.evaluate("FS.wipeSilent()") is True and p.evaluate("FS.hasData()") is False
        click(p, "[data-act=ob-demo]", 500); p.evaluate("FS.open()"); p.wait_for_timeout(400)
        def add(nick):
            p.evaluate("FS.go('profiles')"); p.wait_for_timeout(100); click(p, "#fsv [data-act=fs-prof-edit]:has-text('Add a child')", 400); p.fill("#fsNick", nick); foot(p, "Save"); p.wait_for_timeout(200)
        def go(v, arg=None): p.evaluate("([v, a]) => FS.go(v, a)", [v, arg]); p.wait_for_timeout(150)
        def pick(name): go("profiles"); click(p, f"#fsv .fspick:has-text('{name}')", 300)
        add("Omar demo"); assert p.evaluate("FS.hasData()") is True
        # ---- M04: after "Add at least one step" the step can be corrected, and nothing typed is lost
        go("routine-edit", "new"); p.fill("#fsRName", "School trip"); click(p, "#fsRSave"); assert "Add at least one step" in p.inner_text("#toast")
        assert p.evaluate("document.activeElement.id") == "fsSN0", "the empty step is ready to type in"
        p.fill("#fsSN0", "Take purple bag"); click(p, "#fsAddStep"); assert p.input_value("#fsSN0") == "Take purple bag", "Add a step keeps the text"
        click(p, "#fsRSave"); assert p.evaluate("FS.view") == "routines"
        r = next(x for x in idb(p)[0]["routines"] if x["name"] == "School trip"); assert [x["name"] for x in r["steps"]] == ["Take purple bag"], r
        # a failed save (no name) with an empty step in the middle, then move and remove: each text stays with its own step
        go("routine-edit", "new"); p.fill("#fsSN0", "One"); click(p, "#fsAddStep"); click(p, "#fsAddStep"); p.fill("#fsSN2", "Three"); p.fill("#fsST2", "3"); click(p, "#fsRSave")
        assert "Give it a name" in p.inner_text("#toast") and p.locator("#fsv .fsstep").count() == 3
        p.fill("#fsSN2", "Three fixed"); click(p, ".fsstep[data-i='2'] [data-sact=up]"); assert [p.input_value(f"#fsSN{i}") for i in range(3)] == ["One", "Three fixed", ""] and p.input_value("#fsST1") == "3"
        click(p, ".fsstep[data-i='0'] [data-sact=rm]"); p.fill("#fsRName", "Beach day"); click(p, "#fsRSave")
        r = next(x for x in idb(p)[0]["routines"] if x["name"] == "Beach day"); assert [(x["name"], x["mins"]) for x in r["steps"]] == [("Three fixed", 3)], r
        go("routine-edit", "new"); p.fill("#fsRName", "No steps"); click(p, ".fsstep[data-i='0'] [data-sact=rm]"); click(p, "#fsRSave"); assert p.evaluate("document.activeElement.id") == "fsAddStep"
        click(p, "#fsAddStep"); p.fill("#fsSN0", "Now one"); click(p, "#fsRSave"); assert p.evaluate("FS.cur().routines.some(r => r.name === 'No steps' && r.steps.length === 1)")
        # ---- C09: any change after Preview makes it out of date, and the old text cannot be printed
        STALE = "Tap Preview again"
        def fresh(): click(p, "#fsRPrev"); assert p.locator("#fsReport").count() == 1 and p.locator("#fsRPdf").count() == 1 and STALE not in p.inner_text("#fsRHelp")
        def stale(why):
            assert p.locator("#fsReport").count() == 0 and p.locator("#fsRPdf").count() == 0 and STALE in p.inner_text("#fsRHelp"), why
            n = p.evaluate("window.__n"); p.evaluate("FS.printReport()"); assert p.evaluate("window.__n") == n and not p.evaluate("document.body.classList.contains('fs-print')"), "nothing printed: " + why
        go("report"); assert STALE not in p.inner_text("#fsRHelp"); p.fill("#fsRQ", "Old question"); fresh()
        p.focus("#fsRQ"); p.keyboard.press("End"); p.keyboard.type(" two"); assert p.evaluate("document.activeElement.id") == "fsRQ" and p.input_value("#fsRQ") == "Old question two", "the cursor stays in the box"; stale("question typed")
        shot(p, "15-stale", True); fresh(); click(p, "#fsRPdf"); assert p.evaluate("window.__n") == 1 and "Old question two" in p.evaluate("window.__txt")
        p.fill("#fsRQ", ""); stale("question cleared"); fresh(); click(p, "#fsRPdf"); assert "Old question" not in p.evaluate("window.__txt") and p.evaluate("window.__n") == 2
        p.fill("#fsRFrom", "2026-01-05"); p.dispatch_event("#fsRFrom", "change"); p.wait_for_timeout(150); stale("from"); fresh()
        p.fill("#fsRTo", p.evaluate("addDays(todayKey(), -1)")); p.dispatch_event("#fsRTo", "change"); p.wait_for_timeout(150); stale("to"); p.fill("#fsRTo", p.evaluate("todayKey()")); p.dispatch_event("#fsRTo", "change"); p.wait_for_timeout(150); fresh()
        for part in ["routines", "notes", "moods", "sensory", "goals", "acts", "questions"]: click(p, f"#fsv [data-part={part}]", 150); stale(part); click(p, f"#fsv [data-part={part}]", 150); fresh()
        for sw in ["#fsRName", "#fsRAge"]: click(p, sw, 150); stale(sw); fresh(); click(p, sw, 150); stale(sw); fresh()
        # a record changed after the preview: on another screen, and while the report is open
        go("home"); parent_tools(p); click(p, "#fsv [data-act=fs-note-new]", 400); p.fill("#fsN_noticed", "Note after the preview"); foot(p, "Save"); p.wait_for_timeout(200); go("report"); stale("a new note"); fresh(); assert "Note after the preview" in p.inner_text("#fsReport")
        p.evaluate("FS.cur().notes = []"); n = p.evaluate("window.__n"); click(p, "#fsRPdf"); assert p.evaluate("window.__n") == n; stale("a note deleted under the open report"); fresh(); assert "Note after the preview" not in p.inner_text("#fsReport")
        go("home"); go("report"); assert p.locator("#fsReport").count() == 1, "nothing changed: the preview stays"
        # ---- C08: what was typed for one child is never there for another
        def private():   # fills every draft and filter for the child on the screen
            go("routine-edit", "new"); p.fill("#fsRName", "Omar private routine"); p.fill("#fsSN0", "Omar private step"); click(p, "#fsAddStep")
            p.evaluate("FS.from = '2026-01-01'; FS.to = '2026-01-31'; FS.cat = 'daily'; FS.actTimer('socks')"); go("report")
            if p.get_attribute("#fsRName", "aria-checked") == "false": click(p, "#fsRName")
            p.fill("#fsRQ", Q); fresh(); p.evaluate("document.body.classList.add('fs-print')")
        def clean(why):
            assert p.evaluate("[FS.rep, FS.draft, FS.cv, FS.timer, FS.actLeft].every(x => x == null) && FS.from === '' && FS.to === '' && FS.cat === ''"), why
            assert not p.evaluate("document.body.classList.contains('fs-print')") and "Omar private" not in p.inner_html("#fsv") and Q not in p.inner_html("#fsv"), why
        def blank(why):
            go("report"); assert p.input_value("#fsRQ") == "" and p.get_attribute("#fsRName", "aria-checked") == "false" and p.locator("#fsReport").count() == 0 and p.input_value("#fsRFrom") != "2026-01-01", why
            go("routine-edit", "new"); assert p.input_value("#fsRName") == "" and p.input_value("#fsSN0") == "" and p.locator("#fsv .fsstep").count() == 1, why
        private(); add(""); clean("add a child"); blank("add a child"); assert "Child 2" in p.inner_text("#fsv .fswho")
        pick("Omar demo"); clean("switch"); private(); pick("Child 2"); clean("switch"); blank("switch"); shot(p, "16-child2-clean")
        pick("Omar demo"); go("report"); p.fill("#fsRQ", Q); pick("Omar demo"); go("report"); assert p.input_value("#fsRQ") == Q, "the same child tapped again keeps the draft"
        # deleting the child on the screen; deleting another one keeps the draft of this one
        go("profiles"); click(p, "#fsv .fsprof:has-text('Child 2') [data-act=fs-prof-edit]", 400); click(p, "#fsDelChild", 500); foot(p, "Delete"); go("report"); assert p.input_value("#fsRQ") == Q
        add("Mina demo"); pick("Omar demo"); private(); p.evaluate("window.__old = FS.cur()"); go("profiles"); click(p, "#fsv .fsprof:has-text('Omar demo') [data-act=fs-prof-edit]", 400); click(p, "#fsDelChild", 500)
        p.evaluate("FSDB.__del = FSDB.del; FSDB.del = () => Promise.reject(new Error('test')); 0"); foot(p, "Delete"); assert "Could not delete" in p.inner_text("#toast") and len(idb(p)) == 2 and p.locator("#fsv .fsprof").count() == 2, "a delete that failed says so"
        p.evaluate("FSDB.del = FSDB.__del; 0"); click(p, "#fsv .fsprof:has-text('Omar demo') [data-act=fs-prof-edit]", 400); click(p, "#fsDelChild", 500); foot(p, "Delete"); p.wait_for_timeout(200)
        clean("delete a child"); blank("delete a child"); p.evaluate("FS.save(window.__old)"); p.wait_for_timeout(150); assert [x["nick"] for x in idb(p)] == ["Mina demo"], "a late save does not bring a deleted child back"
        # wiping: when it fails it says so and keeps the records; then everything goes, without a reload
        private(); p.evaluate("FSDB.__w = FSDB.wipe; FSDB.wipe = () => Promise.reject(new Error('test')); 0"); assert p.evaluate("FS.wipeSilent()") is False and len(idb(p)) == 1 and p.evaluate("FS.cur().nick") == "Mina demo"
        p.evaluate("FS.wipeAll()"); p.wait_for_timeout(300); foot(p, "Delete"); assert "Could not delete" in p.inner_text("#toast"); p.evaluate("FSDB.wipe = FSDB.__w; 0")
        private(); go("profiles"); click(p, "#fsv [data-act=fs-wipe]", 400); foot(p, "Delete"); p.wait_for_timeout(200); assert "was deleted" in p.inner_text("#toast") and idb(p) == [] and p.evaluate("FS.hasData()") is False; clean("wipe")
        assert "No child added yet" in p.inner_text("#fsv"); add("Omar demo"); blank("a new child after wiping")
        # wipeSilent with Family Support open and closed, and before it was ever opened (after a reload): no question, no message
        private(); p.wait_for_timeout(3500); assert p.evaluate("FS.wipeSilent()") is True and p.locator("#sheet.show").count() == 0 and p.locator("#toast.show").count() == 0 and idb(p) == []; clean("wipeSilent")
        add("Omar demo"); private(); p.evaluate("FS.close()"); assert p.evaluate("FS.wipeSilent()") is True; clean("wipeSilent, closed"); assert idb(p) == [] and p.evaluate("FS.hasData()") is False
        p.evaluate("FS.open()"); p.wait_for_timeout(300); add("Omar demo"); p.reload(); p.wait_for_timeout(600); assert p.evaluate("FS.hasData()") is True and p.evaluate("FS.wipeSilent()") is True and idb(p) == [] and p.evaluate("FS.hasData()") is False
        # Arabic texts for the new messages
        for k in ["delFail", "repStale"]: assert p.evaluate("k => /[\u0600-\u06FF]/.test(FS_STR.ar[k]) && !!FS_STR.en[k]", k), k
        ctx.close()
        # ---- a browser without IndexedDB: hasData is false and nothing throws; children live in memory only
        ctx = b.new_context(**opts); p = page(ctx, "Object.defineProperty(window, 'indexedDB', { get: () => undefined });"); assert p.evaluate("FS.hasData()") is False
        click(p, "[data-act=ob-demo]", 500); p.evaluate("FS.open()"); p.wait_for_timeout(300); add("Omar demo"); assert p.evaluate("FS.profiles.length") == 1 and p.evaluate("FS.wipeSilent()") is True and p.evaluate("FS.profiles.length") == 0
        ctx.close()
        b.close()
finally:
    srv.terminate()
if errors: print("\n".join(errors)); sys.exit(1)
print("No console/page errors.")
