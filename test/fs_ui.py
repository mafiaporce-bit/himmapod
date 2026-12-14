#!/usr/bin/env python3
"""Family Support, on a narrow Android-size screen (360 px), with made-up test data only:
flag off = nothing changes -> flag on -> two children -> edit the morning routine (rename, add, reorder, timer)
-> Child View (done, skip, break, back one step, finish) -> a note and a mood check-in (edit, filter, delete)
-> an activity (timer, "we tried it") -> sensory and a goal -> records do not mix between children
-> report for one child: identifying details off by default, preview, PDF (text checked) -> delete that child.
Also: nothing goes over the network, nothing goes into Himmapod's main storage, it works offline after loading,
Back and Escape, keyboard focus stays inside, Arabic right-to-left (screen and PDF), and the other tabs still work."""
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
        p.goto(f"http://127.0.0.1:{PORT}/index.html?fs=1"); p.wait_for_timeout(800); p.evaluate("UI.go('family')"); p.wait_for_timeout(300)
        assert p.locator("#s-family [data-act=fs-open]").count() == 1; shot(p, "00-entry")
        p.on("request", lambda r: requests.append(r.url))   # from here on, everything that leaves the page is recorded
        click(p, "#s-family [data-act=fs-open]", 500); assert p.locator("#fsv.show").count() == 1 and "Children" in p.inner_text("#fsv h1")
        # ---- two children
        click(p, "#fsv [data-act=fs-prof-edit]", 400); p.fill("#fsNick", SAMI); click(p, "#fsAge [data-v='6-8']", 100); foot(p, "Save"); p.wait_for_timeout(300)
        assert "Today's routine" in p.inner_text("#fsv") and "For: Sami" in p.inner_text("#fsv .fswho"); shot(p, "01-home")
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
        assert "now" in p.inner_text("#fsv .fscv-card").lower() and "Wake up slowly" in p.inner_text("#fsv .fscv-card") and "Next:" in p.inner_text("#fsv .fscv-next"); shot(p, "04-child")
        click(p, "#fsv [data-do=done]"); click(p, "#fsv [data-do=skip]"); click(p, "#fsv [data-do=break]")
        assert "Break time" in p.inner_text("#fsv"); shot(p, "05-break"); click(p, "#fsv [data-do=ready]")
        assert "Step 3 of 8" in p.inner_text("#fsv .fscv-top"); click(p, "#fsv [data-do=prev]"); assert "Step 2 of 8" in p.inner_text("#fsv .fscv-top")
        click(p, "#fsv [data-do=skip]")
        for _ in range(4): click(p, "#fsv [data-do=done]", 150)
        assert "Hug goodbye" in p.inner_text("#fsv .fscv-card") and "2:00" in p.inner_text("#fsv .fscv-timer"); click(p, "#fsv [data-do=timer]", 1300)
        assert p.inner_text("#fsTime") in ("1:59", "1:58"), p.inner_text("#fsTime"); click(p, "#fsv [data-do=timer]")
        click(p, "#fsv [data-do=done]"); click(p, "#fsv [data-do=done]"); assert "All done for now!" in p.inner_text("#fsv") and "⭐" in p.inner_text("#fsv"); shot(p, "06-finish")
        st = next(x for x in idb(p) if x["nick"] == SAMI); run = st["runs"][-1]
        assert [s["s"] for s in run["steps"]] == ["done", "skip", "done", "done", "done", "done", "done", "done", "done"][:len(run["steps"])] and run["breaks"] == 1 and run["finished"], run
        assert sum(1 for s in run["steps"] if s["s"] == "skip") == 1, "the step skipped, then gone back to, counts once"
        click(p, "#fsv [data-act=fs-child-exit]:not(.fsexit)", 300); assert "Today's routine" in p.inner_text("#fsv")
        assert "Used today" in p.inner_text("#fsv") if p.evaluate("FS.view") == "routines" else True
        # ---- a note and a mood check-in (edit, filter, delete)
        click(p, "#fsv [data-act=fs-note-new]", 400); foot(p, "Save"); assert p.locator("#sheet.show").count() == 1, "needs one answer"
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
        click(p, "#fsv [data-act=fs-back]", 300); click(p, "#fsv .fsquick [data-v=acts]", 300); assert p.locator("#fsv .fsact").count() == 12
        click(p, "#fsv [data-act=fs-cat][data-v=daily]", 200); assert p.locator("#fsv .fsact").count() == 2 and p.evaluate("document.activeElement.dataset.v") == "daily"
        click(p, "#fsv .fsact:has-text('Sock sorting')", 300); assert "Simpler version" in p.inner_text("#fsv") and "You need" in p.inner_text("#fsv"); shot(p, "08-activity", True)
        click(p, "#fsv [data-act=fs-act-timer]", 1200); assert p.inner_text("#fsTime") in ("9:59", "9:58"); click(p, "#fsv [data-act=fs-act-timer]")
        click(p, "#fsv [data-act=fs-act-tried]", 400); p.fill("#fsTNote", "Matched by colour"); foot(p, "Save"); p.wait_for_timeout(300); assert "Matched by colour" in p.inner_text("#fsv .fslog")
        click(p, "#fsv [data-act=fs-cat][data-v='']", 200); click(p, "#fsv .fsact:has-text('Pouring station')", 300); assert "Stay close" in p.inner_text("#fsv"); click(p, "#fsv [data-act=fs-act-skip]", 300); assert p.locator("#fsv .fsact").count() >= 2
        # ---- sensory and a goal
        click(p, "#fsv [data-act=fs-back]", 300); click(p, "#fsv [data-act=fs-go][data-v=sensory]", 300)
        p.click("#fsv .fssense:has-text('Sound') summary"); p.fill("#fsS_sound_likes", LIKE + "\nThe sound of rain"); p.fill("#fsS_sound_avoids", "Hand dryers"); p.fill("#fsHelps", "A quiet corner after school"); click(p, "#fsSensSave", 300)
        click(p, "#fsv [data-act=fs-goal-edit]:has-text('Add a goal')", 400); click(p, "#fsGEx .chip:has-text('Asks for a break')", 100); foot(p, "Save"); p.wait_for_timeout(300)
        click(p, "#fsv [data-act=fs-goal-log]", 400); p.fill("#fsGNote", GOAL_NOTE); foot(p, "Save"); p.wait_for_timeout(300); assert GOAL_NOTE in p.inner_text("#fsv"); shot(p, "09-sensory", True)
        st = next(x for x in idb(p) if x["nick"] == SAMI); assert st["sensory"]["sound"]["likes"] == [LIKE, "The sound of rain"] and st["goals"][0]["log"][0]["note"] == GOAL_NOTE
        # ---- records do not mix: Child 2 has none of Sami's
        click(p, "#fsv .fswho", 300); click(p, "#fsv .fspick:has-text('Child 2')", 400)
        click(p, "#fsv [data-act=fs-go][data-v=notes]", 300); assert NOTE not in p.inner_text("#fsv") and "No notes in these dates" in p.inner_text("#fsv")
        click(p, "#fsv [data-act=fs-back]", 300); assert "Not started today" in p.inner_text("#fsv .fstoday") or "School" not in p.inner_text("#fsv .fstoday")
        c2 = next(x for x in idb(p) if not x["nick"]); assert not c2["notes"] and not c2["runs"] and not c2["acts"] and not c2["goals"] and c2["sensory"] == {}
        # ---- report for Sami only: identifying details off by default
        click(p, "#fsv .fswho", 300); click(p, f"#fsv .fspick:has-text('{SAMI}')", 400); click(p, "#fsv .fsquick [data-v=report]", 300)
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
        for leak in [SAMI, LIKE, "Sock sorting", "Today's routine", "Family Support is saved only", "Show the nickname", "Omar", "Mariam"]: assert leak not in txt, f"in the PDF: {leak}"
        p.evaluate("document.body.classList.remove('fs-print')")
        # ---- nothing left the page, nothing in Himmapod's main storage
        bad = [u for u in requests if not u.startswith(f"http://127.0.0.1:{PORT}/index.html")]; assert not bad, bad
        main = p.evaluate("localStorage.getItem('himma.v1')") or ""; assert NOTE not in main and LIKE not in main and SAMI not in main and GOAL_NOTE not in main
        assert NOTE not in p.evaluate("JSON.stringify(Agent.context('full'))")
        # ---- offline after loading: still works
        ctx.set_offline(True); click(p, "#fsv [data-act=fs-back]", 300); click(p, "#fsv [data-act=fs-note-new]", 400); p.fill("#fsN_noticed", "Offline note"); foot(p, "Save"); p.wait_for_timeout(300)
        assert "Offline note" in p.inner_text("#fsv"); ctx.set_offline(False)
        # ---- delete Sami: only Child 2 remains, Sami's records are gone
        click(p, "#fsv .fswho", 300); click(p, "#fsv .fsprof:has-text('Sami') [data-act=fs-prof-edit]", 400); click(p, "#fsDelChild", 500)
        assert "Delete Sami?" in p.inner_text("#sheetTitle"); shot(p, "11-delete"); foot(p, "Delete"); p.wait_for_timeout(300)
        rows = idb(p); assert len(rows) == 1 and not rows[0]["nick"] and NOTE not in json.dumps(rows) and "Offline note" not in json.dumps(rows)
        assert p.locator("#fsv .fsprof").count() == 1
        # ---- on Today: the routine card opens Child View and comes back to Today
        p.evaluate("FS.close(); UI.go('today')"); p.wait_for_timeout(400); card = p.inner_text("#fsToday")
        assert "Family Support" in card and "For: Child 2" in card and "Child View" in card, card; p.locator("#fsToday").scroll_into_view_if_needed(); p.wait_for_timeout(1500); shot(p, "11b-today")
        click(p, "#fsToday [data-act=fs-today-child]", 500); assert p.locator("#fsv.child").count() == 1
        click(p, "#fsv [data-do=done]"); click(p, "#fsv .fsexit", 400); assert p.locator("#fsv.show").count() == 0 and "1 of" in p.inner_text("#fsToday"), p.inner_text("#fsToday")
        click(p, "#fsToday [data-act=fs-open]", 500); assert p.locator("#fsv.show").count() == 1
        click(p, "#fsv .fswho", 300)
        # ---- keyboard: focus stays inside, Escape goes back; browser Back closes it; other tabs work
        click(p, "#fsv .fspick", 400); click(p, "#fsv [data-act=fs-go][data-v=routines]", 300)
        for _ in range(25): p.keyboard.press("Tab")
        assert p.evaluate("!!document.activeElement.closest('#fsv')"), "Tab stays in Family Support"
        p.keyboard.press("Escape"); p.wait_for_timeout(250); assert "Today's routine" in p.inner_text("#fsv"), "Escape: up one screen"
        p.go_back(); p.wait_for_timeout(400); assert p.locator("#fsv.show").count() == 0, "Back closes it from the dashboard"
        for tab in ["today", "ask", "benefits", "places", "family"]: p.evaluate(f"UI.go('{tab}')"); p.wait_for_timeout(250); assert p.locator(f"#s-{tab}.show, #s-{tab}.active, #s-{tab}:not([hidden])").count() >= 1
        assert p.locator("#s-family [data-act=fs-open]").count() == 1
        # ---- Arabic, right to left, screen and PDF
        p.evaluate("State.get().settings.lang='ar'; UI.applySettings(); UI.go('family')"); p.wait_for_timeout(300); click(p, "#s-family [data-act=fs-open]", 500)
        assert p.get_attribute("#fsv", "dir") == "rtl" and "دعم الأسرة" in p.inner_text("#fsv h1"); shot(p, "12-ar-home")
        rid2 = p.evaluate("FS.cur().routines[0].id"); p.evaluate(f"FS.startChild('{rid2}')"); p.wait_for_timeout(300); assert "الآن" in p.inner_text("#fsv") and "الاستيقاظ" in p.inner_text("#fsv .fscv-card"), "unchanged starting steps follow the app language"; shot(p, "13-ar-child")
        click(p, "#fsv .fsexit", 300); click(p, "#fsv .fsquick [data-v=report]", 300); p.evaluate("FS.rep = null; FS.render()"); click(p, "#fsRPrev", 400); shot(p, "14-ar-report", True)
        p.evaluate("document.body.classList.add('fs-print')"); txt = pdf_text(p, "report-ar"); assert "ليست تقييماً سريرياً" in txt or "تقييم" in txt, txt[:400]
        b.close()
finally:
    srv.terminate()
if errors: print("\n".join(errors)); sys.exit(1)
print("No console/page errors.")
